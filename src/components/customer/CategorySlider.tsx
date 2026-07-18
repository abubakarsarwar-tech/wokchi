"use client";

import React from "react";
import Image from "next/image";
import { useUIStore } from "@/store/useUIStore";
import { Utensils } from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string;
}

interface CategorySliderProps {
  categories: Category[];
}

export default function CategorySlider({ categories }: CategorySliderProps) {
  const { selectedCategory, setSelectedCategory } = useUIStore();

  return (
    <div id="menu-section" className="my-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
          Explore Categories
        </h3>
        {selectedCategory && (
          <button
            onClick={() => setSelectedCategory(null)}
            className="text-sm font-semibold text-orange-600 dark:text-orange-400 hover:underline"
          >
            Show All
          </button>
        )}
      </div>

      <div className="flex space-x-4 overflow-x-auto pb-4 scrollbar-none snap-x">
        {/* All Categories Button */}
        <button
          onClick={() => setSelectedCategory(null)}
          className={`flex flex-col items-center justify-center p-3 rounded-2xl min-w-[100px] sm:min-w-[120px] transition snap-start border ${
            selectedCategory === null
              ? "bg-orange-600 text-white border-orange-600 shadow-md shadow-orange-600/20"
              : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-orange-500"
          }`}
        >
          <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-zinc-700 flex items-center justify-center mb-2 text-orange-600 dark:text-orange-400 font-bold">
            <Utensils className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold text-center truncate w-full">All Items</span>
        </button>

        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex flex-col items-center justify-center p-3 rounded-2xl min-w-[100px] sm:min-w-[120px] transition snap-start border ${
                isSelected
                  ? "bg-orange-600 text-white border-orange-600 shadow-md shadow-orange-600/20"
                  : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-orange-500"
              }`}
            >
              {cat.image ? (
                <div className="relative w-12 h-12 rounded-full overflow-hidden mb-2 shadow-xs">
                  <Image src={cat.image} alt={cat.name} fill className="object-cover" />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-zinc-700 flex items-center justify-center mb-2 text-orange-600 dark:text-orange-400 font-bold text-lg">
                  🍜
                </div>
              )}
              <span className="text-xs font-bold text-center truncate w-full">{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
