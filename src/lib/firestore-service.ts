import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { logEvent } from "firebase/analytics";
import { db, getFirebaseAnalytics } from "@/lib/firebase";
import type { CartItem } from "@/context/store-context";
import type { OrderRecord } from "@/lib/checkout";
import type { ProductReview } from "@/data/reviews";
import type { Product, ProductStatus, SizeOption } from "@/data/catalog";

// --- User Profile (Cart + Wishlist Sync) ---
export async function fetchUserStoreData(uid: string): Promise<{
  cart?: CartItem[];
  wishlist?: string[];
} | null> {
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, "users", uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      cart: Array.isArray(data.cart) ? (data.cart as CartItem[]) : undefined,
      wishlist: Array.isArray(data.wishlist)
        ? (data.wishlist as string[])
        : undefined,
    };
  } catch {
    return null;
  }
}

export async function syncUserStoreData(
  uid: string,
  payload: { cart: CartItem[]; wishlist: string[] }
): Promise<void> {
  if (!db) return;
  try {
    await setDoc(
      doc(db, "users", uid),
      {
        cart: payload.cart,
        wishlist: payload.wishlist,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // non-blocking sync
  }
}

// --- Orders ---
export async function saveOrderToFirestore(
  order: OrderRecord,
  userId: string | null
): Promise<void> {
  if (!db) return;
  try {
    await setDoc(doc(db, "orders", order.id), {
      ...order,
      userId: userId ?? null,
      createdAtServer: serverTimestamp(),
    });
  } catch {
    // local order already saved as fallback
  }
}

export async function fetchOrderFromFirestore(
  orderId: string
): Promise<OrderRecord | null> {
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, "orders", orderId));
    if (!snap.exists()) return null;
    return snap.data() as OrderRecord;
  } catch {
    return null;
  }
}

export async function fetchUserOrdersFromFirestore(
  uid: string
): Promise<OrderRecord[]> {
  if (!db) return [];
  try {
    const q = query(collection(db, "orders"), where("userId", "==", uid));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => d.data() as OrderRecord);
    return list.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return [];
  }
}

// --- Verified Reviews ---
export async function saveReviewToFirestore(
  review: ProductReview
): Promise<void> {
  if (!db) return;
  try {
    await addDoc(collection(db, "reviews"), {
      ...review,
      createdAtServer: serverTimestamp(),
    });
  } catch {
    // non-blocking
  }
}

export async function fetchReviewsFromFirestore(
  productId: string
): Promise<ProductReview[]> {
  if (!db) return [];
  try {
    const q = query(
      collection(db, "reviews"),
      where("productId", "==", productId)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as ProductReview),
      id: d.id,
    }));
  } catch {
    return [];
  }
}

// --- Waitlist & Newsletter ---
export async function saveWaitlistToFirestore(
  productId: string,
  productName: string,
  contact: string
): Promise<void> {
  if (!db) return;
  try {
    await addDoc(collection(db, "waitlist"), {
      productId,
      productName,
      contact,
      createdAt: serverTimestamp(),
    });
  } catch {
    // non-blocking
  }
}

export async function saveNewsletterToFirestore(email: string): Promise<void> {
  if (!db) return;
  try {
    await addDoc(collection(db, "newsletter"), {
      email,
      createdAt: serverTimestamp(),
    });
  } catch {
    // non-blocking
  }
}

// --- Google Analytics E-Commerce Events ---
export async function trackAnalyticsEvent(
  eventName: string,
  params?: Record<string, unknown>
): Promise<void> {
  try {
    const analytics = await getFirebaseAnalytics();
    if (analytics) {
      logEvent(analytics, eventName, params);
    }
  } catch {
    // ignore analytics errors
  }
}

// --- Admin Services ---
export interface WaitlistLead {
  id: string;
  productId: string;
  productName: string;
  contact: string;
}

export interface NewsletterLead {
  id: string;
  email: string;
}

export interface FirestoreInventoryRecord {
  id: string;
  sku: string;
  name: string;
  price: number;
  status?: ProductStatus;
  sizes: { size: SizeOption; inStock: boolean }[];
}

export async function fetchAllOrdersAdmin(): Promise<OrderRecord[]> {
  if (!db) return [];
  const snap = await getDocs(collection(db, "orders"));
  return snap.docs
    .map((d) => d.data() as OrderRecord)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function updateOrderStatusAdmin(
  orderId: string,
  status: OrderRecord["status"],
  trackingNumber?: string
): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, "orders", orderId), {
    status,
    trackingNumber: trackingNumber?.trim() || null,
    updatedAt: serverTimestamp(),
  });
}

export async function seedCatalogToFirestore(products: Product[]): Promise<void> {
  if (!db) return;
  await Promise.all(
    products.map((p) =>
      setDoc(
        doc(db!, "products", p.id),
        {
          id: p.id,
          sku: p.sku,
          name: p.name,
          price: p.price,
          category: p.category,
          material: p.material,
          status: p.status ?? null,
          sizes: p.sizes,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      )
    )
  );
}

export async function fetchCatalogInventoryAdmin(): Promise<
  FirestoreInventoryRecord[]
> {
  if (!db) return [];
  const snap = await getDocs(collection(db, "products"));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      sku: String(data.sku ?? ""),
      name: String(data.name ?? ""),
      price: Number(data.price ?? 0),
      status: (data.status as ProductStatus | null) ?? undefined,
      sizes: Array.isArray(data.sizes)
        ? (data.sizes as { size: SizeOption; inStock: boolean }[])
        : [],
    };
  });
}

export async function updateProductInventoryAdmin(
  productId: string,
  sizes: { size: SizeOption; inStock: boolean }[],
  status?: ProductStatus
): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, "products", productId), {
    sizes,
    status: status ?? null,
    updatedAt: serverTimestamp(),
  });
}

export async function fetchWaitlistAdmin(): Promise<WaitlistLead[]> {
  if (!db) return [];
  const snap = await getDocs(collection(db, "waitlist"));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      productId: String(data.productId ?? ""),
      productName: String(data.productName ?? ""),
      contact: String(data.contact ?? ""),
    };
  });
}

export async function fetchNewsletterAdmin(): Promise<NewsletterLead[]> {
  if (!db) return [];
  const snap = await getDocs(collection(db, "newsletter"));
  return snap.docs.map((d) => ({
    id: d.id,
    email: String(d.data().email ?? ""),
  }));
}
