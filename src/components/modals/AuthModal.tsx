"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Compass,
  Loader2,
  Lock,
  Mail,
  Phone,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

export function AuthModal() {
  const router = useRouter();
  const {
    authModalOpen,
    authModalMode,
    pendingBookAfterAuth,
    closeAuthModal,
    setAuthModalMode,
    setUser,
    refreshWishlists,
    setModalTab,
    addToast,
  } = useAppStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setError(null);
    setPassword("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint =
        authModalMode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        authModalMode === "login"
          ? { email, password }
          : { name, email, phone, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Terjadi kesalahan otentikasi.");
        setSubmitting(false);
        return;
      }

      setUser(data.user);
      await refreshWishlists();

      const wasBooking = pendingBookAfterAuth;
      closeAuthModal();
      resetForm();

      addToast(
        "success",
        authModalMode === "login"
          ? `Selamat datang kembali, ${data.user.name}!`
          : `Akun berhasil dibuat. Selamat menjelajah, ${data.user.name}!`
      );

      if (wasBooking) {
        setModalTab("book");
      } else if (data.user.role === "ADMIN") {
        router.push("/admin");
      }
    } catch {
      setError("Koneksi gagal. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setAuthModalMode("login");
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          onClick={closeAuthModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl border border-slate-100"
          >
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label="Tutup modal login"
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-full bg-[#1B7A43]/10 text-[#1B7A43] flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#1B7A43]">
                HorizonEscape Account
              </span>
            </div>

            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {authModalMode === "login"
                ? "Welcome Back, Explorer"
                : "Create Traveler Account"}
            </h2>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              {pendingBookAfterAuth
                ? "Masuk atau daftar sejenak untuk melanjutkan pemesanan paket wisata Anda."
                : "Kelola pesanan trip, e-ticket, wishlist, atau akses panel kurasi wisata."}
            </p>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 rounded-full bg-[#F1F5F9] p-1 mb-5">
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode("login");
                  setError(null);
                }}
                className={`rounded-full py-2 text-sm font-semibold transition-all ${
                  authModalMode === "login"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode("register");
                  setError(null);
                }}
                className={`rounded-full py-2 text-sm font-semibold transition-all ${
                  authModalMode === "register"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Register
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#D3453B] font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {authModalMode === "register" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nadia Kusuma"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-[#1B7A43] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      No. WhatsApp
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="081234567890"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-[#1B7A43] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="traveler@email.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-[#1B7A43] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-[#1B7A43] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#D3453B] hover:bg-[#B7382F] text-white font-semibold py-3 text-sm shadow-lg shadow-[#D3453B]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Memproses...
                  </>
                ) : authModalMode === "login" ? (
                  "Login Now"
                ) : (
                  "Buat Akun Traveler"
                )}
              </button>
            </form>

            {/* Quick Demo Credentials */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2.5">
                <Sparkles className="w-3.5 h-3.5 text-[#1B7A43]" />
                Akun Demo Siap Uji:
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo("user@travel.com", "user123")}
                  className="rounded-xl bg-[#EFF6FF] hover:bg-blue-100/70 border border-blue-100 px-3 py-2 text-left transition-colors"
                >
                  <div className="text-xs font-bold text-slate-800">
                    Pelanggan
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    user@travel.com
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo("admin@travel.com", "admin123")}
                  className="rounded-xl bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-100 px-3 py-2 text-left transition-colors"
                >
                  <div className="text-xs font-bold text-[#1B7A43]">Admin</div>
                  <div className="text-[11px] text-slate-500 truncate">
                    admin@travel.com
                  </div>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
