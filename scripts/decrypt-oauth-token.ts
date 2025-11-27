import { decryptToken } from "~/server/crypto";

function getEncryptedToken(): string {
  const [, , encryptedToken] = process.argv;
  if (!encryptedToken) {
    console.error("Usage: pnpm decrypt:oauth <encrypted-token>");
    process.exitCode = 1;
    throw new Error("Encrypted token argument missing");
  }

  return encryptedToken;
}

function main(): void {
  try {
    const encryptedToken = getEncryptedToken();
    const decryptedToken = decryptToken(encryptedToken);
    console.log(decryptedToken);
  } catch (error) {
    console.error("Failed to decrypt token:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

main();

