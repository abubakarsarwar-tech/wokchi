"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/customer/Header";
import HeroSlider from "@/components/customer/HeroSlider";
import CategorySlider from "@/components/customer/CategorySlider";
import ProductCard from "@/components/customer/ProductCard";
import ShoppingCart from "@/components/customer/ShoppingCart";
import ProductModal from "@/components/customer/ProductModal";
import CheckoutModal from "@/components/customer/CheckoutModal";
import LocationModal from "@/components/customer/LocationModal";
import { useUIStore } from "@/store/useUIStore";
import { Search, Utensils, Sparkles } from "lucide-react";
import { Toaster } from "sonner";

async function fetchSettings() {
  const res = await fetch("/api/settings");
  return res.json();
}

async function fetchBanners() {
  const res = await fetch("/api/banners");
  return res.json();
}

async function fetchCategories() {
  const res = await fetch("/api/categories");
  return res.json();
}

async function fetchProducts(categoryId?: string | null, search?: string) {
  let url = "/api/products?";
  if (categoryId) url += `categoryId=${categoryId}&`;
  if (search) url += `search=${encodeURIComponent(search)}`;
  const res = await fetch(url);
  return res.json();
}

export default function CustomerHomePage() {
  const { selectedCategory, searchQuery, setSearchQuery } = useUIStore();

  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: fetchSettings,
  });

  const { data: banners } = useQuery({
    queryKey: ["banners"],
    queryFn: fetchBanners,
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const { data: products, isLoading: isLoadingProducts } = useQuery({
    queryKey: ["products", selectedCategory, searchQuery],
    queryFn: () => fetchProducts(selectedCategory, searchQuery),
  });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-orange-500 selection:text-white">
      <Toaster position="top-center" richColors />

      {/* Sticky Header */}
      <Header settings={settings} />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Hero Banner Slider */}
        <HeroSlider banners={banners || []} />

        {/* Horizontal Category Slider */}
        <CategorySlider categories={categories || []} />

        {/* Search Bar for Mobile / Tablet */}
        <div className="my-6 block sm:hidden">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search delicious wok, burgers, boba..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start my-8">
          
          {/* Left Side: Product Catalog (2 products per row) */}
          <div className="lg:col-span-8 space-y-6">
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl sm:text-2xl font-black tracking-tight">
                  {selectedCategory
                    ? categories?.find((c: any) => c.id === selectedCategory)?.name || "Category Products"
                    : "Featured & Popular Dishes"}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                  Freshly cooked upon ordering with premium ingredients
                </p>
              </div>

              {/* Desktop Search Input */}
              <div className="hidden sm:block relative w-64">
                <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search menu..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs shadow-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* Products Grid (2 products per row) */}
            {isLoadingProducts ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-80 bg-zinc-200 dark:bg-zinc-800 rounded-3xl animate-pulse" />
                ))}
              </div>
            ) : products && products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {products.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8">
                <div className="w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-950/50 flex items-center justify-center mx-auto mb-3 text-3xl">
                  🔍
                </div>
                <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">No dishes found</h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Try searching with another term or selecting a different category.
                </p>
              </div>
            )}
          </div>

          {/* Right Side: Modern Sticky Shopping Cart */}
          <div className="lg:col-span-4">
            <ShoppingCart settings={settings} />
          </div>

        </div>

      </main>

      {/* Modals */}
      <ProductModal />
      <CheckoutModal settings={settings} />
      <LocationModal />

    </div>
  );
}
