"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Trash2, Plus, Minus, Tag, ShoppingBag, ArrowRight, CheckCircle2 } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { toast } from "sonner";

interface ShoppingCartProps {
  settings: any;
}

export default function ShoppingCart({ settings }: ShoppingCartProps) {
  const { items, removeItem, updateQuantity, coupon, applyCoupon, getSubtotal, getDiscountAmount, getTaxAmount, getDeliveryFee, getTotal } = useCartStore();
  const { setCheckoutModalOpen } = useUIStore();

  const [couponInput, setCouponInput] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const taxRate = settings?.taxRate ?? 8.5;
  const deliveryFeeAmt = settings?.deliveryFee ?? 3.99;
  const freeThreshold = settings?.freeDeliveryThreshold ?? 45.00;
  const taxAmount = getTaxAmount(subtotal, taxRate);
  const deliveryFee = getDeliveryFee(subtotal, deliveryFeeAmt, freeThreshold);
  const total = getTotal(taxRate, deliveryFeeAmt, freeThreshold);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    setIsApplyingCoupon(true);
    try {
      const res = await fetch(`/api/coupons?code=${encodeURIComponent(couponInput.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Invalid coupon code");
      }
      if (subtotal < data.minOrderAmount) {
        toast.error(`Minimum order amount for this coupon is $${data.minOrderAmount.toFixed(2)}`);
        return;
      }
      applyCoupon(data);
      toast.success(`Coupon ${data.code} applied successfully!`);
      setCouponInput("");
    } catch (err: any) {
      toast.error(err.message || "Failed to apply coupon");
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-800/95 rounded-3xl border border-zinc-200 dark:border-zinc-700 p-6 shadow-xl sticky top-28 flex flex-col max-h-[calc(100vh-140px)]">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-700/50">
        <div className="flex items-center space-x-2">
          <div className="w-9 h-9 rounded-xl bg-orange-100 dark:bg-orange-950/50 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
            Your Cart
          </h3>
        </div>
        <span className="bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 font-bold text-xs px-2.5 py-1 rounded-full">
          {items.reduce((acc, i) => acc + i.quantity, 0)} items
        </span>
      </div>

      {/* Cart Items List */}
      <div className="py-4 overflow-y-auto space-y-4 flex-grow scrollbar-none">
        {items.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center mx-auto mb-3 text-3xl">
              🛒
            </div>
            <p className="text-zinc-500 dark:text-zinc-400 font-medium text-sm">
              Your cart is currently empty
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
              Add delicious wok dishes & burgers to get started!
            </p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.cartItemId}
              className="flex items-start justify-between space-x-3 pb-3 border-b border-zinc-100 dark:border-zinc-700/40"
            >
              <div className="relative w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-900 overflow-hidden shrink-0">
                <Image src={item.image} alt={item.productName} fill className="object-cover" />
              </div>

              <div className="flex-grow min-w-0">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                  {item.productName}
                </h4>
                {item.selectedVariant && (
                  <p className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                    {item.selectedVariant.name}
                  </p>
                )}
                {item.selectedModifiers && item.selectedModifiers.length > 0 && (
                  <p className="text-[11px] text-zinc-400 truncate">
                    {item.selectedModifiers.map((m) => m.optionName).join(", ")}
                  </p>
                )}

                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
                    ${item.totalPrice.toFixed(2)}
                  </span>

                  {/* Quantity controls */}
                  <div className="flex items-center space-x-2 bg-zinc-100 dark:bg-zinc-900 rounded-xl px-2 py-1">
                    <button
                      onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                      className="text-zinc-600 dark:text-zinc-400 hover:text-orange-600 transition"
                      title="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 w-4 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                      className="text-zinc-600 dark:text-zinc-400 hover:text-orange-600 transition"
                      title="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={() => removeItem(item.cartItemId)}
                className="text-zinc-400 hover:text-red-600 transition p-1"
                title="Remove item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Coupon & Summary Footer */}
      {items.length > 0 && (
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-700/55 space-y-3">
          {/* Coupon form */}
          {coupon ? (
            <div className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-2.5 text-xs text-emerald-800 dark:text-emerald-200">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-bold">Coupon {coupon.code} applied (-${discountAmount.toFixed(2)})</span>
              </div>
              <button
                onClick={() => applyCoupon(null)}
                className="text-red-600 font-bold hover:underline"
              >
                Remove
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplyCoupon} className="flex space-x-2">
              <div className="relative flex-grow">
                <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code (e.g. WOKCHI15)"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 uppercase"
                />
              </div>
              <button
                type="submit"
                disabled={isApplyingCoupon}
                className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold px-4 py-2.5 rounded-xl text-xs hover:bg-orange-600 dark:hover:bg-orange-500 transition shadow-xs"
              >
                Apply
              </button>
            </form>
          )}

          {/* Breakdown */}
          <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-zinc-900 dark:text-zinc-100">${subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount</span>
                <span className="font-bold">-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Tax ({taxRate}%)</span>
              <span className="font-bold text-zinc-900 dark:text-zinc-100">${taxAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee {subtotal >= freeThreshold && <span className="text-emerald-600">(Free!)</span>}</span>
              <span className="font-bold text-zinc-900 dark:text-zinc-100">${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm sm:text-base pt-2 border-t border-zinc-200 dark:border-zinc-700 font-black text-zinc-900 dark:text-zinc-100">
              <span>Total</span>
              <span className="text-orange-600 dark:text-orange-400">${total.toFixed(2)}</span>
            </div>
          </div>

          {/* Checkout Button */}
          <button
            onClick={() => setCheckoutModalOpen(true)}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg hover:shadow-orange-600/30 transition flex items-center justify-center space-x-2"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
