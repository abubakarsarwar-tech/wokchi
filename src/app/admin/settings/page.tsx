"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Settings, Save, CreditCard, MessageSquare, Palette } from "lucide-react";
import { toast } from "sonner";

async function fetchSettings() {
  const res = await fetch("/api/settings");
  return res.json();
}

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [whatsappMessageTemplate, setWhatsappMessageTemplate] = useState("");
  const [whatsappApiEnabled, setWhatsappApiEnabled] = useState(false);
  const [whatsappAccessToken, setWhatsappAccessToken] = useState("");
  const [whatsappPhoneNumberId, setWhatsappPhoneNumberId] = useState("");
  const [stripeEnabled, setStripeEnabled] = useState(false);
  const [stripePublicKey, setStripePublicKey] = useState("");
  const [stripeSecretKey, setStripeSecretKey] = useState("");
  const [themeColor, setThemeColor] = useState("orange");
  const [deliveryFee, setDeliveryFee] = useState("");
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState("");
  const [taxRate, setTaxRate] = useState("");
  const [openingHours, setOpeningHours] = useState("");

  const { data: settings, isLoading } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: fetchSettings,
  });

  useEffect(() => {
    if (settings) {
      setName(settings.name || "");
      setTagline(settings.tagline || "");
      setPhone(settings.phone || "");
      setEmail(settings.email || "");
      setAddress(settings.address || "");
      setWhatsappNumber(settings.whatsappNumber || "");
      setWhatsappMessageTemplate(settings.whatsappMessageTemplate || "");
      setWhatsappApiEnabled(Boolean(settings.whatsappApiEnabled));
      setWhatsappAccessToken(settings.whatsappAccessToken || "");
      setWhatsappPhoneNumberId(settings.whatsappPhoneNumberId || "");
      setStripeEnabled(Boolean(settings.stripeEnabled));
      setStripePublicKey(settings.stripePublicKey || "");
      setStripeSecretKey(settings.stripeSecretKey || "");
      setThemeColor(settings.themeColor || "orange");
      setDeliveryFee(settings.deliveryFee?.toString() || "");
      setFreeDeliveryThreshold(settings.freeDeliveryThreshold?.toString() || "");
      setTaxRate(settings.taxRate?.toString() || "");
      setOpeningHours(settings.openingHours || "");
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
      toast.success("Restaurant settings updated successfully!");
    },
    onError: () => {
      toast.error("Failed to update settings");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      ...settings,
      name,
      tagline,
      phone,
      email,
      address,
      whatsappNumber,
      whatsappMessageTemplate,
      whatsappApiEnabled: whatsappApiEnabled ? 1 : 0,
      whatsappAccessToken,
      whatsappPhoneNumberId,
      stripeEnabled: stripeEnabled ? 1 : 0,
      stripePublicKey,
      stripeSecretKey,
      themeColor,
      deliveryFee: parseFloat(deliveryFee),
      freeDeliveryThreshold: parseFloat(freeDeliveryThreshold),
      taxRate: parseFloat(taxRate),
      openingHours,
    });
  };

  if (isLoading) {
    return <p className="text-zinc-500">Loading settings...</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-black text-white tracking-tight">Restaurant & App Settings</h3>
        <p className="text-xs text-zinc-400">Configure restaurant details, Stripe payments, WhatsApp Business API, theme colors, and delivery fees</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* General Information */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-lg space-y-6">
          <h4 className="text-sm font-black text-orange-400 uppercase tracking-widest">General Information</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">Restaurant Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>
        </div>

        {/* Theme Color Customization */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-lg space-y-6">
          <div className="flex items-center space-x-2">
            <Palette className="w-5 h-5 text-orange-400" />
            <h4 className="text-sm font-black text-orange-400 uppercase tracking-widest">Theme Color Customization</h4>
          </div>
          <p className="text-xs text-zinc-400">Select the primary accent theme color for buttons, badges, and branding across the app.</p>
          
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
            {[
              { id: "orange", name: "Wokchi Orange", bg: "bg-orange-600" },
              { id: "emerald", name: "Emerald Green", bg: "bg-emerald-600" },
              { id: "blue", name: "Ocean Blue", bg: "bg-blue-600" },
              { id: "purple", name: "Royal Purple", bg: "bg-purple-600" },
              { id: "rose", name: "Rose Red", bg: "bg-rose-600" },
              { id: "amber", name: "Warm Amber", bg: "bg-amber-600" },
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setThemeColor(c.id)}
                className={`flex flex-col items-center p-4 rounded-2xl border transition ${
                  themeColor === c.id
                    ? "border-orange-500 bg-zinc-800 shadow-lg scale-105"
                    : "border-zinc-800 bg-zinc-950 hover:border-zinc-700"
                }`}
              >
                <div className={`w-8 h-8 rounded-full ${c.bg} mb-2 shadow`} />
                <span className="text-xs font-bold text-white">{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Stripe Payment Gateway Settings */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-lg space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CreditCard className="w-5 h-5 text-orange-400" />
              <h4 className="text-sm font-black text-orange-400 uppercase tracking-widest">Stripe Payment Gateway</h4>
            </div>
            <label className="flex items-center space-x-3 cursor-pointer">
              <span className="text-xs font-bold text-zinc-300">Enable Stripe Payments</span>
              <input
                type="checkbox"
                checked={stripeEnabled}
                onChange={(e) => setStripeEnabled(e.target.checked)}
                className="w-5 h-5 rounded text-orange-600 focus:ring-orange-500 bg-zinc-950 border-zinc-800"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">Stripe Publishable Key</label>
              <input
                type="text"
                value={stripePublicKey}
                onChange={(e) => setStripePublicKey(e.target.value)}
                placeholder="pk_test_..."
                className="w-full px-4 py-3 rounded-2xl border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">Stripe Secret Key</label>
              <input
                type="password"
                value={stripeSecretKey}
                onChange={(e) => setStripeSecretKey(e.target.value)}
                placeholder="sk_test_..."
                className="w-full px-4 py-3 rounded-2xl border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
              />
            </div>
          </div>
        </div>

        {/* WhatsApp Business API Settings */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-lg space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-orange-400" />
              <h4 className="text-sm font-black text-orange-400 uppercase tracking-widest">WhatsApp Business API Notifications</h4>
            </div>
            <label className="flex items-center space-x-3 cursor-pointer">
              <span className="text-xs font-bold text-zinc-300">Enable WhatsApp API</span>
              <input
                type="checkbox"
                checked={whatsappApiEnabled}
                onChange={(e) => setWhatsappApiEnabled(e.target.checked)}
                className="w-5 h-5 rounded text-orange-600 focus:ring-orange-500 bg-zinc-950 border-zinc-800"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">WhatsApp Phone Number ID</label>
              <input
                type="text"
                value={whatsappPhoneNumberId}
                onChange={(e) => setWhatsappPhoneNumberId(e.target.value)}
                placeholder="1039485920..."
                className="w-full px-4 py-3 rounded-2xl border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">WhatsApp Access Token</label>
              <input
                type="password"
                value={whatsappAccessToken}
                onChange={(e) => setWhatsappAccessToken(e.target.value)}
                placeholder="EAAG..."
                className="w-full px-4 py-3 rounded-2xl border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 px-8 rounded-2xl shadow-lg transition flex items-center space-x-2"
        >
          <Save className="w-5 h-5" />
          <span>Save All Settings</span>
        </button>
      </form>
    </div>
  );
}
