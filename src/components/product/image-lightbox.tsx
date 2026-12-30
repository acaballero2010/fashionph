"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface ImageLightboxProps {
  images: string[];
  activeIndex: number | null;
  altPrefix: string;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export function ImageLightbox({
  images,
  activeIndex,
  altPrefix,
  onClose,
  onNavigate,
}: ImageLightboxProps) {
  const isOpen = activeIndex !== null;

  React.useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate((activeIndex + 1) % images.length);
      if (e.key === "ArrowLeft")
        onNavigate((activeIndex - 1 + images.length) % images.length);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, activeIndex, images.length, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {isOpen && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex flex-col bg-white/98 backdrop-blur-md text-[#111110]"
          role="dialog"
          aria-modal="true"
          aria-label="Garment detail zoom"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-[#E5E5E0] px-6 py-4">
            <span className="text-xs uppercase tracking-[0.18em] text-[#6B6B66] tabular-nums">
              Plate {activeIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close zoom gallery"
              className="flex h-11 w-11 items-center justify-center hover:bg-[#F7F6F3] cursor-pointer -mr-2"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Center High-Res Image */}
          <div className="relative flex-1 flex items-center justify-center p-4 sm:p-10">
            {images.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  onNavigate((activeIndex - 1 + images.length) % images.length)
                }
                aria-label="Previous image"
                className="absolute left-3 sm:left-6 z-10 flex h-12 w-12 items-center justify-center border border-[#E5E5E0] bg-white hover:border-[#111110] cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
              </button>
            )}

            <div className="relative h-full w-full max-w-3xl">
              <Image
                src={images[activeIndex]}
                alt={`${altPrefix} zoom view ${activeIndex + 1}`}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>

            {images.length > 1 && (
              <button
                type="button"
                onClick={() => onNavigate((activeIndex + 1) % images.length)}
                aria-label="Next image"
                className="absolute right-3 sm:right-6 z-10 flex h-12 w-12 items-center justify-center border border-[#E5E5E0] bg-white hover:border-[#111110] cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
