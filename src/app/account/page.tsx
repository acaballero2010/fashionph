"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Package,
  Heart,
  RotateCcw,
  Check,
  LogOut,
  Cloud,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export default function AccountPage() {
  const { orders, wishlist, currency, setWishlistOpen } = useStore();
  const { user, loading, signInWithGoogle, signInWithEmail, signUpWithEmail, logout } =
    useAuth();

  const [authMode, setAuthMode] = React.useState<"signin" | "signup">("signin");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [authError, setAuthError] = React.useState<string | null>(null);
  const [authBusy, setAuthBusy] = React.useState(false);
  const [exchangeRequestedIds, setExchangeRequestedIds] = React.useState<
    string[]
  >([]);

  const requestExchange = (orderId: string) => {
    setExchangeRequestedIds((prev) =>
      prev.includes(orderId) ? prev : [...prev, orderId]
    );
  };

  const handleGoogle = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Unable to sign in with Google."
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      if (authMode === "signup") {
        await signUpWithEmail(name, email, password);
      } else {
        await signInWithEmail(email, password);
      }
      setPassword("");
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Authentication failed."
      );
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div className="pt-16 min-h-screen bg-white">
      <section className="border-b border-[#E5E5E0] bg-[#F7F6F3]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6B66]">
            CLIENT ARCHIVE
          </p>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-display-section text-[#111110]">
                {user?.displayName
                  ? `Welcome, ${user.displayName.split(" ")[0]}`
                  : "Orders & Account"}
              </h1>
              {user && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#6B6B66]">
                  <Cloud className="h-3.5 w-3.5 text-[#111110]" strokeWidth={1.5} />
                  <span>
                    Synced to Firebase ({user.email})
                  </span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#E5E5E0] bg-white px-4 text-[11px] uppercase tracking-[0.16em] text-[#111110] hover:border-[#111110] transition-colors cursor-pointer"
              >
                <Heart className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Saved Pieces ({wishlist.length})</span>
              </button>

              {user && (
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[#E5E5E0] bg-white px-4 text-[11px] uppercase tracking-[0.16em] text-[#6B6B66] hover:border-[#111110] hover:text-[#111110] transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-12 pb-24 space-y-12">
        {/* Firebase Sign-In / Sign-Up Card when not signed in */}
        {!loading && !user && (
          <div className="border border-[#E5E5E0] bg-[#F7F6F3] p-6 sm:p-8 max-w-xl">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#6B6B66]">
              FIREBASE CLOUD SYNC
            </p>
            <h2 className="mt-2 font-[var(--font-editorial)] text-3xl text-[#111110]">
              {authMode === "signin"
                ? "Sign in to your Atelier account"
                : "Create an Atelier account"}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6B6B66]">
              Sync your shopping bag, saved wishlist pieces, and Philippine
              courier order history across all devices.
            </p>

            <div className="mt-6">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full bg-white"
                disabled={authBusy}
                onClick={handleGoogle}
              >
                Continue with Google
              </Button>
            </div>

            <div className="my-5 flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-[#6B6B66]">
              <span className="h-px flex-1 bg-[#E5E5E0]" />
              <span>Or with Email</span>
              <span className="h-px flex-1 bg-[#E5E5E0]" />
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3">
              {authMode === "signup" && (
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="h-11 w-full border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
                />
              )}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="h-11 w-full border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min. 6 characters)"
                className="h-11 w-full border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
              />

              {authError && (
                <p className="text-xs text-[#9B2C2C]">{authError}</p>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={authBusy}
              >
                {authMode === "signin" ? "Sign In" : "Create Account"}
              </Button>
            </form>

            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === "signin" ? "signup" : "signin");
                setAuthError(null);
              }}
              className="mt-4 text-xs text-[#6B6B66] underline underline-offset-4 hover:text-[#111110] cursor-pointer"
            >
              {authMode === "signin"
                ? "New to Atelier NŌR? Create an account"
                : "Already have an account? Sign in"}
            </button>
          </div>
        )}

        {/* Orders Archive */}
        <div>
          <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#111110] mb-6">
            Order History ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <div className="border border-[#E5E5E0] bg-[#F7F6F3] py-16 px-6 text-center max-w-2xl">
              <Package
                className="h-7 w-7 mx-auto text-[#6B6B66] mb-4"
                strokeWidth={1.25}
              />
              <h3 className="font-[var(--font-editorial)] text-3xl text-[#111110]">
                No orders placed yet
              </h3>
              <p className="mt-2 text-sm text-[#6B6B66]">
                Completed orders from your checkout will appear here with live
                courier tracking and 30-day complimentary size exchanges.
              </p>
              <Button variant="primary" size="lg" className="mt-7" asChild>
                <Link href="/shop">Explore Collection 04</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => {
                const exchangeRequested = exchangeRequestedIds.includes(
                  order.id
                );
                const dateLabel = new Date(order.createdAt).toLocaleDateString(
                  "en-PH",
                  { year: "numeric", month: "short", day: "numeric" }
                );

                return (
                  <article
                    key={order.id}
                    className="border border-[#E5E5E0] bg-white"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E0] bg-[#F7F6F3] px-6 py-4 text-xs">
                      <div className="flex flex-wrap items-center gap-6">
                        <div>
                          <span className="block text-[10px] uppercase tracking-[0.18em] text-[#6B6B66]">
                            Reference
                          </span>
                          <span className="font-medium text-[#111110] tabular-nums">
                            {order.id}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase tracking-[0.18em] text-[#6B6B66]">
                            Date
                          </span>
                          <span className="text-[#111110]">{dateLabel}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase tracking-[0.18em] text-[#6B6B66]">
                            Payment
                          </span>
                          <span className="text-[#111110]">
                            {order.paymentLabel}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase tracking-[0.18em] text-[#6B6B66]">
                            Total
                          </span>
                          <span className="font-medium text-[#111110] tabular-nums">
                            {formatPrice(order.totalPhp, currency)}
                          </span>
                        </div>
                      </div>

                      <span className="border border-[#111110] bg-white px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[#111110]">
                        {order.status}
                      </span>
                    </div>

                    <div className="p-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3 overflow-x-auto">
                        {order.items.map((item) => (
                          <div
                            key={item.key}
                            className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden bg-[#F1F0EC]"
                            title={`${item.name} (${item.size})`}
                          >
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          </div>
                        ))}
                        <div className="pl-2 text-xs text-[#6B6B66]">
                          <p className="text-sm text-[#111110]">
                            {order.items[0]?.name}
                            {order.items.length > 1
                              ? ` + ${order.items.length - 1} more`
                              : ""}
                          </p>
                          <p className="mt-0.5">
                            {order.deliveryMethod.name} · {order.address.city}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => requestExchange(order.id)}
                          disabled={exchangeRequested}
                          className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#E5E5E0] px-4 text-[11px] uppercase tracking-[0.14em] text-[#111110] hover:border-[#111110] disabled:opacity-60 cursor-pointer"
                        >
                          {exchangeRequested ? (
                            <>
                              <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                              <span>Exchange Requested</span>
                            </>
                          ) : (
                            <>
                              <RotateCcw
                                className="h-3.5 w-3.5"
                                strokeWidth={1.5}
                              />
                              <span>Size Exchange</span>
                            </>
                          )}
                        </button>

                        <Button variant="primary" size="sm" asChild>
                          <Link href={`/orders/${order.id}`}>
                            <span>View Receipt</span>
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              strokeWidth={1.5}
                            />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
