import type { RouterOutputs } from "~/trpc/react";

// Report type from schema
export  type Report = RouterOutputs["reports"]["getReports"][number];