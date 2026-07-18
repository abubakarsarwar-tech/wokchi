"image/png"
"use client";

import React from "react";
import Image from "next/image";
import { MapPin, MessageCircle, ShoppingBag, Search, Menu, PhoneCall } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";

interface HeaderProps {
  settings: any;
}

export default function Header({ settings }: HeaderProps) {
  const { userLocation, setLocationModalOpen, setSearchQuery, searchQuery } = useUIStore();
  const items = useCartStore((state) => state.items);
  const totalItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const whatsappUrl = `https://wa.me/${settings?.whatsappNumber?.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    settings?.whatsappMessageTemplate || "Hello Wokchi, I would like to inquire about your menu:"
  )}`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 transition-colors shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Left: Location Detector */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setLocationModalOpen(true)}
            className="flex items-center space-x-2 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800 p-2 rounded-xl transition group"
            title="Change Delivery Location"
          >
            <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-950/50 flex items-center justify-center text-orange-600 dark:text-orange-400 group-hover:scale-105 transition">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="hidden sm:block">
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Deliver to</p>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 max-w-[200px] truncate">
                {userLocation.address || "Select Location"}
              </p>
            </div>
          </button>
        </div>

        {/* Center: Restaurant Logo */}
        <div className="absolute left-1/2 transform -translate-x-1/2 flex flex-col items-center cursor-pointer">
          <a href="/" className="flex items-center space-x-2 group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white font-bold text-2xl shadow-md group-hover:rotate-6 transition">
              🍜
            </div>
            <div className="text-center hidden md:block">
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
                {settings?.name || "Wokchi"}
              </span>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium tracking-wider uppercase">
                Asian Kitchen & Fast Food
              </p>
            </div>
          </a>
        </div>

        {/* Right: WhatsApp & Search / Cart Mobile */}
        <div className="flex items-center space-x-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-full font-medium text-sm transition shadow-sm hover:shadow-md"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Us</span>
          </a>

          {/* Quick WhatsApp mobile icon */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sm:hidden w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm"
            title="WhatsApp Contact"
          >
            <MessageCircle className="w-5 h-5" />
          </a>
        </div>

      </div>
    </header>
  );
}
