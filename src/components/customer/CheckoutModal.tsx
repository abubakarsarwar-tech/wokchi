"use client";

import React, { useState } from "react";
import { X, CheckCircle2, ShoppingBag, Phone, Mail, User, MapPin, CreditCard, MessageCircle, ArrowRight } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";
import { toast } from "sonner";

interface CheckoutModalProps {
  settings: any;
}

export default function CheckoutModal({ settings }: CheckoutModalProps) {
  const { isCheckoutModalOpen, setCheckoutModalOpen, userLocation } = useUIStore();
  const { items, coupon, customerInfo, updateCustomerInfo, clearCart, getSubtotal, getDiscountAmount, getTaxAmount, getDeliveryFee, getTotal } = useCartStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<any>(null);

  if (!isCheckoutModalOpen) return null;

  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const taxRate = settings?.taxRate ?? 8.5;
  const deliveryFeeAmt = settings?.deliveryFee ?? 3.99;
  const freeThreshold = settings?.freeDeliveryThreshold ?? 45.00;
  const taxAmount = getTaxAmount(subtotal, taxRate);
  const deliveryFee = getDeliveryFee(subtotal, deliveryFeeAmt, freeThreshold);
  const total = getTotal(taxRate, deliveryFeeAmt, freeThreshold);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerInfo.name || !customerInfo.phone || !customerInfo.address) {
      toast.error("Please fill in all required customer details & address");
      return;
    }

    setIsSubmitting(true);
    try {
      const orderPayload = {
        customerName: customerInfo.name,
        customerPhone: customerInfo.phone,
        customerEmail: customerInfo.email,
        deliveryAddress: customerInfo.address || userLocation.address,
        latitude: userLocation.lat,
        longitude: userLocation.lng,
        orderType: customerInfo.orderType,
        paymentMethod: customerInfo.paymentMethod,
        notes: customerInfo.notes,
        couponCode: coupon?.code || null,
        subtotal,
        deliveryFee,
        discountAmount,
        taxAmount,
        total,
        items: items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          price: i.selectedVariant?.price ?? i.price,
          quantity: i.quantity,
          selectedVariants: i.selectedVariant,
          selectedModifiers: i.selectedModifiers,
          totalPrice: i.totalPrice,
        })),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to place order");
      }

      setCompletedOrder(data);
      clearCart();
      toast.success("Order placed successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to place order");
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappMessage = completedOrder
    ? `Hello Wokchi, my order #${completedOrder.orderNumber} has been placed. Name: ${completedOrder.customerName}, Total: $${completedOrder.total.toFixed(2)}. Please confirm!`
    : "";

  const whatsappUrl = `https://wa.me/${settings?.whatsappNumber?.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-100 dark:bg-orange-950/50 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold">
              🛍️
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
                {completedOrder ? "Order Confirmed!" : "Complete Your Order"}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {completedOrder ? "Thank you for dining with Wokchi" : "Fast & reliable restaurant delivery"}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setCheckoutModalOpen(false);
              setCompletedOrder(null);
            }}
            className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center text-zinc-600 dark:text-zinc-300 transition"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto flex-grow space-y-6">
          {completedOrder ? (
            /* Success Screen */
            <div className="text-center py-8 space-y-6">
              <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto text-4xl shadow-inner animate-bounce">
                🎉
              </div>
              <div>
                <h4 className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
                  Order #{completedOrder.orderNumber}
                </h4>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
                  Your order has been received and is currently <span className="font-bold text-orange-600">PENDING</span> confirmation by the kitchen.
                </p>
              </div>

              <div className="bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl p-4 max-w-md mx-auto text-left space-y-2 text-xs text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                <div className="flex justify-between font-bold text-zinc-900 dark:text-zinc-100 pb-2 border-b border-zinc-200 dark:border-zinc-700">
                  <span>Customer Details</span>
                  <span>{completedOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Phone:</span>
                  <span>{completedOrder.customerPhone}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Address:</span>
                  <span className="truncate max-w-[200px]">{completedOrder.deliveryAddress}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-zinc-900 dark:text-zinc-100 pt-2 border-t border-zinc-200 dark:border-zinc-700">
                  <span>Total Amount Paid:</span>
                  <span className="text-orange-600">${completedOrder.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg transition"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Send Order to WhatsApp</span>
                </a>
                <button
                  onClick={() => {
                    setCheckoutModalOpen(false);
                    setCompletedOrder(null);
                  }}
                  className="bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-800 dark:text-zinc-100 font-bold px-6 py-3.5 rounded-2xl transition"
                >
                  Back to Menu
                </button>
              </div>
            </div>
          ) : (
            /* Checkout Form */
            <form onSubmit={handleSubmitOrder} className="space-y-6">
              {/* Order Type */}
              <div>
                <label className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-3">
                  Order Type
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: "DELIVERY", label: "Delivery", icon: "🛵" },
                    { id: "PICKUP", label: "Pickup", icon: "🛍️" },
                    { id: "DINE_IN", label: "Dine-In", icon: "🍽️" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => updateCustomerInfo({ orderType: t.id as any })}
                      className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition ${
                        customerInfo.orderType === t.id
                          ? "border-orange-600 bg-orange-50 dark:bg-orange-950/30 text-orange-900 dark:text-orange-200 font-bold shadow-xs"
                          : "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-orange-400"
                      }`}
                    >
                      <span className="text-2xl mb-1">{t.icon}</span>
                      <span className="text-xs font-bold">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input
                      type="text"
                      required
                      value={customerInfo.name}
                      onChange={(e) => updateCustomerInfo({ name: e.target.value })}
                      placeholder="John Doe"
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase mb-1">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input
                      type="tel"
                      required
                      value={customerInfo.phone}
                      onChange={(e) => updateCustomerInfo({ phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase mb-1">
                  Delivery Address *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-400" />
                  <textarea
                    required
                    rows={2}
                    value={customerInfo.address || userLocation.address}
                    onChange={(e) => updateCustomerInfo({ address: e.target.value })}
                    placeholder="Street address, apartment, floor, suite..."
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-3">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "CASH_ON_DELIVERY", label: "Cash on Delivery", icon: "💵" },
                    { id: "ONLINE_PAYMENT", label: "Online Card Payment", icon: "💳" },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => updateCustomerInfo({ paymentMethod: p.id as any })}
                      className={`flex items-center space-x-3 p-3.5 rounded-2xl border transition text-left ${
                        customerInfo.paymentMethod === p.id
                          ? "border-orange-600 bg-orange-50 dark:bg-orange-950/30 text-orange-900 dark:text-orange-200 font-bold shadow-xs"
                          : "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-orange-400"
                      }`}
                    >
                      <span className="text-xl">{p.icon}</span>
                      <span className="text-xs font-bold">{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Order Summary Box */}
              <div className="bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-700 space-y-2 text-xs">
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>Subtotal ({items.reduce((a, b) => a + b.quantity, 0)} items)</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">${subtotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span className="font-bold">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>Tax ({taxRate}%)</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">${taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>Delivery Fee</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">${deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-base font-black text-zinc-900 dark:text-zinc-100 pt-2 border-t border-zinc-200 dark:border-zinc-700">
                  <span>Total Amount</span>
                  <span className="text-orange-600">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 px-6 rounded-2xl shadow-lg hover:shadow-orange-600/30 transition flex items-center justify-center space-x-2"
              >
                <span>{isSubmitting ? "Placing Order..." : `Place Order • $${total.toFixed(2)}`}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
