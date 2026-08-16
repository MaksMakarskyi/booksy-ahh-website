import type { HardwareStatus, Role } from "@/lib/types";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function formatDate(value: string | null) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

export function initials(fullName: string) {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export const statusLabels: Record<HardwareStatus, string> = {
  available: "Available",
  in_use: "In use",
  repair: "Repair",
};

export const roleLabels: Record<Role, string> = {
  employee: "Employee",
  admin: "Admin",
};
