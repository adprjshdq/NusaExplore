"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Compass, Loader2, Lock, Mail, Sparkles } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

export default function LoginPage() {
  const router = useRouter();
  const { setUser, refreshWishlists, addToast } = useAppStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Email atau password salah.");
        setLoading(false);
        return;
      }

      setUser(data.user);
      await refreshWishlists();
      addToast("success", `Selamat datang, ${data.user.name}!`);

      if (data.user.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl border border-slate-100">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#1B7A43] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Beranda
        </Link>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-full bg-[#1B7A43]/10 text-[#1B7A43] flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1B7A43]">
            HorizonEscape
          </span>
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900">
          Login ke Akun Anda
        </h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          Masuk untuk memantau pesanan, mencetak e-ticket, atau mengelola
          destinasi.
        </p>

        {error && (
          <div className="mb-4 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#D3453B] font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="email@anda.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm focus:border-[#1B7A43] focus:bg-white focus:outline-none"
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm focus:border-[#1B7A43] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#D3453B] hover:bg-[#B7382F] text-white font-semibold py-3 text-sm shadow-lg shadow-[#D3453B]/20 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Memproses...
              </>
            ) : (
              "Login Now"
            )}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#1B7A43]" />
            Isi Cepat Akun Demo:
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail("user@travel.com");
                setPassword("user123");
              }}
              className="rounded-xl bg-[#EFF6FF] hover:bg-blue-100/70 border border-blue-100 p-2.5 text-left"
            >
              <div className="text-xs font-bold text-slate-800">Pelanggan</div>
              <div className="text-[11px] text-slate-500">user@travel.com</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("admin@travel.com");
                setPassword("admin123");
              }}
              className="rounded-xl bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-100 p-2.5 text-left"
            >
              <div className="text-xs font-bold text-[#1B7A43]">Admin</div>
              <div className="text-[11px] text-slate-500">admin@travel.com</div>
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="font-bold text-[#1B7A43] hover:underline"
          >
            Daftar Sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
