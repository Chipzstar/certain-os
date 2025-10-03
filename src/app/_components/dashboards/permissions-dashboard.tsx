"use client";

import {
  PermissionsHeaderSection,
  PermissionsTableSection,
  AuditLogSection,
} from "../permissions";

export function PermissionsDashboard() {
  return (
    <main className="relative min-h-screen w-full p-8">
      <PermissionsHeaderSection />
      <PermissionsTableSection />
      <AuditLogSection />
    </main>
  );
}

