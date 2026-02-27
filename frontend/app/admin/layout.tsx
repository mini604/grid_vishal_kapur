"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/admin/DashboardLayout";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.replace("/login");
    } else {
      setAuthorized(true);
    }

    setChecked(true);
  }, [router]);

  
  if (!checked) return null;

  
  if (!authorized) return null;

  return <DashboardLayout>{children}</DashboardLayout>;
}