"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { HardwareSection } from "@/components/admin/hardware-section";
import { UsersSection } from "@/components/admin/users-section";
import { useAuth } from "@/components/auth-provider";
import { PageHeader } from "@/components/page-header";

export default function AdminPage() {
  const { user } = useAuth();
  const router = useRouter();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (user && !isAdmin) {
      router.replace("/dashboard");
    }
  }, [user, isAdmin, router]);

  if (!isAdmin) {
    return null;
  }

  return (
    <>
      <PageHeader
        title="Admin panel"
        description="Manage the inventory and the people who can use it."
      />
      <HardwareSection />
      <UsersSection />
    </>
  );
}
