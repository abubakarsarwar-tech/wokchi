"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X, Plus, Minus, Flame, Clock, Check, ShoppingBag } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";
import { toast } from "sonner";

export default function ProductModal() {
  const { selectedProduct, isProductModalOpen, setSelectedProduct } = useUIStore();
  const addItem = useCartStore((state) => state.addItem);

  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [selectedModifiers, setSelectedModifiers] = useState<Array<{ modifierId: string; modifierName: string; optionId: string; optionName: string; price: number }>>([]);
  const [specialNotes, setSpecialNotes] = useState("");

  if (!isProductModalOpen || !selectedProduct) return null;

  // Initialize default variant if exists and none selected
  const currentVariant = selectedVariant || (selectedProduct.variants?.[0] || null);
  const basePrice = currentVariant ? currentVariant.price : selectedProduct.price;
  const modifiersTotal = selectedModifiers.reduce((acc, m) => acc + m.price, 0);
  const totalPrice = (basePrice + modifiersTotal) * quantity;

  const handleModifierChange = (modifier: any, option: any) => {
    if (modifier.type === "SINGLE") {
      // Replace any option from this modifier
      const filtered = selectedModifiers.filter((m) => m.modifierId !== modifier.id);
      setSelectedModifiers([
        ...filtered,
        {
          modifierId: modifier.id,
          modifierName: modifier.name,
          optionId: option.id,
          optionName: option.name,
          price: option.price,
        },
      ]);
    } else {
      // Multiple
      const exists = selectedModifiers.some((m) => m.optionId === option.id);
      if (exists) {
        setSelectedModifiers(selectedModifiers.filter((m) => m.optionId !== option.id));
      } else {
        setSelectedModifiers([
          ...selectedModifiers,
          {
            modifierId: modifier.id,
            modifierName: modifier.name,
            optionId: option.id,
            optionName: option.name,
            price: option.price,
          },
        ]);
      }
    }
  };

  const handleAddToCart = () => {
    addItem({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      image: selectedProduct.image,
      price: selectedProduct.price,
      quantity,
      selectedVariant: currentVariant ? { id: currentVariant.id, name: currentVariant.name, price: currentVariant.price } : null,
      selectedModifiers,
    });
    toast.success(`Added ${quantity}x ${selectedProduct.name} to cart!`);
    setSelectedProduct(null);
    setQuantity(1);
    setSelectedVariant(null);
    setSelectedModifiers([]);
    setSpecialNotes("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Close Button */}
        <button
          onClick={() => setSelectedProduct(null)}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Image */}
        <div className="relative w-full h-64 sm:h-72 bg-zinc-100 dark:bg-zinc-800">
          <Image
            src={selectedProduct.image}
            alt={selectedProduct.name}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-6 right-6">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight drop-shadow">
              {selectedProduct.name}
            </h3>
            <div className="flex items-center space-x-4 text-xs text-zinc-200 mt-1">
              {selectedProduct.calories && (
                <span className="flex items-center space-x-1">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span>{selectedProduct.calories} kcal</span>
                </span>
              )}
              {selectedProduct.preparationTime && (
                <span className="flex items-center space-x-1">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>{selectedProduct.preparationTime} mins prep</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-grow">
          {/* Description */}
          <div>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {selectedProduct.description}
            </p>
          </div>

          {/* Variants (Sizes / Options) */}
          {selectedProduct.variants && selectedProduct.variants.length > 0 && (
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-3">
                Choose Option / Size *
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {selectedProduct.variants.map((v: any) => {
                  const isSelected = (currentVariant?.id || selectedProduct.variants[0].id) === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`flex items-center justify-between p-3.5 rounded-2xl border transition text-left ${
                        isSelected
                          ? "border-orange-600 bg-orange-50 dark:bg-orange-950/30 text-orange-900 dark:text-orange-200 font-bold shadow-xs"
                          : "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-orange-400"
                      }`}
                    >
                      <span className="text-sm">{v.name}</span>
                      <span className="text-sm font-semibold">${v.price.toFixed(2)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Modifiers & Toppings */}
          {selectedProduct.modifiers && selectedProduct.modifiers.map((mod: any) => (
            <div key={mod.id}>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                  {mod.name} {mod.required && <span className="text-orange-600">*</span>}
                </h4>
                <span className="text-xs text-zinc-400 font-medium">
                  {mod.type === "SINGLE" ? "Choose 1" : "Choose multiple"}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mod.options.map((opt: any) => {
                  const isSelected = selectedModifiers.some((m) => m.optionId === opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleModifierChange(mod, opt)}
                      className={`flex items-center justify-between p-3.5 rounded-2xl border transition text-left ${
                        isSelected
                          ? "border-orange-600 bg-orange-50 dark:bg-orange-950/30 text-orange-900 dark:text-orange-200 font-bold shadow-xs"
                          : "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-orange-400"
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${isSelected ? "border-orange-600 bg-orange-600 text-white" : "border-zinc-300 dark:border-zinc-600"}`}>
                          {isSelected && <Check className="w-3 h-3" />}
                        </div>
                        <span className="text-sm">{opt.name}</span>
                      </div>
                      {opt.price > 0 && (
                        <span className="text-sm font-semibold">+${opt.price.toFixed(2)}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Special Notes */}
          <div>
            <label className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-2">
              Special Instructions / Notes
            </label>
            <textarea
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
              placeholder="e.g. Extra spicy, no onions, sauce on the side..."
              rows={2}
              className="w-full px-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Footer / Add to Cart Bar */}
        <div className="p-6 bg-zinc-50 dark:bg-zinc-800/80 border-t border-zinc-200 dark:border-zinc-700 flex items-center justify-between">
          {/* Quantity Selector */}
          <div className="flex items-center space-x-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-1.5 shadow-xs">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center text-zinc-800 dark:text-zinc-200 transition"
              title="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-bold text-zinc-900 dark:text-zinc-100 text-base">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center text-zinc-800 dark:text-zinc-200 transition"
              title="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            className="flex-grow ml-4 bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 px-6 rounded-2xl shadow-lg hover:shadow-orange-600/30 transition flex items-center justify-center space-x-2"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>Add to Cart • ${totalPrice.toFixed(2)}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
