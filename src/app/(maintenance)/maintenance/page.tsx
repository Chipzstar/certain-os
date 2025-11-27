// import { MaintenanceHeaderSection } from "../maintenance-header-section";
import { RiToolsLine } from "@remixicon/react";

export default function MaintenancePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-white to-gray-50">
      <div className="mx-auto max-w-lg w-full px-6 py-8 bg-white shadow-xl rounded-xl border border-gray-100 flex flex-col items-center">
        <div className="flex flex-col items-center gap-4 mt-2 mb-4">
          <span className="bg-cyan-100 p-4 rounded-full mb-2">
            <RiToolsLine className="h-10 w-10 text-cyan-600" aria-hidden="true" />
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight text-center">
            System Maintenance In Progress
          </h1>
          <p className="text-gray-500 text-center max-w-md">
            We&apos;re making some upgrades to ensure a smoother Certain AI experience.
            The platform will be temporarily unavailable. Thank you for your patience!
          </p>
        </div>
        <div className="w-full border-t border-gray-100 pt-6 mt-4 flex flex-col items-center">
          <span className="text-xs text-gray-400">Estimated return: <span className="font-medium text-cyan-700">Soon</span></span>
          <span className="text-xs text-gray-300 mt-0.5">certain.ai</span>
        </div>
      </div>
    </div>
  );
}
