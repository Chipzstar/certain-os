import type { RouterOutputs } from "~/trpc/react";

// Report type from schema
export  type Report = RouterOutputs["reports"]["getReports"][number];
export type Agent = {
  name: string;
  avatar: string;
  description: string;
  placeholder: string;
};
