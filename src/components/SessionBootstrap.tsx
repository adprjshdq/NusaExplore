"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

export function SessionBootstrap() {
  const refreshSession = useAppStore((s) => s.refreshSession);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  return null;
}
