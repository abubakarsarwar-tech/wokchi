"use client";

import React, { useEffect, useState } from "react";
import { Bell, User, ExternalLink, ShoppingBag } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

async function fetchPendingOrdersCount() {
  const res = await fetch("/api/orders?status=PENDING");
  const orders = await res.json();
  return orders.length;
}

export default function AdminHeader() {
  const [prevCount, setPrevCount] = useState<number | null>(null);

  const { data: pendingCount = 0 } = useQuery({
    queryKey: ["admin-pending-orders-count"],
    queryFn: fetchPendingOrdersCount,
    refetchInterval: 10000, // Poll every 10 seconds for new orders
  });

  useEffect(() => {
    if (prevCount !== null && pendingCount > prevCount) {
      toast.success(`🔔 New customer order received! (${pendingCount} pending)`, {
        duration: 6000,
      });
      // Play subtle notification sound if audio is allowed
      try {
        const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
        audio.play().catch(() => {});
      } catch (e) {}
    }
    setPrevCount(pendingCount);
  }, [pendingCount]);

  return (
    <header className="h-20 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-8 sticky top-0 z-30">
      <div>
        <h2 className="text-xl font-black text-white tracking-tight">Restaurant Management</h2>
        <p className="text-xs text-zinc-400">Control store content, products, and incoming orders</p>
      </div>

      <div className="flex items-center space-x-4">
        {/* Notification Bell */}
        <div className="relative">
          <a
            href="/admin/orders"
            className="w-10 h-10 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center transition relative"
            title="Pending Orders"
          >
            <Bell className="w-5 h-5" />
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-orange-600 text-white font-black text-[10px] flex items-center justify-center shadow animate-pulse">
                {pendingCount}
              </span>
            )}
          </a>
        </div>

        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:flex items-center space-x-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-4 py-2.5 rounded-xl text-xs font-bold transition"
        >
          <span>View Customer Website</span>
          <ExternalLink className="w-4 h-4" />
        </a>

        <div className="flex items-center space-x-3 pl-4 border-l border-zinc-800">
          <div className="w-10 h-10 rounded-full bg-orange-600/20 border border-orange-500/30 flex items-center justify-center text-orange-400 font-bold">
            <User className="w-5 h-5" />
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-bold text-white">Admin Wokchi</p>
            <p className="text-[10px] text-zinc-400">Super Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
}
