"use client";

import * as React from "react";
import { MotionConfig } from "framer-motion";
import { AuthProvider } from "@/context/auth-context";
import { StoreProvider } from "@/context/store-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <StoreProvider>{children}</StoreProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
