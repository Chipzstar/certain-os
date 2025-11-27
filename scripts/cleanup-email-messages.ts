import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "~/server/db/schema";

const { emailMessage } = schema;
const ORIGINAL_MESSAGE_DELIMITER = "--------------- Original Message ---------------";
const BATCH_SIZE = 200;

async function main() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error("❌ DATABASE_URL environment variable is not set");
    process.exit(1);
  }

  const conn = postgres(databaseUrl);
  const db = drizzle(conn, { schema });

  let offset = 0;
  let totalExamined = 0;
  let totalUpdated = 0;

  console.log("🧼 Starting email message cleanup...");

  try {
    while (true) {
      const messages = await db
        .select({
          id: emailMessage.id,
          body: emailMessage.body,
        })
        .from(emailMessage)
        .limit(BATCH_SIZE)
        .offset(offset);

      if (messages.length === 0) {
        break;
      }

      offset += BATCH_SIZE;
      totalExamined += messages.length;

      for (const message of messages) {
        if (!message.body?.trim()) {
          continue;
        }

        const delimiterIndex = message.body.indexOf(ORIGINAL_MESSAGE_DELIMITER);

        if (delimiterIndex === -1) {
          continue;
        }

        const trimmedBody = message.body.slice(0, delimiterIndex).trimEnd();

        if (!trimmedBody || trimmedBody === message.body) {
          continue;
        }

        await db
          .update(emailMessage)
          .set({ body: trimmedBody })
          .where(eq(emailMessage.id, message.id));

        totalUpdated += 1;
      }

      console.log(
        `Processed ${totalExamined} messages so far (${totalUpdated} updated)...`,
      );
    }

    console.log(`✅ Cleanup finished. Examined ${totalExamined} messages, updated ${totalUpdated}.`);
  } catch (error) {
    console.error("❌ Failed to clean email messages:", error);
    process.exitCode = 1;
  } finally {
    await conn.end();
  }
}

void main();

