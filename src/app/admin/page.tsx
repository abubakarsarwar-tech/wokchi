"use client";

import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ShoppingBag, UtensilsCrossed, DollarSign, Users, TrendingUp, Clock, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

async function fetchDashboardStats() {
  const [ordersRes, productsRes] = await Promise.all([
    fetch("/api/orders"),
    fetch("/api/products"),
  ]);
  const orders = await ordersRes.json();
  const products = await productsRes.json();

  const totalRevenue = orders.reduce((acc: number, o: any) => acc + (o.status !== "CANCELLED" ? o.total : 0), 0);
  const totalOrders = orders.length;
  const activeProducts = products.filter((p: any) => p.isAvailable).length;

  return {
    totalRevenue,
    totalOrders,
    activeProducts,
    recentOrders: orders.slice(0, 5),
  };
}

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: fetchDashboardStats,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      toast.success("Order status updated successfully!");
    },
    onError: () => {
      toast.error("Failed to update order status");
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 bg-zinc-900 rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const stats = [
    { label: "Total Revenue", value: `$${(data?.totalRevenue || 0).toFixed(2)}`, icon: DollarSign, color: "text-emerald-500 bg-emerald-950/50" },
    { label: "Total Orders", value: data?.totalOrders || 0, icon: ShoppingBag, color: "text-orange-500 bg-orange-950/50" },
    { label: "Active Products", value: data?.activeProducts || 0, icon: UtensilsCrossed, color: "text-amber-500 bg-amber-950/50" },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex items-center justify-between shadow-lg">
              <div>
                <p className="text-xs text-zinc-400 font-bold uppercase tracking-wider">{s.label}</p>
                <h3 className="text-3xl font-black text-white mt-1">{s.value}</h3>
              </div>
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${s.color}`}>
                <Icon className="w-7 h-7" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Orders Section */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-lg space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-white tracking-tight">Recent Customer Orders</h3>
            <p className="text-xs text-zinc-400">Manage order statuses and fulfill customer requests</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-xs text-zinc-400 uppercase tracking-wider">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-sm">
              {data?.recentOrders && data.recentOrders.length > 0 ? (
                data.recentOrders.map((o: any) => (
                  <tr key={o.id} className="hover:bg-zinc-800/40 transition">
                    <td className="py-4 px-4 font-bold text-orange-400">{o.orderNumber}</td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-white">{o.customerName}</p>
                      <p className="text-xs text-zinc-400">{o.customerPhone}</p>
                    </td>
                    <td className="py-4 px-4 text-xs font-semibold uppercase text-zinc-300">{o.orderType}</td>
                    <td className="py-4 px-4 font-black text-white">${o.total.toFixed(2)}</td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        o.status === "DELIVERED" ? "bg-emerald-950 text-emerald-400 border border-emerald-800" :
                        o.status === "PREPARING" ? "bg-amber-950 text-amber-400 border border-amber-800" :
                        o.status === "OUT_FOR_DELIVERY" ? "bg-blue-950 text-blue-400 border border-blue-800" :
                        o.status === "CANCELLED" ? "bg-red-950 text-red-400 border border-red-800" :
                        "bg-zinc-800 text-zinc-300"
                      }`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right space-x-2">
                      <select
                        value={o.status}
                        onChange={(e) => updateStatusMutation.mutate({ orderId: o.id, status: e.target.value })}
                        className="bg-zinc-950 border border-zinc-800 text-xs font-bold text-white rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="PENDING">Pending</option>
                        <option value="PREPARING">Preparing</option>
                        <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-zinc-500">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
