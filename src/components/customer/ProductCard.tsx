"use client";

import React from "react";
import Image from "next/image";
import { Plus, Flame, Clock, Sparkles } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";
import { toast } from "sonner";

interface ProductCardProps {
  product: any;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { setSelectedProduct } = useUIStore();
  const addItem = useCartStore((state) => state.addItem);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    // If product has variants or modifiers, open modal. Otherwise quick add.
    if ((product.variants && product.variants.length > 0) || (product.modifiers && product.modifiers.length > 0)) {
      setSelectedProduct(product);
    } else {
      addItem({
        productId: product.id,
        productName: product.name,
        image: product.image,
        price: product.price,
        quantity: 1,
      });
      toast.success(`Added ${product.name} to cart!`);
    }
  };

  return (
    <div
      onClick={() => setSelectedProduct(product)}
      className="group bg-white dark:bg-zinc-800/90 rounded-3xl border border-zinc-200 dark:border-zinc-700 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer transform hover:-translate-y-1"
    >
      {/* Image container */}
      <div className="relative w-full h-48 sm:h-56 bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition duration-500"
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col space-y-1.5">
          {product.isFeatured && (
            <span className="inline-flex items-center space-x-1 bg-orange-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow">
              <Sparkles className="w-3 h-3" />
              <span>Featured</span>
            </span>
          )}
        </div>

        {product.comparePrice && product.comparePrice > product.price && (
          <span className="absolute top-3 right-3 bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow">
            Sale
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex flex-col flex-grow justify-between">
        <div>
          <div className="flex items-center space-x-3 text-xs text-zinc-500 dark:text-zinc-400 mb-1.5">
            {product.calories && (
              <span className="flex items-center space-x-1">
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                <span>{product.calories} kcal</span>
              </span>
            )}
            {product.preparationTime && (
              <span className="flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <span>{product.preparationTime}m</span>
              </span>
            )}
          </div>

          <h4 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition line-clamp-1">
            {product.name}
          </h4>

          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-700/50">
          <div className="flex items-baseline space-x-2">
            <span className="text-lg font-black text-orange-600 dark:text-orange-400">
              ${product.price.toFixed(2)}
            </span>
            {product.comparePrice && product.comparePrice > product.price && (
              <span className="text-xs text-zinc-400 line-through">
                ${product.comparePrice.toFixed(2)}
              </span>
            )}
          </div>

          <button
            onClick={handleQuickAdd}
            className="w-10 h-10 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center shadow-md hover:shadow-orange-600/30 transition transform active:scale-95"
            title="Add to Cart"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
