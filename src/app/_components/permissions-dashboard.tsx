"use client";

import {
  PermissionsHeaderSection,
  PermissionsTableSection,
  AuditLogSection,
} from "./permissions";

export function PermissionsDashboard() {
  return (
    <main className="relative ml-64 min-h-screen w-[calc(100%-16rem)] p-8">
      <PermissionsHeaderSection />
      <PermissionsTableSection />
      <AuditLogSection />
    </main>
  );
}

