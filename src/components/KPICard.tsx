"use client";

import type { ReactNode } from "react";

interface KPICardProps {
  title: string;
  value: string;
  icon: ReactNode;
  variant?: "default" | "success" | "warning" | "error";
  subtitle?: string;
  trend?: string | null;
  isLoading?: boolean;
}

const variantStyles = {
  default: "bg-gray-100 text-gray-600",
  success: "bg-green-100 text-green-600",
  warning: "bg-yellow-100 text-yellow-600",
  error: "bg-red-100 text-red-600",
};

export function KPICard({
  title,
  value,
  icon,
  variant = "default",
  subtitle,
  trend,
  isLoading = false,
}: KPICardProps) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <div className="mt-2">
            {isLoading ? (
              <div className="h-8 w-20 animate-pulse rounded bg-gray-200" />
            ) : (
              <p className="text-3xl font-bold text-gray-900">{value}</p>
            )}
          </div>
          {subtitle && (
            <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
          )}
          {trend && (
            <p className="mt-1 text-xs font-medium text-gray-600">{trend}</p>
          )}
        </div>
        <div className={`rounded-lg p-3 ${variantStyles[variant]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}




