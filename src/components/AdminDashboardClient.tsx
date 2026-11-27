"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  Check,
  Compass,
  Eye,
  FileImage,
  LayoutTemplate,
  Loader2,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  Search,
  Shield,
  Ticket,
  Trash2,
  Upload,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type {
  BookingDTO,
  DestinationDTO,
  SiteSettingDTO,
  UserDTO,
} from "@/types";
import {
  formatDateShort,
  formatRupiah,
  getBookingStatusMeta,
} from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import { DestinationFormModal } from "@/components/admin/DestinationFormModal";
import { ETicketModal } from "@/components/ETicketModal";

interface AdminUserRow extends UserDTO {
  booking_count: number;
  wishlist_count: number;
}

interface AdminStats {
  total_revenue: number;
  total_bookings: number;
  pending_verification: number;
  pending_payment: number;
  confirmed_bookings: number;
  active_destinations: number;
  registered_customers: number;
}

interface AdminDashboardClientProps {
  currentUser: UserDTO;
  initialStats: AdminStats;
  initialDestinations: DestinationDTO[];
  initialBookings: BookingDTO[];
  initialSettings: SiteSettingDTO;
  initialUsers: AdminUserRow[];
}

export function AdminDashboardClient({
  currentUser,
  initialStats,
  initialDestinations,
  initialBookings,
  initialSettings,
  initialUsers,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const { setUser, setWishlistIds, addToast } = useAppStore();

  const [tab, setTab] = useState<
    "overview" | "destinations" | "bookings" | "cms" | "users"
  >("overview");

  const [destinations, setDestinations] =
    useState<DestinationDTO[]>(initialDestinations);
  const [bookings, setBookings] = useState<BookingDTO[]>(initialBookings);
  const [settings, setSettings] = useState<SiteSettingDTO>(initialSettings);
  const [users] = useState<AdminUserRow[]>(initialUsers);

  // Destination modal state
  const [destFormOpen, setDestFormOpen] = useState(false);
  const [editingDest, setEditingDest] = useState<DestinationDTO | null>(null);
  const [destSearch, setDestSearch] = useState("");

  // Bookings filter & proof preview state
  const [bookingFilter, setBookingFilter] = useState<string>("ALL");
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [ticketBooking, setTicketBooking] = useState<BookingDTO | null>(null);
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(
    null
  );

  // CMS saving state
  const [savingCms, setSavingCms] = useState(false);
  const [uploadingCmsField, setUploadingCmsField] = useState<string | null>(
    null
  );

  // Compute live stats dynamically from current state so UI updates immediately after actions!
  const liveStats: AdminStats = {
    total_revenue: bookings
      .filter((b) => b.status === "CONFIRMED")
      .reduce((acc, b) => acc + b.total_price, 0),
    total_bookings: bookings.length,
    pending_verification: bookings.filter((b) => b.status === "PAID").length,
    pending_payment: bookings.filter((b) => b.status === "PENDING").length,
    confirmed_bookings: bookings.filter((b) => b.status === "CONFIRMED").length,
    active_destinations: destinations.length,
    registered_customers: initialStats.registered_customers,
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWishlistIds([]);
    router.push("/");
    router.refresh();
  };

  const handleDestinationSaved = (saved: DestinationDTO, isEdit: boolean) => {
    if (isEdit) {
      setDestinations((prev) =>
        prev.map((d) => (d.id === saved.id ? saved : d))
      );
    } else {
      setDestinations((prev) => [...prev, saved]);
    }
  };

  const handleDeleteDestination = async (dest: DestinationDTO) => {
    if (
      !window.confirm(
        `Hapus destinasi "${dest.title}"? Data pemesanan terkait juga akan dihapus.`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/destinations/${dest.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        addToast("error", "Gagal menghapus destinasi.");
        return;
      }
      setDestinations((prev) => prev.filter((d) => d.id !== dest.id));
      addToast("info", `Destinasi "${dest.title}" telah dihapus.`);
    } catch {
      addToast("error", "Kesalahan jaringan.");
    }
  };

  const handleUpdateBookingStatus = async (
    bookingId: string,
    nextStatus: "CONFIRMED" | "CANCELLED"
  ) => {
    setUpdatingBookingId(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast("error", data.error || "Gagal memperbarui status pesanan.");
        setUpdatingBookingId(null);
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? data.booking : b))
      );
      addToast(
        nextStatus === "CONFIRMED" ? "success" : "info",
        nextStatus === "CONFIRMED"
          ? `Pesanan ${data.booking.booking_code} dikonfirmasi LUNAS!`
          : `Pesanan ${data.booking.booking_code} ditolak / dibatalkan.`
      );
    } catch {
      addToast("error", "Kesalahan jaringan.");
    } finally {
      setUpdatingBookingId(null);
    }
  };

  const handleCmsUpload = async (
    fieldKey: string,
    file: File,
    onUrl: (url: string) => void
  ) => {
    setUploadingCmsField(fieldKey);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "cms");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        addToast("error", data.error || "Gagal upload media.");
      } else {
        onUrl(data.url);
        addToast("success", "Media berhasil diunggah.");
      }
    } catch {
      addToast("error", "Kesalahan jaringan.");
    } finally {
      setUploadingCmsField(null);
    }
  };

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCms(true);
    try {
      const res = await fetch("/api/site-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast("error", data.error || "Gagal menyimpan CMS.");
        setSavingCms(false);
        return;
      }
      setSettings(data.settings);
      addToast("success", "Konten halaman utama berhasil diperbarui!");
    } catch {
      addToast("error", "Kesalahan jaringan.");
    } finally {
      setSavingCms(false);
    }
  };

  const filteredDestinations = destinations.filter((d) => {
    const q = destSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      d.title.toLowerCase().includes(q) ||
      d.province.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q)
    );
  });

  const filteredBookings =
    bookingFilter === "ALL"
      ? bookings
      : bookings.filter((b) => b.status === bookingFilter);

  return (
    <div className="min-h-screen bg-[#F1F5F9]">
      {/* Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#1B7A43] transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Lihat Landing Page</span>
              <span className="sm:hidden">Beranda</span>
            </Link>
            <div className="h-5 w-px bg-slate-200 shrink-0" />
            <div className="flex items-center gap-2 min-w-0">
              <Shield className="w-5 h-5 text-[#1B7A43] shrink-0" />
              <span className="font-extrabold text-slate-900 truncate text-sm sm:text-base">
                Admin Studio
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs font-semibold text-slate-500">
              {currentUser.name} ({currentUser.email})
            </span>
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
        {/* Navigation Pills */}
        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 mb-7 pb-1 sm:pb-0">
          {[
            { id: "overview", label: "Ringkasan & Statistik", icon: BarChart3 },
            {
              id: "destinations",
              label: `Destinasi (${destinations.length})`,
              icon: Compass,
            },
            {
              id: "bookings",
              label: `Pemesanan (${bookings.length})`,
              icon: Ticket,
              badge: liveStats.pending_verification,
            },
            { id: "cms", label: "CMS Halaman Utama", icon: LayoutTemplate },
            {
              id: "users",
              label: `Pengguna (${users.length})`,
              icon: Users,
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setTab(
                    item.id as
                      | "overview"
                      | "destinations"
                      | "bookings"
                      | "cms"
                      | "users"
                  )
                }
                className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all ${
                  active
                    ? "bg-[#1B7A43] text-white shadow-md"
                    : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200/70"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
                {item.badge && item.badge > 0 ? (
                  <span className="rounded-full bg-[#D3453B] text-white px-2 py-0.5 text-[10px] font-extrabold">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW ANALYTICS */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="rounded-3xl bg-white p-6 border border-slate-200/70 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Total Pendapatan (Confirmed)
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#1B7A43] flex items-center justify-center">
                    <Wallet className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-3">
                  {formatRupiah(liveStats.total_revenue)}
                </div>
                <div className="text-xs text-[#1B7A43] font-semibold mt-1">
                  {liveStats.confirmed_bookings} pesanan lunas terverifikasi
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 border border-slate-200/70 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Pesanan Masuk
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Ticket className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-3">
                  {liveStats.total_bookings}
                </div>
                <div className="text-xs text-amber-700 font-semibold mt-1">
                  {liveStats.pending_verification} menunggu verifikasi ·{" "}
                  {liveStats.pending_payment} pending
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 border border-slate-200/70 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Destinasi Aktif
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-sky-600 flex items-center justify-center">
                    <Compass className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-3">
                  {liveStats.active_destinations}
                </div>
                <div className="text-xs text-slate-500 font-medium mt-1">
                  Tersedia di Explore &amp; Maps
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 border border-slate-200/70 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Pelanggan Terdaftar
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#D3453B] flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-3">
                  {liveStats.registered_customers}
                </div>
                <div className="text-xs text-slate-500 font-medium mt-1">
                  Akun traveler aktif
                </div>
              </div>
            </div>

            {/* Pending Verification Quick Queue */}
            <div className="rounded-3xl bg-white p-6 border border-slate-200/70 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Antrean Verifikasi Pembayaran
                  </h2>
                  <p className="text-xs text-slate-500">
                    Pesanan berstatus PAID yang siap diverifikasi menjadi
                    CONFIRMED.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("bookings")}
                  className="text-xs font-bold text-[#1B7A43] hover:underline"
                >
                  Lihat Semua Pemesanan →
                </button>
              </div>

              {bookings.filter((b) => b.status === "PAID").length === 0 ? (
                <div className="rounded-2xl bg-[#F1F5F9] p-8 text-center text-sm text-slate-500">
                  Tidak ada pembayaran yang menunggu verifikasi saat ini.
                </div>
              ) : (
                <div className="space-y-3">
                  {bookings
                    .filter((b) => b.status === "PAID")
                    .map((b) => (
                      <div
                        key={b.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#EFF6FF] border border-blue-100 p-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-700">
                              {b.booking_code}
                            </span>
                            <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                              Menunggu Verifikasi
                            </span>
                          </div>
                          <div className="font-bold text-slate-900 mt-1">
                            {b.destination?.title} — {b.user?.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {b.pax_count} pax · {formatRupiah(b.total_price)} ·{" "}
                            {b.payment_method}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {b.payment_proof_url && (
                            <button
                              type="button"
                              onClick={() =>
                                setProofPreviewUrl(b.payment_proof_url)
                              }
                              className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Cek Bukti
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={updatingBookingId === b.id}
                            onClick={() =>
                              handleUpdateBookingStatus(b.id, "CONFIRMED")
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-[#1B7A43] hover:bg-[#145E33] text-white px-4 py-2 text-xs font-bold shadow-sm disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Confirm
                          </button>
                          <button
                            type="button"
                            disabled={updatingBookingId === b.id}
                            onClick={() =>
                              handleUpdateBookingStatus(b.id, "CANCELLED")
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-red-50 hover:bg-red-100 text-[#D3453B] px-3.5 py-2 text-xs font-bold disabled:opacity-50"
                          >
                            <X className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: DESTINATIONS CRUD */}
        {tab === "destinations" && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={destSearch}
                  onChange={(e) => setDestSearch(e.target.value)}
                  placeholder="Cari destinasi..."
                  className="w-full rounded-full bg-white border border-slate-200 pl-10 pr-4 py-2 text-sm focus:border-[#1B7A43] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingDest(null);
                  setDestFormOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D3453B] hover:bg-[#B7382F] text-white px-5 py-2.5 text-sm font-bold shadow-md"
              >
                <Plus className="w-4 h-4" />
                Tambah Destinasi Baru
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDestinations.map((dest) => (
                <div
                  key={dest.id}
                  className="rounded-3xl bg-white border border-slate-200/70 overflow-hidden shadow-sm flex flex-col"
                >
                  <div className="relative h-44 bg-slate-100">
                    <img
                      src={dest.image_url}
                      alt={dest.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-[#1B7A43] text-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                      {dest.province}
                    </span>
                    {dest.is_featured && (
                      <span className="absolute top-3 right-3 rounded-full bg-amber-400 text-slate-900 px-2.5 py-0.5 text-[10px] font-extrabold">
                        FEATURED
                      </span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-400">
                        {dest.category} · {dest.duration}
                      </div>
                      <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                        {dest.title}
                      </h3>
                      <div className="text-sm font-extrabold text-[#1B7A43] mt-1">
                        {formatRupiah(dest.price_per_pax)} / pax
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-2">
                        <MapPin className="w-3 h-3" />
                        {dest.latitude.toFixed(4)}, {dest.longitude.toFixed(4)}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDest(dest);
                          setDestFormOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] hover:bg-blue-100 text-slate-800 px-4 py-1.5 text-xs font-bold"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDestination(dest)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-red-50 hover:bg-red-100 text-[#D3453B] px-3.5 py-1.5 text-xs font-bold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ORDER MANAGEMENT */}
        {tab === "bookings" && (
          <div className="space-y-4">
            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1 sm:pb-0">
              {[
                { key: "ALL", label: "Semua" },
                { key: "PAID", label: "Menunggu Verifikasi (PAID)" },
                { key: "PENDING", label: "Pending" },
                { key: "CONFIRMED", label: "Confirmed / Lunas" },
                { key: "CANCELLED", label: "Cancelled" },
              ].map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setBookingFilter(st.key)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                    bookingFilter === st.key
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-3">
              {filteredBookings.map((b) => {
                const meta = getBookingStatusMeta(b.status);
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-sm space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-700">
                        {b.booking_code}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}
                        />
                        {meta.label}
                      </span>
                    </div>
                    <div>
                      <div className="font-extrabold text-slate-900">
                        {b.destination?.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {b.user?.name} ({b.user?.email})
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {formatDateShort(b.travel_date)} · {b.pax_count} pax ·{" "}
                        <strong className="text-slate-900">
                          {formatRupiah(b.total_price)}
                        </strong>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      {b.payment_proof_url && (
                        <button
                          type="button"
                          onClick={() =>
                            setProofPreviewUrl(b.payment_proof_url)
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-slate-700"
                        >
                          <FileImage className="w-3.5 h-3.5 text-[#1B7A43]" />
                          Bukti
                        </button>
                      )}
                      {b.status !== "CONFIRMED" && (
                        <button
                          type="button"
                          disabled={updatingBookingId === b.id}
                          onClick={() =>
                            handleUpdateBookingStatus(b.id, "CONFIRMED")
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-[#1B7A43] text-white px-3.5 py-1.5 text-xs font-bold disabled:opacity-50"
                        >
                          <Check className="w-3 h-3" />
                          Confirm
                        </button>
                      )}
                      {b.status !== "CANCELLED" && (
                        <button
                          type="button"
                          disabled={updatingBookingId === b.id}
                          onClick={() =>
                            handleUpdateBookingStatus(b.id, "CANCELLED")
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-red-50 text-[#D3453B] px-3 py-1.5 text-xs font-bold disabled:opacity-50"
                        >
                          <X className="w-3 h-3" />
                          Reject
                        </button>
                      )}
                      {b.status === "CONFIRMED" && (
                        <button
                          type="button"
                          onClick={() => setTicketBooking(b)}
                          className="inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-700 px-3 py-1.5 text-xs font-bold"
                        >
                          <Ticket className="w-3 h-3" />
                          E-Ticket
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden md:block rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-4 px-5">Kode &amp; Tanggal</th>
                    <th className="py-4 px-5">Pelanggan</th>
                    <th className="py-4 px-5">Destinasi &amp; Keberangkatan</th>
                    <th className="py-4 px-5">Total</th>
                    <th className="py-4 px-5">Bukti Bayar</th>
                    <th className="py-4 px-5">Status</th>
                    <th className="py-4 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredBookings.map((b) => {
                    const meta = getBookingStatusMeta(b.status);
                    return (
                      <tr key={b.id} className="hover:bg-slate-50/70">
                        <td className="py-4 px-5">
                          <div className="font-mono font-bold text-slate-900 text-xs">
                            {b.booking_code}
                          </div>
                          <div className="text-xs text-slate-400">
                            {formatDateShort(b.created_at)}
                          </div>
                        </td>
                        <td className="py-4 px-5">
                          <div className="font-bold text-slate-900">
                            {b.user?.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {b.user?.email}
                          </div>
                        </td>
                        <td className="py-4 px-5">
                          <div className="font-bold text-slate-900">
                            {b.destination?.title}
                          </div>
                          <div className="text-xs text-slate-500">
                            {formatDateShort(b.travel_date)} · {b.pax_count} pax
                          </div>
                        </td>
                        <td className="py-4 px-5">
                          <div className="font-extrabold text-slate-900">
                            {formatRupiah(b.total_price)}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {b.payment_method}
                          </div>
                        </td>
                        <td className="py-4 px-5">
                          {b.payment_proof_url ? (
                            <button
                              type="button"
                              onClick={() =>
                                setProofPreviewUrl(b.payment_proof_url)
                              }
                              className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] hover:bg-blue-100 px-3 py-1 text-xs font-bold text-slate-700"
                            >
                              <FileImage className="w-3.5 h-3.5 text-[#1B7A43]" />
                              Lihat Bukti
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Belum diunggah
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap ${meta.badgeClass}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}
                            />
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {b.status !== "CONFIRMED" && (
                              <button
                                type="button"
                                disabled={updatingBookingId === b.id}
                                onClick={() =>
                                  handleUpdateBookingStatus(b.id, "CONFIRMED")
                                }
                                className="inline-flex items-center gap-1 rounded-full bg-[#1B7A43] hover:bg-[#145E33] text-white px-3 py-1.5 text-xs font-bold disabled:opacity-50"
                              >
                                <Check className="w-3 h-3" />
                                Confirm
                              </button>
                            )}
                            {b.status !== "CANCELLED" && (
                              <button
                                type="button"
                                disabled={updatingBookingId === b.id}
                                onClick={() =>
                                  handleUpdateBookingStatus(b.id, "CANCELLED")
                                }
                                className="inline-flex items-center gap-1 rounded-full bg-red-50 hover:bg-red-100 text-[#D3453B] px-3 py-1.5 text-xs font-bold disabled:opacity-50"
                              >
                                <X className="w-3 h-3" />
                                Reject
                              </button>
                            )}
                            {b.status === "CONFIRMED" && (
                              <button
                                type="button"
                                onClick={() => setTicketBooking(b)}
                                className="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 text-xs font-bold"
                              >
                                <Ticket className="w-3 h-3" />
                                E-Ticket
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: SIMPLE CMS FOR LANDING PAGE */}
        {tab === "cms" && (
          <form onSubmit={handleSaveCms} className="space-y-6">
            {/* Hero Settings */}
            <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200/70 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                1. Hero Banner Halaman Utama
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Badge Lokasi Hero
                  </label>
                  <input
                    type="text"
                    value={settings.hero_badge}
                    onChange={(e) =>
                      setSettings({ ...settings, hero_badge: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B7A43] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Slug Destinasi Hero
                  </label>
                  <select
                    value={settings.hero_destination_slug || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        hero_destination_slug: e.target.value || null,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:border-[#1B7A43] focus:outline-none"
                  >
                    {destinations.map((d) => (
                      <option key={d.id} value={d.slug}>
                        {d.title} ({d.province})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Judul Utama Hero
                </label>
                <input
                  type="text"
                  value={settings.hero_title}
                  onChange={(e) =>
                    setSettings({ ...settings, hero_title: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B7A43] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Sub-judul / Deskripsi Hero
                </label>
                <textarea
                  rows={2}
                  value={settings.hero_subtitle}
                  onChange={(e) =>
                    setSettings({ ...settings, hero_subtitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B7A43] focus:outline-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <img
                  src={settings.hero_image}
                  alt="Hero preview"
                  className="w-28 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                />
                <input
                  type="text"
                  value={settings.hero_image}
                  onChange={(e) =>
                    setSettings({ ...settings, hero_image: e.target.value })
                  }
                  className="flex-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
                <label className="inline-flex items-center gap-1.5 rounded-full bg-[#1B7A43] text-white px-4 py-2 text-xs font-bold cursor-pointer shrink-0">
                  {uploadingCmsField === "hero_image" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Upload Hero
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleCmsUpload("hero_image", f, (url) =>
                          setSettings((s) => ({ ...s, hero_image: url }))
                        );
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Featured Polaroid Section Settings */}
            <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200/70 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                2. Featured Destination &amp; Kolase Polaroid
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Destinasi Tertaut
                  </label>
                  <select
                    value={settings.featured_destination_id || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        featured_destination_id: e.target.value || null,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
                  >
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Sub-judul Kecil
                  </label>
                  <input
                    type="text"
                    value={settings.featured_subtitle}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        featured_subtitle: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Judul Lokasi Featured
                </label>
                <input
                  type="text"
                  value={settings.featured_title}
                  onChange={(e) =>
                    setSettings({ ...settings, featured_title: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Paragraf Deskripsi
                </label>
                <textarea
                  rows={3}
                  value={settings.featured_description}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      featured_description: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Kutipan Perjalanan
                </label>
                <input
                  type="text"
                  value={settings.featured_quote}
                  onChange={(e) =>
                    setSettings({ ...settings, featured_quote: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {[0, 1, 2].map((idx) => {
                  const p = settings.polaroid_images[idx] ?? {
                    url: "",
                    caption: "",
                  };
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl bg-[#F1F5F9] p-3.5 space-y-2"
                    >
                      <div className="text-xs font-bold text-slate-700">
                        Polaroid #{idx + 1}
                      </div>
                      {p.url && (
                        <img
                          src={p.url}
                          alt={`Polaroid ${idx + 1}`}
                          className="w-full h-24 rounded-xl object-cover"
                        />
                      )}
                      <input
                        type="text"
                        value={p.url}
                        placeholder="URL gambar"
                        onChange={(e) => {
                          const next = [...settings.polaroid_images];
                          next[idx] = { ...p, url: e.target.value };
                          setSettings({ ...settings, polaroid_images: next });
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={p.caption}
                        placeholder="Caption polaroid"
                        onChange={(e) => {
                          const next = [...settings.polaroid_images];
                          next[idx] = { ...p, caption: e.target.value };
                          setSettings({ ...settings, polaroid_images: next });
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <label className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700 cursor-pointer">
                        <Upload className="w-3 h-3" />
                        Upload Foto
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleCmsUpload(`polaroid_${idx}`, f, (url) => {
                                setSettings((prev) => {
                                  const next = [...prev.polaroid_images];
                                  next[idx] = {
                                    url,
                                    caption: next[idx]?.caption || "",
                                  };
                                  return { ...prev, polaroid_images: next };
                                });
                              });
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Video Teaser Settings */}
            <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200/70 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                3. Video Teaser Banner
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Video URL (YouTube / MP4)
                  </label>
                  <input
                    type="text"
                    value={settings.video_url}
                    onChange={(e) =>
                      setSettings({ ...settings, video_url: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Gambar Banner Video
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={settings.video_thumbnail}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          video_thumbnail: e.target.value,
                        })
                      }
                      className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                    <label className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 px-3.5 py-2 text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleCmsUpload("video_thumb", f, (url) =>
                              setSettings((s) => ({
                                ...s,
                                video_thumbnail: url,
                              }))
                            );
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Teks Kutipan Puitis Video
                </label>
                <input
                  type="text"
                  value={settings.video_quote}
                  onChange={(e) =>
                    setSettings({ ...settings, video_quote: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingCms}
                className="rounded-full bg-[#1B7A43] hover:bg-[#145E33] text-white px-8 py-3.5 text-sm font-bold shadow-lg flex items-center gap-2 disabled:opacity-60"
              >
                {savingCms && <Loader2 className="w-4 h-4 animate-spin" />}
                Simpan Pengaturan Halaman Utama
              </button>
            </div>
          </form>
        )}

        {/* TAB 5: USERS MANAGEMENT */}
        {tab === "users" && (
          <>
            <div className="md:hidden space-y-3">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="rounded-2xl bg-white border border-slate-200/70 p-4 shadow-sm flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">
                      {u.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {u.email}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {u.booking_count} booking · {u.wishlist_count} wishlist
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-0.5 text-xs font-bold ${
                      u.role === "ADMIN"
                        ? "bg-emerald-50 text-[#1B7A43]"
                        : "bg-[#EFF6FF] text-slate-700"
                    }`}
                  >
                    {u.role}
                  </span>
                </div>
              ))}
            </div>

            <div className="hidden md:block rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-4 px-5">Nama</th>
                  <th className="py-4 px-5">Email</th>
                  <th className="py-4 px-5">No. WhatsApp</th>
                  <th className="py-4 px-5">Peran</th>
                  <th className="py-4 px-5">Total Booking</th>
                  <th className="py-4 px-5">Wishlist</th>
                  <th className="py-4 px-5">Terdaftar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-5 font-bold text-slate-900">
                      {u.name}
                    </td>
                    <td className="py-4 px-5 text-slate-600">{u.email}</td>
                    <td className="py-4 px-5 text-slate-600">
                      {u.phone || "-"}
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                          u.role === "ADMIN"
                            ? "bg-emerald-50 text-[#1B7A43]"
                            : "bg-[#EFF6FF] text-slate-700"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-4 px-5 font-semibold text-slate-700">
                      {u.booking_count}
                    </td>
                    <td className="py-4 px-5 font-semibold text-slate-700">
                      {u.wishlist_count}
                    </td>
                    <td className="py-4 px-5 text-xs text-slate-500">
                      {formatDateShort(u.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </main>

      {/* Payment Proof Lightbox */}
      {proofPreviewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          onClick={() => setProofPreviewUrl(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full rounded-3xl bg-white overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
              <span className="text-sm font-bold text-slate-900">
                Pratinjau Bukti Pembayaran
              </span>
              <button
                type="button"
                onClick={() => setProofPreviewUrl(null)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-slate-50 flex justify-center">
              {proofPreviewUrl.toLowerCase().endsWith(".pdf") ? (
                <iframe
                  src={proofPreviewUrl}
                  className="w-full h-[65vh] rounded-xl"
                  title="Bukti pembayaran PDF"
                />
              ) : (
                <img
                  src={proofPreviewUrl}
                  alt="Bukti pembayaran"
                  className="max-h-[70vh] rounded-xl object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}

      <DestinationFormModal
        open={destFormOpen}
        editing={editingDest}
        onClose={() => setDestFormOpen(false)}
        onSaved={handleDestinationSaved}
      />

      <ETicketModal
        booking={ticketBooking}
        onClose={() => setTicketBooking(null)}
      />
    </div>
  );
}
