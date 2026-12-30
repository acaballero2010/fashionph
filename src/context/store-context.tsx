"use client";

import * as React from "react";
import { CurrencyCode } from "@/lib/utils";
import { Product, SizeOption, getProductById } from "@/data/catalog";
import type { OrderRecord } from "@/lib/checkout";
import { useAuth } from "@/context/auth-context";
import {
  fetchUserStoreData,
  syncUserStoreData,
  saveOrderToFirestore,
  fetchUserOrdersFromFirestore,
  trackAnalyticsEvent,
} from "@/lib/firestore-service";

export interface CartItem {
  key: string; // `${productId}__${colorName}__${size}`
  productId: string;
  name: string;
  price: number;
  colorName: string;
  colorHex: string;
  size: SizeOption;
  image: string;
  quantity: number;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  orders: OrderRecord[];
  currency: CurrencyCode;
  isBagOpen: boolean;
  isSearchOpen: boolean;
  isWishlistOpen: boolean;
  quickBuyProduct: Product | null;
  cartCount: number;
  cartSubtotal: number;
  freeShippingThreshold: number;
  addToCart: (item: Omit<CartItem, "key" | "quantity">, openDrawer?: boolean) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  addOrder: (order: OrderRecord) => void;
  getOrderById: (id: string) => OrderRecord | undefined;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  setCurrency: (currency: CurrencyCode) => void;
  setBagOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setWishlistOpen: (open: boolean) => void;
  openQuickBuy: (productId: string) => void;
  closeQuickBuy: () => void;
}

const StoreContext = React.createContext<StoreContextValue | null>(null);

const FREE_SHIPPING_PHP = 6500;

const INITIAL_CART: CartItem[] = [
  {
    key: "poplin-oversized-shirt__Optic White__M",
    productId: "poplin-oversized-shirt",
    name: "Crisp Poplin Architectural Shirt",
    price: 4450,
    colorName: "Optic White",
    colorHex: "#F8F8F6",
    size: "M",
    image:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=85",
    quantity: 1,
  },
];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = React.useState<CartItem[]>(INITIAL_CART);
  const [wishlist, setWishlist] = React.useState<string[]>([
    "structured-wool-overcoat",
  ]);
  const [orders, setOrders] = React.useState<OrderRecord[]>([]);
  const [currency, setCurrency] = React.useState<CurrencyCode>("PHP");
  const [isBagOpen, setBagOpen] = React.useState(false);
  const [isSearchOpen, setSearchOpen] = React.useState(false);
  const [isWishlistOpen, setWishlistOpen] = React.useState(false);
  const [quickBuyProduct, setQuickBuyProduct] = React.useState<Product | null>(
    null
  );

  // Hydrate from localStorage safely after mount
  const hydratedRef = React.useRef(false);
  React.useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const savedCart = window.localStorage.getItem("nor_cart_v2");
        const savedWishlist = window.localStorage.getItem("nor_wishlist_v2");
        const savedCurrency = window.localStorage.getItem("nor_currency_v2");
        const savedOrders = window.localStorage.getItem("nor_orders_v1");
        if (savedCart) setCart(JSON.parse(savedCart));
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
        if (savedOrders) setOrders(JSON.parse(savedOrders));
        if (
          savedCurrency === "USD" ||
          savedCurrency === "EUR" ||
          savedCurrency === "GBP" ||
          savedCurrency === "PHP"
        ) {
          setCurrency(savedCurrency);
        }
      } catch {
        // ignore storage errors
      } finally {
        hydratedRef.current = true;
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // Load synced cart, wishlist & orders from Firestore when user signs in
  React.useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      fetchUserStoreData(user.uid),
      fetchUserOrdersFromFirestore(user.uid),
    ]).then(([remoteStore, remoteOrders]) => {
      if (!active) return;
      if (remoteStore?.cart && remoteStore.cart.length > 0) {
        setCart(remoteStore.cart);
      }
      if (remoteStore?.wishlist && remoteStore.wishlist.length > 0) {
        setWishlist(remoteStore.wishlist);
      }
      if (remoteOrders.length > 0) {
        setOrders((prev) => {
          const map = new Map<string, OrderRecord>();
          for (const o of [...remoteOrders, ...prev]) {
            map.set(o.id, o);
          }
          return Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });
      }
    });
    return () => {
      active = false;
    };
  }, [user]);

  // Persist to localStorage + Firestore (if signed in)
  React.useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem("nor_cart_v2", JSON.stringify(cart));
      window.localStorage.setItem("nor_wishlist_v2", JSON.stringify(wishlist));
      window.localStorage.setItem("nor_currency_v2", currency);
      window.localStorage.setItem("nor_orders_v1", JSON.stringify(orders));
    } catch {
      // ignore
    }
    if (user) {
      void syncUserStoreData(user.uid, { cart, wishlist });
    }
  }, [cart, wishlist, currency, orders, user]);

  const addToCart = React.useCallback(
    (item: Omit<CartItem, "key" | "quantity">, openDrawer = true) => {
      const key = `${item.productId}__${item.colorName}__${item.size}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [...prev, { ...item, key, quantity: 1 }];
      });
      void trackAnalyticsEvent("add_to_cart", {
        currency: "PHP",
        value: item.price,
        items: [{ item_id: item.productId, item_name: item.name, price: item.price }],
      });
      if (openDrawer) setBagOpen(true);
    },
    []
  );

  const updateQuantity = React.useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = React.useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = React.useCallback(() => setCart([]), []);

  const addOrder = React.useCallback(
    (order: OrderRecord) => {
      setOrders((prev) => [order, ...prev]);
      void saveOrderToFirestore(order, user?.uid ?? null);
      void trackAnalyticsEvent("purchase", {
        transaction_id: order.id,
        currency: "PHP",
        value: order.totalPhp,
        shipping: order.shippingPhp,
      });
    },
    [user]
  );

  const getOrderById = React.useCallback(
    (id: string) => orders.find((o) => o.id === id),
    [orders]
  );

  const toggleWishlist = React.useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const isWishlisted = React.useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const openQuickBuy = React.useCallback((productId: string) => {
    const product = getProductById(productId);
    if (product) setQuickBuyProduct(product);
  }, []);

  const closeQuickBuy = React.useCallback(() => setQuickBuyProduct(null), []);

  const cartCount = React.useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = React.useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value = React.useMemo(
    () => ({
      cart,
      wishlist,
      orders,
      currency,
      isBagOpen,
      isSearchOpen,
      isWishlistOpen,
      quickBuyProduct,
      cartCount,
      cartSubtotal,
      freeShippingThreshold: FREE_SHIPPING_PHP,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      addOrder,
      getOrderById,
      toggleWishlist,
      isWishlisted,
      setCurrency,
      setBagOpen,
      setSearchOpen,
      setWishlistOpen,
      openQuickBuy,
      closeQuickBuy,
    }),
    [
      cart,
      wishlist,
      orders,
      currency,
      isBagOpen,
      isSearchOpen,
      isWishlistOpen,
      quickBuyProduct,
      cartCount,
      cartSubtotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      addOrder,
      getOrderById,
      toggleWishlist,
      isWishlisted,
      openQuickBuy,
      closeQuickBuy,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = React.useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within a StoreProvider");
  return ctx;
}
