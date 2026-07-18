import React from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { Toaster } from "sonner";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex font-sans selection:bg-orange-500 selection:text-white">
      <Toaster position="top-center" richColors />
      <AdminSidebar />
      <div className="flex-grow flex flex-col min-w-0">
        <AdminHeader />
        <main className="p-8 flex-grow overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
