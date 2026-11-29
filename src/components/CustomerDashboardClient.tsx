"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Compass,
  FileText,
  Heart,
  Loader2,
  LogOut,
  MapPin,
  Shield,
  Ticket,
  Trash2,
  Upload,
  User as UserIcon,
  Users,
} from "lucide-react";
import type { BookingDTO, DestinationDTO, UserDTO } from "@/types";
import {
  formatDateShort,
  formatRupiah,
  getBookingStatusMeta,
} from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import { ETicketModal } from "@/components/ETicketModal";
import { DestinationModal } from "@/components/modals/DestinationModal";

interface WishlistEntry {
  id: string;
  destination_id: string;
  destination: DestinationDTO;
}

interface CustomerDashboardClientProps {
  initialUser: UserDTO;
  initialBookings: BookingDTO[];
  initialWishlists: WishlistEntry[];
}

export function CustomerDashboardClient({
  initialUser,
  initialBookings,
  initialWishlists,
}: CustomerDashboardClientProps) {
  const router = useRouter();
  const { setUser, setWishlistIds, openDestinationModal, addToast } =
    useAppStore();

  const [tab, setTab] = useState<"bookings" | "wishlist" | "profile">(
    "bookings"
  );
  const [userProfile, setUserProfile] = useState<UserDTO>(initialUser);
  const [bookings, setBookings] = useState<BookingDTO[]>(initialBookings);
  const [wishlists, setWishlists] = useState<WishlistEntry[]>(initialWishlists);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [ticketBooking, setTicketBooking] = useState<BookingDTO | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  // Profile form state
  const [name, setName] = useState(initialUser.name);
  const [phone, setPhone] = useState(initialUser.phone || "");
  const [avatarUrl, setAvatarUrl] = useState(initialUser.avatar_url || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const filteredBookings =
    statusFilter === "ALL"
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  const handleUploadProof = async (bookingId: string, file: File) => {
    setUploadingId(bookingId);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "payments");

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) {
        addToast("error", uploadData.error || "Gagal mengunggah bukti bayar.");
        setUploadingId(null);
        return;
      }

      const patchRes = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_proof_url: uploadData.url }),
      });
      const patchData = await patchRes.json();
      if (!patchRes.ok) {
        addToast("error", patchData.error || "Gagal memperbarui booking.");
        setUploadingId(null);
        return;
      }

      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? patchData.booking : b))
      );
      addToast(
        "success",
        "Bukti pembayaran diunggah! Menunggu verifikasi Admin."
      );
    } catch {
      addToast("error", "Terjadi kesalahan saat mengunggah bukti.");
    } finally {
      setUploadingId(null);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast("error", data.error || "Gagal membatalkan pesanan.");
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? data.booking : b))
      );
      addToast("info", "Pesanan berhasil dibatalkan.");
    } catch {
      addToast("error", "Kesalahan jaringan.");
    }
  };

  const handleRemoveWishlist = async (destinationId: string) => {
    try {
      const res = await fetch("/api/wishlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination_id: destinationId }),
      });
      if (res.ok) {
        const next = wishlists.filter(
          (w) => w.destination_id !== destinationId
        );
        setWishlists(next);
        setWishlistIds(next.map((w) => w.destination_id));
        addToast("info", "Dihapus dari Wishlist.");
      }
    } catch {
      addToast("error", "Gagal memperbarui wishlist.");
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "avatars");
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    if (res.ok) {
      setAvatarUrl(data.url);
      addToast("success", "Foto profil siap disimpan.");
    } else {
      addToast("error", data.error || "Gagal upload foto.");
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          avatar_url: avatarUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast("error", data.error || "Gagal menyimpan profil.");
        setSavingProfile(false);
        return;
      }
      setUserProfile(data.user);
      setUser(data.user);
      addToast("success", "Profil berhasil diperbarui!");
    } catch {
      addToast("error", "Terjadi kesalahan jaringan.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWishlistIds([]);
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9]">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#1B7A43] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Beranda
            </Link>
            <div className="h-5 w-px bg-slate-200" />
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#1B7A43]" />
              <span className="font-extrabold text-slate-900">
                HorizonEscape Traveler
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {userProfile.role === "ADMIN" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-bold text-[#1B7A43]"
              >
                <Shield className="w-3.5 h-3.5" />
                Portal Admin
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-red-50 hover:bg-red-100 text-[#D3453B] px-3.5 py-1.5 text-xs font-bold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 no-print">
        {/* Welcome Banner */}
        <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200/60 shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#1B7A43]/10 text-[#1B7A43] flex items-center justify-center font-extrabold text-2xl overflow-hidden shrink-0">
              {userProfile.avatar_url ? (
                <img
                  src={userProfile.avatar_url}
                  alt={userProfile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                userProfile.name.charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#1B7A43]">
                Dashboard Pelanggan
              </span>
              <h1 className="text-2xl font-extrabold text-slate-900 mt-0.5">
                Halo, {userProfile.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                {userProfile.email} · {userProfile.phone || "Belum ada no. WA"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-3 w-full sm:w-auto">
            <div className="rounded-2xl bg-[#EFF6FF] px-2.5 sm:px-4 py-3 text-center sm:min-w-[96px]">
              <div className="text-lg sm:text-xl font-extrabold text-slate-900">
                {bookings.length}
              </div>
              <div className="text-[10px] sm:text-[11px] font-semibold text-slate-500">
                Total Trip
              </div>
            </div>
            <div className="rounded-2xl bg-emerald-50 px-2.5 sm:px-4 py-3 text-center sm:min-w-[96px]">
              <div className="text-lg sm:text-xl font-extrabold text-[#1B7A43]">
                {bookings.filter((b) => b.status === "CONFIRMED").length}
              </div>
              <div className="text-[10px] sm:text-[11px] font-semibold text-slate-500">
                Confirmed
              </div>
            </div>
            <div className="rounded-2xl bg-rose-50 px-2.5 sm:px-4 py-3 text-center sm:min-w-[96px]">
              <div className="text-lg sm:text-xl font-extrabold text-[#D3453B]">
                {wishlists.length}
              </div>
              <div className="text-[10px] sm:text-[11px] font-semibold text-slate-500">
                Wishlist
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 mb-6 pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setTab("bookings")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all ${
              tab === "bookings"
                ? "bg-[#1B7A43] text-white shadow-md"
                : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200/70"
            }`}
          >
            <Ticket className="w-4 h-4" />
            Pesanan Saya ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("wishlist")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all ${
              tab === "wishlist"
                ? "bg-[#D3453B] text-white shadow-md"
                : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200/70"
            }`}
          >
            <Heart className="w-4 h-4" />
            Wishlist ({wishlists.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("profile")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all ${
              tab === "profile"
                ? "bg-slate-900 text-white shadow-md"
                : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200/70"
            }`}
          >
            <UserIcon className="w-4 h-4" />
            Edit Profil
          </button>
        </div>

        {/* Tab 1: My Bookings */}
        {tab === "bookings" && (
          <div className="space-y-4">
            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 pb-1 sm:pb-0">
              {[
                { key: "ALL", label: "Semua" },
                { key: "PENDING", label: "Pending" },
                { key: "PAID", label: "Menunggu Verifikasi" },
                { key: "CONFIRMED", label: "Confirmed / Lunas" },
                { key: "CANCELLED", label: "Cancelled" },
              ].map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setStatusFilter(st.key)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    statusFilter === st.key
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {filteredBookings.length === 0 ? (
              <div className="rounded-3xl bg-white p-12 text-center border border-slate-200/60">
                <Ticket className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">
                  Belum ada pemesanan pada status ini
                </h3>
                <p className="text-sm text-slate-500 mt-1 mb-5">
                  Jelajahi destinasi impian Nusantara dan buat reservasi paket
                  pertama Anda.
                </p>
                <Link
                  href="/#explore"
                  className="inline-flex items-center gap-2 rounded-full bg-[#D3453B] text-white px-6 py-2.5 text-sm font-semibold"
                >
                  Explore Destinasi
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredBookings.map((booking) => {
                  const meta = getBookingStatusMeta(booking.status);
                  return (
                    <div
                      key={booking.id}
                      className="rounded-3xl bg-white border border-slate-200/70 p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                    >
                      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                        {booking.destination?.image_url && (
                          <img
                            src={booking.destination.image_url}
                            alt={booking.destination.title}
                            className="w-full sm:w-28 h-24 rounded-2xl object-cover shrink-0"
                          />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-xs font-bold text-slate-500">
                              {booking.booking_code}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold ${meta.badgeClass}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}
                              />
                              {meta.label}
                            </span>
                          </div>

                          <h3 className="text-lg font-extrabold text-slate-900 mt-1">
                            {booking.destination?.title}
                          </h3>

                          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-1.5">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#1B7A43]" />
                              {booking.destination?.province}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              Berangkat: {formatDateShort(booking.travel_date)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Users className="w-3.5 h-3.5 text-slate-400" />
                              {booking.pax_count} Pax
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100">
                        <div className="lg:text-right">
                          <div className="text-xs text-slate-400">
                            Total Tagihan ({booking.payment_method})
                          </div>
                          <div className="text-lg font-extrabold text-slate-900">
                            {formatRupiah(booking.total_price)}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {booking.status === "PENDING" && (
                            <>
                              <label className="inline-flex items-center gap-1.5 rounded-full bg-[#1B7A43] hover:bg-[#145E33] text-white px-4 py-2 text-xs font-bold cursor-pointer shadow-sm transition-colors">
                                {uploadingId === booking.id ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    Mengunggah...
                                  </>
                                ) : (
                                  <>
                                    <Upload className="w-3.5 h-3.5" />
                                    Upload Bukti Bayar
                                  </>
                                )}
                                <input
                                  type="file"
                                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                                  disabled={uploadingId === booking.id}
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) handleUploadProof(booking.id, f);
                                  }}
                                  className="hidden"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => handleCancelBooking(booking.id)}
                                className="rounded-full bg-slate-100 hover:bg-red-50 hover:text-[#D3453B] text-slate-600 px-3.5 py-2 text-xs font-semibold transition-colors"
                              >
                                Batalkan
                              </button>
                            </>
                          )}

                          {booking.status === "PAID" &&
                            booking.payment_proof_url && (
                              <a
                                href={booking.payment_proof_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 px-4 py-2 text-xs font-semibold"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                Lihat Bukti Terunggah
                              </a>
                            )}

                          {booking.status === "CONFIRMED" && (
                            <button
                              type="button"
                              onClick={() => setTicketBooking(booking)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#1B7A43] hover:bg-[#145E33] text-white px-5 py-2 text-xs font-bold shadow-md transition-colors"
                            >
                              <Ticket className="w-3.5 h-3.5" />
                              Lihat &amp; Cetak E-Ticket
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Wishlist */}
        {tab === "wishlist" && (
          <div>
            {wishlists.length === 0 ? (
              <div className="rounded-3xl bg-white p-12 text-center border border-slate-200/60">
                <Heart className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">
                  Wishlist Anda masih kosong
                </h3>
                <p className="text-sm text-slate-500 mt-1 mb-5">
                  Klik ikon hati pada kartu destinasi di beranda untuk menyimpan
                  destinasi impian.
                </p>
                <Link
                  href="/#explore"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1B7A43] text-white px-6 py-2.5 text-sm font-semibold"
                >
                  Cari Destinasi
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {wishlists.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-3xl bg-white border border-slate-200/70 overflow-hidden shadow-sm flex flex-col"
                  >
                    <div className="relative h-48">
                      <img
                        src={item.destination.image_url}
                        alt={item.destination.title}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveWishlist(item.destination_id)
                        }
                        aria-label="Hapus dari Wishlist"
                        className="absolute top-3 right-3 rounded-full bg-white/90 hover:bg-white text-[#D3453B] p-2 shadow"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B7A43]">
                          {item.destination.province}
                        </span>
                        <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                          {item.destination.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {item.destination.duration} ·{" "}
                          <strong className="text-slate-800">
                            {formatRupiah(item.destination.price_per_pax)}
                          </strong>
                          /pax
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          openDestinationModal(item.destination, "book")
                        }
                        className="mt-4 w-full rounded-full bg-[#D3453B] hover:bg-[#B7382F] text-white py-2.5 text-xs font-bold transition-colors"
                      >
                        Pesan Paket Ini
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Edit Profile */}
        {tab === "profile" && (
          <div className="max-w-xl rounded-3xl bg-white p-6 sm:p-8 border border-slate-200/70 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900 mb-1">
              Informasi Profil Traveler
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Data ini akan dicantumkan pada E-Ticket dan dihubungi oleh tim
              konfirmasi trip.
            </p>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] flex items-center justify-center overflow-hidden border border-slate-200">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Avatar preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserIcon className="w-7 h-7 text-slate-400" />
                  )}
                </div>
                <label className="inline-flex items-center gap-2 rounded-full bg-[#F1F5F9] hover:bg-slate-200 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Ganti Foto Profil
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm focus:border-[#1B7A43] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Email (Tidak dapat diubah)
                </label>
                <input
                  type="email"
                  disabled
                  value={userProfile.email}
                  className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm text-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  No. WhatsApp
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="081234567890"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm focus:border-[#1B7A43] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-full bg-[#1B7A43] hover:bg-[#145E33] text-white px-7 py-3 text-sm font-bold shadow-md transition-all flex items-center gap-2 disabled:opacity-60"
              >
                {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
                Simpan Perubahan Profil
              </button>
            </form>
          </div>
        )}
      </main>

      <ETicketModal
        booking={ticketBooking}
        onClose={() => setTicketBooking(null)}
      />
      <DestinationModal />
    </div>
  );
}
