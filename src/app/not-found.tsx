import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="pt-28 pb-28 px-4 sm:px-8 flex flex-col items-center justify-center text-center min-h-[70vh] bg-white">
      <p className="text-[11px] uppercase tracking-[0.24em] text-[#6B6B66]">
        ERROR 404 — ARCHIVE NOT FOUND
      </p>
      <h1 className="mt-4 text-display-hero text-[#111110]">
        Page Unavailable
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#6B6B66]">
        The silhouette or editorial plate you are looking for has moved or is no
        longer in the active archive.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary" size="lg" asChild>
          <Link href="/shop">Explore Collection 04</Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href="/">Return Home</Link>
        </Button>
      </div>
    </div>
  );
}
