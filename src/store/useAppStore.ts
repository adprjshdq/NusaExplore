"use client";

import { create } from "zustand";
import type { DestinationDTO, UserDTO } from "@/types";

export interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

interface AppState {
  user: UserDTO | null;
  authLoading: boolean;
  wishlistIds: string[];
  selectedDestination: DestinationDTO | null;
  modalTab: "overview" | "book";
  authModalOpen: boolean;
  authModalMode: "login" | "register";
  pendingBookAfterAuth: boolean;
  videoModalOpen: boolean;
  toasts: ToastItem[];

  setUser: (user: UserDTO | null) => void;
  setAuthLoading: (loading: boolean) => void;
  setWishlistIds: (ids: string[]) => void;
  refreshSession: () => Promise<void>;
  refreshWishlists: () => Promise<void>;
  toggleWishlist: (destinationId: string) => Promise<boolean>;

  openDestinationModal: (
    dest: DestinationDTO,
    tab?: "overview" | "book"
  ) => void;
  closeDestinationModal: () => void;
  setModalTab: (tab: "overview" | "book") => void;

  openAuthModal: (
    mode?: "login" | "register",
    pendingBook?: boolean
  ) => void;
  closeAuthModal: () => void;
  setAuthModalMode: (mode: "login" | "register") => void;

  setVideoModalOpen: (open: boolean) => void;

  addToast: (type: ToastItem["type"], message: string) => void;
  removeToast: (id: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  authLoading: true,
  wishlistIds: [],
  selectedDestination: null,
  modalTab: "overview",
  authModalOpen: false,
  authModalMode: "login",
  pendingBookAfterAuth: false,
  videoModalOpen: false,
  toasts: [],

  setUser: (user) => set({ user }),
  setAuthLoading: (authLoading) => set({ authLoading }),
  setWishlistIds: (wishlistIds) => set({ wishlistIds }),

  refreshSession: async () => {
    set({ authLoading: true });
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        set({ user: data.user ?? null, authLoading: false });
        if (data.user) {
          await get().refreshWishlists();
        } else {
          set({ wishlistIds: [] });
        }
      } else {
        set({ user: null, wishlistIds: [], authLoading: false });
      }
    } catch {
      set({ user: null, wishlistIds: [], authLoading: false });
    }
  },

  refreshWishlists: async () => {
    try {
      const res = await fetch("/api/wishlists", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const ids = Array.isArray(data.items)
          ? data.items.map(
              (w: { destination_id: string }) => w.destination_id
            )
          : [];
        set({ wishlistIds: ids });
      }
    } catch {
      // Ignore silent wishlist errors
    }
  },

  toggleWishlist: async (destinationId) => {
    const { user, wishlistIds, addToast, openAuthModal } = get();
    if (!user) {
      addToast("info", "Silakan login terlebih dahulu untuk menyimpan Wishlist.");
      openAuthModal("login", false);
      return false;
    }

    const exists = wishlistIds.includes(destinationId);
    const optimistic = exists
      ? wishlistIds.filter((id) => id !== destinationId)
      : [...wishlistIds, destinationId];
    set({ wishlistIds: optimistic });

    try {
      const res = await fetch("/api/wishlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination_id: destinationId }),
      });
      if (!res.ok) {
        set({ wishlistIds });
        addToast("error", "Gagal memperbarui wishlist.");
        return exists;
      }
      const data = await res.json();
      addToast(
        "success",
        data.saved
          ? "Destinasi ditambahkan ke Wishlist."
          : "Destinasi dihapus dari Wishlist."
      );
      return Boolean(data.saved);
    } catch {
      set({ wishlistIds });
      addToast("error", "Terjadi kesalahan jaringan.");
      return exists;
    }
  },

  openDestinationModal: (dest, tab = "overview") =>
    set({ selectedDestination: dest, modalTab: tab }),
  closeDestinationModal: () =>
    set({ selectedDestination: null, modalTab: "overview" }),
  setModalTab: (modalTab) => set({ modalTab }),

  openAuthModal: (mode = "login", pendingBook = false) =>
    set({
      authModalOpen: true,
      authModalMode: mode,
      pendingBookAfterAuth: pendingBook,
    }),
  closeAuthModal: () =>
    set({ authModalOpen: false, pendingBookAfterAuth: false }),
  setAuthModalMode: (authModalMode) => set({ authModalMode }),

  setVideoModalOpen: (videoModalOpen) => set({ videoModalOpen }),

  addToast: (type, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    set((state) => ({ toasts: [...state.toasts, { id, type, message }] }));
    setTimeout(() => {
      get().removeToast(id);
    }, 4000);
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
