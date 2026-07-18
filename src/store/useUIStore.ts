import { create } from "zustand";

interface UIStore {
  selectedProduct: any | null;
  isProductModalOpen: boolean;
  selectedCategory: string | null;
  searchQuery: string;
  userLocation: { address: string; lat: number | null; lng: number | null };
  isLocationModalOpen: boolean;
  isCheckoutModalOpen: boolean;
  setSelectedProduct: (product: any | null) => void;
  setSelectedCategory: (categoryId: string | null) => void;
  setSearchQuery: (query: string) => void;
  setUserLocation: (location: { address: string; lat: number | null; lng: number | null }) => void;
  setLocationModalOpen: (open: boolean) => void;
  setCheckoutModalOpen: (open: boolean) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  selectedProduct: null,
  isProductModalOpen: false,
  selectedCategory: null,
  searchQuery: "",
  userLocation: {
    address: "742 Evergreen Terrace, Springfield",
    lat: 44.0462,
    lng: -123.0220,
  },
  isLocationModalOpen: false,
  isCheckoutModalOpen: false,
  setSelectedProduct: (product) =>
    set({ selectedProduct: product, isProductModalOpen: Boolean(product) }),
  setSelectedCategory: (categoryId) => set({ selectedCategory: categoryId }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setUserLocation: (location) => set({ userLocation: location }),
  setLocationModalOpen: (open) => set({ isLocationModalOpen: open }),
  setCheckoutModalOpen: (open) => set({ isCheckoutModalOpen: open }),
}));
