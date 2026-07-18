"use client";

import React, { useState } from "react";
import { X, MapPin, Navigation, Search } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { toast } from "sonner";

export default function LocationModal() {
  const { isLocationModalOpen, setLocationModalOpen, userLocation, setUserLocation } = useUIStore();
  const [addressInput, setAddressInput] = useState(userLocation.address);
  const [isDetecting, setIsDetecting] = useState(false);

  if (!isLocationModalOpen) return null;

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setIsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // Set mock address or coordinates
        const detected = `Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
        setUserLocation({
          address: detected,
          lat: latitude,
          lng: longitude,
        });
        setIsDetecting(false);
        setLocationModalOpen(false);
        toast.success("Location detected successfully!");
      },
      (error) => {
        setIsDetecting(false);
        toast.error("Unable to retrieve your location. Please enter manually.");
      }
    );
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressInput.trim()) return;

    setUserLocation({
      ...userLocation,
      address: addressInput.trim(),
    });
    setLocationModalOpen(false);
    toast.success("Delivery location updated!");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl overflow-hidden p-6 space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-100 dark:bg-orange-950/50 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
                Choose Delivery Location
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Set your delivery address for accurate fees
              </p>
            </div>
          </div>
          <button
            onClick={() => setLocationModalOpen(false)}
            className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center text-zinc-600 dark:text-zinc-300 transition"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auto Detect Button */}
        <button
          type="button"
          onClick={handleDetectLocation}
          disabled={isDetecting}
          className="w-full bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 hover:bg-orange-100 text-orange-800 dark:text-orange-200 font-bold py-3.5 px-4 rounded-2xl transition flex items-center justify-center space-x-2"
        >
          <Navigation className={`w-4 h-4 ${isDetecting ? "animate-spin" : ""}`} />
          <span>{isDetecting ? "Detecting GPS Location..." : "Automatically Detect My Location"}</span>
        </button>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-zinc-200 dark:border-zinc-700"></div>
          <span className="flex-shrink mx-4 text-xs text-zinc-400 uppercase font-bold">Or enter manually</span>
          <div className="flex-grow border-t border-zinc-200 dark:border-zinc-700"></div>
        </div>

        {/* Manual Address Form */}
        <form onSubmit={handleSaveAddress} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase mb-1">
              Street Address & City *
            </label>
            <input
              type="text"
              required
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              placeholder="e.g. 123 Culinary Ave, Springfield"
              className="w-full px-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg transition"
          >
            Confirm Location
          </button>
        </form>

      </div>
    </div>
  );
}
