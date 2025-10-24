import { api } from "~/trpc/server";
import { AIHomeDashboard } from "../_components/ai-home/ai-home-dashboard";

export default async function Home() {
  await api.healthcheck.health();

  return <AIHomeDashboard />;
}
