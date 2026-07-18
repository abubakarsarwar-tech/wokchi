"use client";

import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ShoppingBag, Phone, MapPin, Clock } from "lucide-react";
import { toast } from "sonner";

async function fetchOrders() {
  const res = await fetch("/api/orders");
  return res.json();
}

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();

  const { data: orders, isLoading } = useQuery({
    queryKey: ["admin-orders-page"],
    queryFn: fetchOrders,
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
      queryClient.invalidateQueries({ queryKey: ["admin-orders-page"] });
      toast.success("Order status updated successfully!");
    },
    onError: () => {
      toast.error("Failed to update order status");
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-black text-white tracking-tight">Customer Orders Management</h3>
        <p className="text-xs text-zinc-400">View and update real-time customer orders and delivery progress</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-xs text-zinc-400 uppercase tracking-wider">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-sm">
              {isLoading ? (
                <tr><td colSpan={7} className="text-center py-12 text-zinc-500">Loading orders...</td></tr>
              ) : orders && orders.length > 0 ? (
                orders.map((o: any) => (
                  <tr key={o.id} className="hover:bg-zinc-800/40 transition">
                    <td className="py-4 px-4 font-bold text-orange-400">{o.orderNumber}</td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-white">{o.customerName}</p>
                      <p className="text-xs text-zinc-400 flex items-center space-x-1 mt-0.5">
                        <Phone className="w-3 h-3" />
                        <span>{o.customerPhone}</span>
                      </p>
                    </td>
                    <td className="py-4 px-4 text-xs font-semibold uppercase text-zinc-300">{o.orderType}</td>
                    <td className="py-4 px-4 text-xs text-zinc-300">
                      {o.items?.length || 0} items (${o.subtotal.toFixed(2)})
                    </td>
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
                    <td className="py-4 px-4 text-right">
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
                <tr><td colSpan={7} className="text-center py-12 text-zinc-500">No customer orders found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
