import { CustomCard } from "~/components/CustomCard";
import { Badge } from "~/components/ui/badge";
import { recentActions } from "./constants";

export function RecentActionsSection() {
  return (
    <section>
      <h2 className="mb-6 text-2xl font-bold">Recent Actions</h2>

      <div className="space-y-4">
        {recentActions.map((action) => (
          <CustomCard key={action.id}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-xl">
                  {action.agentIcon}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {action.agentName}
                  </h3>
                  <p className="text-sm text-gray-600">{action.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Badge
                  variant={
                    action.status === "Approved"
                      ? "success"
                      : action.status === "Pending"
                        ? "warning"
                        : "error"
                  }
                  className="px-3 py-1"
                >
                  {action.status}
                </Badge>
                <span className="text-sm text-gray-500">
                  {action.timestamp}
                </span>
              </div>
            </div>
          </CustomCard>
        ))}
      </div>
    </section>
  );
}

