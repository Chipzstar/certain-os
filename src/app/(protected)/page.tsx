import { api } from "~/trpc/server";
import { MainDashboard, AICopilot } from "../_components";

export default async function Home() {
  await api.healthcheck.health();

  return (
    <>
      <MainDashboard />
      <AICopilot />
    </>
  );
}
