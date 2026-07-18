import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  cartItemId: string;
  productId: string;
  productName: string;
  image: string;
  price: number;
  quantity: number;
  selectedVariant?: { id: string; name: string; price: number } | null;
  selectedModifiers?: Array<{ modifierId: string; modifierName: string; optionId: string; optionName: string; price: number }>;
  totalPrice: number;
}

interface CartStore {
  items: CartItem[];
  coupon: { code: string; discountType: string; discountValue: number } | null;
  customerInfo: {
    name: string;
    phone: string;
    email: string;
    address: string;
    notes: string;
    orderType: "DELIVERY" | "PICKUP" | "DINE_IN";
    paymentMethod: "CASH_ON_DELIVERY" | "ONLINE_PAYMENT" | "WHATSAPP";
  };
  addItem: (item: Omit<CartItem, "cartItemId" | "totalPrice">) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (coupon: { code: string; discountType: string; discountValue: number } | null) => void;
  updateCustomerInfo: (info: Partial<CartStore["customerInfo"]>) => void;
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getTaxAmount: (subtotal: number, taxRate: number) => number;
  getDeliveryFee: (subtotal: number, deliveryFee: number, freeThreshold: number) => number;
  getTotal: (taxRate: number, deliveryFee: number, freeThreshold: number) => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      customerInfo: {
        name: "",
        phone: "",
        email: "",
        address: "",
        notes: "",
        orderType: "DELIVERY",
        paymentMethod: "CASH_ON_DELIVERY",
      },
      addItem: (item) => {
        const variantPrice = item.selectedVariant?.price ?? item.price;
        const modifiersPrice = item.selectedModifiers?.reduce((acc, m) => acc + m.price, 0) ?? 0;
        const unitPrice = variantPrice + modifiersPrice;
        const totalPrice = unitPrice * item.quantity;
        const cartItemId = `${item.productId}_${item.selectedVariant?.id || 'base'}_${JSON.stringify(item.selectedModifiers || [])}`;

        set((state) => {
          const existingIndex = state.items.findIndex((i) => i.cartItemId === cartItemId);
          if (existingIndex > -1) {
            const updated = [...state.items];
            const newQty = updated[existingIndex].quantity + item.quantity;
            updated[existingIndex] = {
              ...updated[existingIndex],
              quantity: newQty,
              totalPrice: unitPrice * newQty,
            };
            return { items: updated };
          }
          return {
            items: [...state.items, { ...item, cartItemId, totalPrice }],
          };
        });
      },
      removeItem: (cartItemId) => {
        set((state) => ({
          items: state.items.filter((i) => i.cartItemId !== cartItemId),
        }));
      },
      updateQuantity: (cartItemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(cartItemId);
          return;
        }
        set((state) => ({
          items: state.items.map((item) => {
            if (item.cartItemId === cartItemId) {
              const variantPrice = item.selectedVariant?.price ?? item.price;
              const modifiersPrice = item.selectedModifiers?.reduce((acc, m) => acc + m.price, 0) ?? 0;
              const unitPrice = variantPrice + modifiersPrice;
              return {
                ...item,
                quantity,
                totalPrice: unitPrice * quantity,
              };
            }
            return item;
          }),
        }));
      },
      clearCart: () => set({ items: [], coupon: null }),
      applyCoupon: (coupon) => set({ coupon }),
      updateCustomerInfo: (info) =>
        set((state) => ({
          customerInfo: { ...state.customerInfo, ...info },
        })),
      getSubtotal: () => {
        return get().items.reduce((acc, item) => acc + item.totalPrice, 0);
      },
      getDiscountAmount: () => {
        const { coupon } = get();
        if (!coupon) return 0;
        const subtotal = get().getSubtotal();
        if (coupon.discountType === "PERCENTAGE") {
          return (subtotal * coupon.discountValue) / 100;
        }
        return Math.min(coupon.discountValue, subtotal);
      },
      getTaxAmount: (subtotal, taxRate) => {
        const discount = get().getDiscountAmount();
        const taxable = Math.max(0, subtotal - discount);
        return (taxable * taxRate) / 100;
      },
      getDeliveryFee: (subtotal, deliveryFee, freeThreshold) => {
        if (subtotal >= freeThreshold || get().customerInfo.orderType !== "DELIVERY") {
          return 0;
        }
        return deliveryFee;
      },
      getTotal: (taxRate, deliveryFee, freeThreshold) => {
        const subtotal = get().getSubtotal();
        const discount = get().getDiscountAmount();
        const tax = get().getTaxAmount(subtotal, taxRate);
        const delivery = get().getDeliveryFee(subtotal, deliveryFee, freeThreshold);
        return Math.max(0, subtotal - discount + tax + delivery);
      },
    }),
    {
      name: "wokchi-cart-storage",
    }
  )
);
