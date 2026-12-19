"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { FeedbackWidget } from "@/components/feedback/FeedbackWidget";
import { DynamicIsland } from "@/components/navigation/DynamicIsland";
import { SessionProvider } from "./SessionProvider";
import { ThemeProvider } from "./ThemeProvider";
import { ToastProvider } from "./ToastProvider";

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <SessionProvider>
            <DynamicIsland />
            {children}
            <FeedbackWidget />
          </SessionProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
