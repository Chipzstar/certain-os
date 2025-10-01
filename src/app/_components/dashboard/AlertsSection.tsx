import {
  RiAlertLine,
  RiRefreshLine,
  RiPhoneLine,
  RiLightbulbLine,
  RiHandHeartLine,
  RiUserLine,
  RiFileTextLine,
  RiArrowRightSLine,
} from "@remixicon/react";
import { Badge } from "~/components/ui/badge";
import { CustomCard } from "~/components/CustomCard";

export function AlertsSection() {
  return (
    <div className="grid grid-cols-2 gap-8">
      <section>
        <CustomCard className="p-0">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900">
              AI Recovery Alerts
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200/60 bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Alert
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Priority
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Recommendation
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200/60">
                <tr className="hover:bg-indigo-50/30">
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center">
                      <RiAlertLine className="mr-3 h-4 w-4 text-red-600" />
                      <span className="font-medium text-gray-900">
                        5 key accounts inactive
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge variant="error">High Risk</Badge>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                    AI recommends re-engaging with personalized follow-up
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-900">
                      View Accounts
                    </button>
                  </td>
                </tr>
                <tr className="hover:bg-indigo-50/30">
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center">
                      <RiRefreshLine className="mr-3 h-4 w-4 text-yellow-500" />
                      <span className="font-medium text-gray-900">
                        3 deals stalled in proposal
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge variant="warning">At Risk</Badge>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                    Proposal stage delays detected. Trigger follow-up sequence.
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-900">
                      Trigger Workflow
                    </button>
                  </td>
                </tr>
                <tr className="hover:bg-indigo-50/30">
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center">
                      <RiPhoneLine className="mr-3 h-4 w-4 text-blue-500" />
                      <span className="font-medium text-gray-900">
                        2 missed calls detected
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge variant="neutral">Low Priority</Badge>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                    Auto-reschedule sequence has been initiated.
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-900">
                      View Details
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CustomCard>
      </section>

      <section>
        <CustomCard className="h-full p-0">
          <div className="flex items-center justify-between border-b border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Top AI Recommendations
            </h2>
            <RiLightbulbLine className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3 p-6">
            <div className="flex cursor-pointer items-center rounded-lg bg-gray-50 p-4 transition-colors hover:bg-gray-100">
              <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600/10">
                <RiHandHeartLine className="h-4 w-4 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="mb-0.5 text-sm font-medium text-gray-900">
                  Follow up on Acme Corp
                </h3>
                <p className="text-xs text-gray-500">
                  Last contact 7 days ago
                </p>
              </div>
              <RiArrowRightSLine className="ml-2 h-4 w-4 text-gray-300" />
            </div>
            <div className="flex cursor-pointer items-center rounded-lg bg-gray-50 p-4 transition-colors hover:bg-gray-100">
              <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600/10">
                <RiUserLine className="h-4 w-4 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="mb-0.5 text-sm font-medium text-gray-900">
                  Schedule coaching with Mike
                </h3>
                <p className="text-xs text-gray-500">
                  Performance review due
                </p>
              </div>
              <RiArrowRightSLine className="ml-2 h-4 w-4 text-gray-300" />
            </div>
            <div className="flex cursor-pointer items-center rounded-lg bg-gray-50 p-4 transition-colors hover:bg-gray-100">
              <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600/10">
                <RiFileTextLine className="h-4 w-4 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="mb-0.5 text-sm font-medium text-gray-900">
                  Review TechFlow proposal
                </h3>
                <p className="text-xs text-gray-500">Pending approval</p>
              </div>
              <RiArrowRightSLine className="ml-2 h-4 w-4 text-gray-300" />
            </div>
            <div className="flex cursor-pointer items-center rounded-lg bg-gray-50 p-4 transition-colors hover:bg-gray-100">
              <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600/10">
                <RiRefreshLine className="h-4 w-4 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="mb-0.5 text-sm font-medium text-gray-900">
                  Resolve stalled deals
                </h3>
                <p className="text-xs text-gray-500">
                  3 deals inactive &gt;14 days
                </p>
              </div>
              <RiArrowRightSLine className="ml-2 h-4 w-4 text-gray-300" />
            </div>
          </div>
        </CustomCard>
      </section>
    </div>
  );
}

