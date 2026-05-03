"use client";

import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { BottomNav } from "@/components/bottom-nav";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen md:h-screen">
      <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />
      <div className="flex flex-1 flex-col min-w-0 pb-16 md:pb-0">
        <Topbar />
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-10">
          {children}
        </main>
        <BottomNav onMenuClick={() => setSidebarOpen(true)} />
      </div>
    </div>
  );
}
