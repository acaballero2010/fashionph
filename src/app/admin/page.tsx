"use client";

import * as React from "react";
import Link from "next/link";
import {
  Shield,
  Package,
  Layers,
  Users,
  RefreshCw,
  Check,
  Download,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { PRODUCTS, ProductStatus, SizeOption } from "@/data/catalog";
import { OrderRecord } from "@/lib/checkout";
import {
  fetchAllOrdersAdmin,
  updateOrderStatusAdmin,
  seedCatalogToFirestore,
  fetchCatalogInventoryAdmin,
  updateProductInventoryAdmin,
  fetchWaitlistAdmin,
  fetchNewsletterAdmin,
  FirestoreInventoryRecord,
  WaitlistLead,
  NewsletterLead,
} from "@/lib/firestore-service";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";

const ADMIN_EMAIL = "acaballero.zero@gmail.com";
const ORDER_STATUSES: OrderRecord["status"][] = [
  "Confirmed",
  "Packing",
  "In Transit",
  "Delivered",
];

export default function AdminDashboardPage() {
  const { user, loading, signInWithGoogle } = useAuth();
  const [tab, setTab] = React.useState<"orders" | "inventory" | "leads">(
    "orders"
  );

  const [orders, setOrders] = React.useState<OrderRecord[]>([]);
  const [inventory, setInventory] = React.useState<FirestoreInventoryRecord[]>(
    []
  );
  const [waitlist, setWaitlist] = React.useState<WaitlistLead[]>([]);
  const [newsletter, setNewsletter] = React.useState<NewsletterLead[]>([]);

  const [fetching, setFetching] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [savedOrderId, setSavedOrderId] = React.useState<string | null>(null);
  const [trackingDrafts, setTrackingDrafts] = React.useState<
    Record<string, string>
  >({});
  const [statusDrafts, setStatusDrafts] = React.useState<
    Record<string, OrderRecord["status"]>
  >({});
  const [seeding, setSeeding] = React.useState(false);

  const isAuthorized = user?.email === ADMIN_EMAIL;

  const loadAdminData = React.useCallback(async () => {
    setFetching(true);
    setErrorMsg(null);
    try {
      const [ord, inv, wl, nl] = await Promise.all([
        fetchAllOrdersAdmin(),
        fetchCatalogInventoryAdmin(),
        fetchWaitlistAdmin(),
        fetchNewsletterAdmin(),
      ]);
      setOrders(ord);
      setInventory(inv);
      setWaitlist(wl);
      setNewsletter(nl);

      const tDrafts: Record<string, string> = {};
      const sDrafts: Record<string, OrderRecord["status"]> = {};
      for (const o of ord) {
        tDrafts[o.id] = o.trackingNumber ?? "";
        sDrafts[o.id] = o.status;
      }
      setTrackingDrafts(tDrafts);
      setStatusDrafts(sDrafts);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to load Firestore admin collections."
      );
    } finally {
      setFetching(false);
    }
  }, []);

  React.useEffect(() => {
    if (!isAuthorized) return;
    const id = window.setTimeout(() => {
      void loadAdminData();
    }, 0);
    return () => window.clearTimeout(id);
  }, [isAuthorized, loadAdminData]);

  const handleSaveOrder = async (orderId: string) => {
    const nextStatus = statusDrafts[orderId] ?? "Confirmed";
    const nextTracking = trackingDrafts[orderId] ?? "";
    try {
      await updateOrderStatusAdmin(orderId, nextStatus, nextTracking);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, status: nextStatus, trackingNumber: nextTracking }
            : o
        )
      );
      setSavedOrderId(orderId);
      window.setTimeout(() => setSavedOrderId(null), 1800);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update order."
      );
    }
  };

  const handleSeedCatalog = async () => {
    setSeeding(true);
    try {
      await seedCatalogToFirestore(PRODUCTS);
      await loadAdminData();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to seed catalog."
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleToggleSizeStock = async (
    item: FirestoreInventoryRecord,
    targetSize: SizeOption
  ) => {
    const nextSizes = item.sizes.map((s) =>
      s.size === targetSize ? { ...s, inStock: !s.inStock } : s
    );
    const anyInStock = nextSizes.some((s) => s.inStock);
    const nextStatus: ProductStatus | undefined = !anyInStock
      ? "Sold Out"
      : item.status === "Sold Out"
      ? undefined
      : item.status;

    setInventory((prev) =>
      prev.map((p) =>
        p.id === item.id ? { ...p, sizes: nextSizes, status: nextStatus } : p
      )
    );
    await updateProductInventoryAdmin(item.id, nextSizes, nextStatus);
  };

  const handleExportLeadsCsv = () => {
    const rows = [
      ["Type", "Contact", "Product"],
      ...waitlist.map((w) => ["Waitlist", w.contact, w.productName]),
      ...newsletter.map((n) => ["Newsletter", n.email, "Early Drop Access"]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "atelier-nor-leads.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Gate: Loading
  if (loading) {
    return (
      <div className="pt-28 pb-24 px-8 max-w-4xl mx-auto">
        <div className="h-10 w-64 skeleton-shimmer" />
        <div className="mt-8 h-64 w-full skeleton-shimmer" />
      </div>
    );
  }

  // Gate: Not Signed In or Not Admin
  if (!isAuthorized) {
    return (
      <div className="pt-28 pb-24 px-4 sm:px-8 max-w-lg mx-auto text-center">
        <div className="border border-[#E5E5E0] bg-[#F7F6F3] p-8 sm:p-10 space-y-5">
          <Shield
            className="h-7 w-7 mx-auto text-[#111110]"
            strokeWidth={1.25}
          />
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6B66]">
            ATELIER OPERATIONS
          </p>
          <h1 className="text-display-section text-[#111110]">Admin Access</h1>
          {user ? (
            <p className="text-sm text-[#6B6B66]">
              Signed in as <strong className="text-[#111110]">{user.email}</strong>
              , which is not authorized for Atelier NŌR admin operations.
            </p>
          ) : (
            <p className="text-sm text-[#6B6B66]">
              Sign in with your authorized Google admin account to manage live
              Firestore orders, inventory, and client leads.
            </p>
          )}
          <div className="pt-2 flex flex-col gap-3">
            {!user && (
              <Button
                variant="primary"
                size="lg"
                onClick={() => void signInWithGoogle()}
              >
                Sign In with Google
              </Button>
            )}
            <Button variant="outline" asChild>
              <Link href="/">Return to Storefront</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const totalRevenuePhp = orders.reduce((sum, o) => sum + o.totalPhp, 0);
  const pendingOrders = orders.filter(
    (o) => o.status === "Confirmed" || o.status === "Packing"
  ).length;

  return (
    <div className="pt-16 min-h-screen bg-white">
      {/* Admin Header */}
      <section className="border-b border-[#E5E5E0] bg-[#F7F6F3]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-10 sm:py-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6B66]">
                ATELIER NŌR — FIREBASE CONSOLE
              </p>
              <h1 className="mt-2 text-display-section text-[#111110]">
                Operations Dashboard
              </h1>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadAdminData()}
              disabled={fetching}
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", fetching && "animate-spin")}
                strokeWidth={1.5}
              />
              <span>Refresh Live Data</span>
            </Button>
          </div>

          {/* KPI Strip */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-[#E5E5E0] bg-white p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#6B6B66]">
                Gross Revenue
              </p>
              <p className="mt-2 font-[var(--font-editorial)] text-3xl tabular-nums text-[#111110]">
                {formatPrice(totalRevenuePhp, "PHP")}
              </p>
            </div>
            <div className="border border-[#E5E5E0] bg-white p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#6B6B66]">
                Total Orders
              </p>
              <p className="mt-2 font-[var(--font-editorial)] text-3xl tabular-nums text-[#111110]">
                {orders.length}
              </p>
            </div>
            <div className="border border-[#E5E5E0] bg-white p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#6B6B66]">
                Pending Fulfillment
              </p>
              <p className="mt-2 font-[var(--font-editorial)] text-3xl tabular-nums text-[#111110]">
                {pendingOrders}
              </p>
            </div>
            <div className="border border-[#E5E5E0] bg-white p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#6B6B66]">
                Waitlist & Leads
              </p>
              <p className="mt-2 font-[var(--font-editorial)] text-3xl tabular-nums text-[#111110]">
                {waitlist.length + newsletter.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="border-b border-[#E5E5E0] bg-white">
        <div className="mx-auto flex max-w-[1440px] gap-6 px-4 sm:px-8 lg:px-12 overflow-x-auto">
          {(
            [
              { id: "orders", label: `Orders (${orders.length})`, icon: Package },
              {
                id: "inventory",
                label: `Inventory (${inventory.length})`,
                icon: Layers,
              },
              {
                id: "leads",
                label: `Leads (${waitlist.length + newsletter.length})`,
                icon: Users,
              },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex min-h-[52px] items-center gap-2 border-b-2 text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer shrink-0",
                  active
                    ? "border-[#111110] text-[#111110] font-medium"
                    : "border-transparent text-[#6B6B66] hover:text-[#111110]"
                )}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-10 pb-24">
        {errorMsg && (
          <div className="mb-6 border border-[#9B2C2C]/30 bg-[#9B2C2C]/5 px-4 py-3 text-xs text-[#9B2C2C]">
            {errorMsg}
          </div>
        )}

        {/* TAB 1: Orders & Fulfillment */}
        {tab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="border border-[#E5E5E0] bg-[#F7F6F3] p-12 text-center text-sm text-[#6B6B66]">
                No orders recorded in Firestore yet. Place a test order at{" "}
                <Link href="/checkout" className="underline text-[#111110]">
                  /checkout
                </Link>{" "}
                to see it appear here live.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="border border-[#E5E5E0] bg-white p-5 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-medium tabular-nums text-[#111110]">
                        {order.id}
                      </span>
                      <span className="text-xs text-[#6B6B66]">
                        {order.address.fullName} ({order.address.city})
                      </span>
                      <span className="text-xs tabular-nums font-medium text-[#111110]">
                        {formatPrice(order.totalPhp, "PHP")}
                      </span>
                      <span className="text-[11px] text-[#6B6B66]">
                        · {order.paymentLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B6B66]">
                      {order.items
                        .map((i) => `${i.name} (${i.size} ×${i.quantity})`)
                        .join(", ")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      aria-label={`Status for ${order.id}`}
                      value={statusDrafts[order.id] ?? order.status}
                      onChange={(e) =>
                        setStatusDrafts((prev) => ({
                          ...prev,
                          [order.id]: e.target.value as OrderRecord["status"],
                        }))
                      }
                      className="h-11 border border-[#E5E5E0] bg-white px-3 text-xs text-[#111110] focus:border-[#111110] focus:outline-none"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={trackingDrafts[order.id] ?? ""}
                      onChange={(e) =>
                        setTrackingDrafts((prev) => ({
                          ...prev,
                          [order.id]: e.target.value,
                        }))
                      }
                      placeholder="LBC / J&T Waybill #"
                      className="h-11 w-44 border border-[#E5E5E0] bg-white px-3 text-xs tabular-nums text-[#111110] focus:border-[#111110] focus:outline-none"
                    />

                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => void handleSaveOrder(order.id)}
                    >
                      {savedOrderId === order.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>Saved</span>
                        </>
                      ) : (
                        "Save"
                      )}
                    </Button>

                    <Link
                      href={`/orders/${order.id}`}
                      aria-label={`View receipt ${order.id}`}
                      className="flex h-11 w-11 items-center justify-center border border-[#E5E5E0] text-[#111110] hover:border-[#111110]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: Live Firestore Inventory */}
        {tab === "inventory" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E5E5E0] bg-[#F7F6F3] p-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#111110]">
                  Firestore Products Collection
                </p>
                <p className="mt-1 text-xs text-[#6B6B66]">
                  Sync the 12 Collection 04 SKUs to Firestore to toggle live
                  per-size stock availability.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                disabled={seeding}
                onClick={() => void handleSeedCatalog()}
              >
                {seeding ? "Syncing..." : "Sync Catalog to Firestore"}
              </Button>
            </div>

            {inventory.length > 0 && (
              <div className="divide-y divide-[#E5E5E0] border border-[#E5E5E0]">
                {inventory.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#6B6B66]">
                        {item.sku} · {formatPrice(item.price, "PHP")}
                        {item.status ? ` · ${item.status}` : ""}
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-[#111110]">
                        {item.name}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.sizes.map((s) => (
                        <button
                          key={s.size}
                          type="button"
                          onClick={() => void handleToggleSizeStock(item, s.size)}
                          title={
                            s.inStock
                              ? `Mark ${s.size} Out of Stock`
                              : `Mark ${s.size} In Stock`
                          }
                          className={cn(
                            "h-10 min-w-[44px] px-2.5 border text-xs tabular-nums transition-colors cursor-pointer",
                            s.inStock
                              ? "border-[#111110] bg-[#111110] text-white"
                              : "border-[#E5E5E0] bg-white text-[#6B6B66] line-through"
                          )}
                        >
                          {s.size}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Waitlist & Newsletter Leads */}
        {tab === "leads" && (
          <div className="space-y-8">
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={handleExportLeadsCsv}>
                <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Export Leads CSV</span>
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="border border-[#E5E5E0] p-6">
                <h2 className="text-xs uppercase tracking-[0.18em] font-medium text-[#111110] mb-4">
                  Restock Waitlist ({waitlist.length})
                </h2>
                {waitlist.length === 0 ? (
                  <p className="text-xs text-[#6B6B66]">
                    No restock waitlist requests yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E5E5E0] text-xs">
                    {waitlist.map((w) => (
                      <li
                        key={w.id}
                        className="py-3 flex items-center justify-between gap-4"
                      >
                        <span className="font-medium text-[#111110]">
                          {w.contact}
                        </span>
                        <span className="text-[#6B6B66]">{w.productName}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="border border-[#E5E5E0] p-6">
                <h2 className="text-xs uppercase tracking-[0.18em] font-medium text-[#111110] mb-4">
                  Early Drop Newsletter ({newsletter.length})
                </h2>
                {newsletter.length === 0 ? (
                  <p className="text-xs text-[#6B6B66]">
                    No newsletter subscribers yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E5E5E0] text-xs">
                    {newsletter.map((n) => (
                      <li key={n.id} className="py-3 text-[#111110]">
                        {n.email}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
