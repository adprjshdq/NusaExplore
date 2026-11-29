"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Heart,
  Loader2,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  Upload,
  Users,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { formatRupiah, getBookingStatusMeta } from "@/lib/format";
import type { BookingDTO, DestinationDTO } from "@/types";

export function DestinationModal() {
  const { selectedDestination, closeDestinationModal } = useAppStore();

  return (
    <AnimatePresence>
      {selectedDestination && (
        <DestinationModalContent
          key={selectedDestination.id}
          destination={selectedDestination}
          onClose={closeDestinationModal}
        />
      )}
    </AnimatePresence>
  );
}

function DestinationModalContent({
  destination,
  onClose,
}: {
  destination: DestinationDTO;
  onClose: () => void;
}) {
  const {
    user,
    modalTab,
    wishlistIds,
    setModalTab,
    openAuthModal,
    toggleWishlist,
    addToast,
  } = useAppStore();

  const [activeImage, setActiveImage] = useState<string>(destination.image_url);
  const [travelDate, setTravelDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split("T")[0];
  });
  const [paxCount, setPaxCount] = useState<number>(2);
  const [paymentMethod, setPaymentMethod] = useState<string>(
    "BCA Virtual Account"
  );
  const [notes, setNotes] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [createdBooking, setCreatedBooking] = useState<BookingDTO | null>(null);
  const [uploadingProof, setUploadingProof] = useState(false);

  const isSaved = wishlistIds.includes(destination.id);
  const allPhotos = Array.from(
    new Set([destination.image_url, ...destination.gallery_urls])
  ).filter(Boolean);

  const estimatedTotal = destination.price_per_pax * paxCount;

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal("login", true);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination_id: destination.id,
          travel_date: travelDate,
          pax_count: paxCount,
          payment_method: paymentMethod,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast("error", data.error || "Gagal membuat pemesanan.");
        setSubmitting(false);
        return;
      }
      setCreatedBooking(data.booking);
      addToast(
        "success",
        `Booking ${data.booking.booking_code} berhasil dibuat! Silakan unggah bukti pembayaran.`
      );
    } catch {
      addToast("error", "Terjadi kesalahan jaringan saat memesan.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentProofUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !createdBooking) return;

    setUploadingProof(true);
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
        addToast("error", uploadData.error || "Gagal mengunggah file.");
        setUploadingProof(false);
        return;
      }

      const patchRes = await fetch(`/api/bookings/${createdBooking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_proof_url: uploadData.url,
          payment_method: paymentMethod,
        }),
      });
      const patchData = await patchRes.json();
      if (!patchRes.ok) {
        addToast("error", patchData.error || "Gagal memperbarui pembayaran.");
        setUploadingProof(false);
        return;
      }

      setCreatedBooking(patchData.booking);
      addToast(
        "success",
        "Bukti pembayaran diterima! Status berubah menjadi Menunggu Verifikasi."
      );
    } catch {
      addToast("error", "Gagal mengunggah bukti pembayaran.");
    } finally {
      setUploadingProof(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-sm p-0 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl overflow-hidden sm:my-auto max-h-[94vh] sm:max-h-[92vh] flex flex-col lg:flex-row"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail destinasi"
          className="absolute right-4 top-4 z-20 rounded-full bg-white/90 hover:bg-white p-2 text-slate-700 shadow-md transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Visual Column */}
        <div className="lg:w-[44%] bg-slate-900 relative flex flex-col shrink-0">
          <div className="relative h-64 sm:h-72 lg:h-full lg:min-h-[420px] overflow-hidden">
            <img
              src={activeImage || destination.image_url}
              alt={destination.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />

            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1B7A43] px-3.5 py-1 text-xs font-semibold text-white shadow">
                <MapPin className="w-3.5 h-3.5" />
                {destination.province}
              </span>
            </div>

            <button
              type="button"
              onClick={() => toggleWishlist(destination.id)}
              aria-label="Simpan ke Wishlist"
              className={`absolute top-4 right-14 lg:right-4 rounded-full p-2.5 shadow-md transition-all ${
                isSaved
                  ? "bg-[#D3453B] text-white"
                  : "bg-white/90 text-slate-700 hover:bg-white"
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
            </button>

            <div className="absolute bottom-4 left-5 right-5 text-white">
              <span className="text-[11px] uppercase tracking-[0.2em] text-emerald-300 font-bold">
                {destination.category}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5 leading-tight">
                {destination.title}
              </h2>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-300" />
                  {destination.duration}
                </span>
                <span className="font-bold text-white text-sm">
                  {formatRupiah(destination.price_per_pax)} / pax
                </span>
              </div>
            </div>
          </div>

          {allPhotos.length > 1 && (
            <div className="flex gap-2 p-3 bg-slate-950/90 overflow-x-auto">
              {allPhotos.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    activeImage === imgUrl
                      ? "border-[#1B7A43] scale-105"
                      : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${destination.title} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Content & Booking Column */}
        <div className="lg:w-[56%] flex flex-col overflow-y-auto p-6 sm:p-8 bg-white">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-5 pr-8">
            <button
              type="button"
              onClick={() => setModalTab("overview")}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-all ${
                modalTab === "overview"
                  ? "bg-[#1B7A43] text-white shadow-sm"
                  : "bg-[#F1F5F9] text-slate-600 hover:text-slate-900"
              }`}
            >
              Overview &amp; Itinerary
            </button>
            <button
              type="button"
              onClick={() => setModalTab("book")}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-all ${
                modalTab === "book"
                  ? "bg-[#D3453B] text-white shadow-sm"
                  : "bg-[#F1F5F9] text-slate-600 hover:text-slate-900"
              }`}
            >
              Book Paket Trip
            </button>
          </div>

          {modalTab === "overview" ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#1B7A43] mb-2">
                  Tentang Destinasi
                </h3>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  {destination.description}
                </p>
              </div>

              {destination.facilities.length > 0 && (
                <div className="rounded-2xl bg-[#EFF6FF] p-5 border border-blue-100/80">
                  <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-slate-700 mb-3">
                    Fasilitas Termasuk
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {destination.facilities.map((fac, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 text-sm text-slate-700"
                      >
                        <span className="mt-0.5 w-4 h-4 rounded-full bg-[#1B7A43] text-white flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                        <span>{fac}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {destination.itinerary.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#1B7A43] mb-3">
                    Rencana Perjalanan (Itinerary)
                  </h4>
                  <div className="space-y-3 border-l-2 border-emerald-100 pl-4 ml-2">
                    {destination.itinerary.map((dayItem, idx) => (
                      <div key={idx} className="relative">
                        <span className="absolute -left-[25px] top-1 w-3.5 h-3.5 rounded-full bg-[#1B7A43] ring-4 ring-white" />
                        <div className="text-xs font-bold text-[#1B7A43] uppercase tracking-wider">
                          Hari {dayItem.day}
                        </div>
                        <div className="text-sm font-bold text-slate-900 mt-0.5">
                          {dayItem.title}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                          {dayItem.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
                <div>
                  <div className="text-xs text-slate-500">Mulai dari</div>
                  <div className="text-xl font-extrabold text-slate-900">
                    {formatRupiah(destination.price_per_pax)}
                    <span className="text-xs font-medium text-slate-500">
                      {" "}
                      / pax
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalTab("book")}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#D3453B] hover:bg-[#B7382F] text-white px-7 py-3 text-sm font-semibold shadow-lg shadow-[#D3453B]/20 transition-all"
                >
                  Pesan Paket Sekarang
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : createdBooking ? (
            <div className="space-y-5">
              <div className="rounded-2xl bg-[#EFF6FF] border border-blue-100 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Kode Pemesanan
                    </span>
                    <div className="text-xl font-extrabold text-slate-900 tracking-tight">
                      {createdBooking.booking_code}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                      getBookingStatusMeta(createdBooking.status).badgeClass
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        getBookingStatusMeta(createdBooking.status).dotClass
                      }`}
                    />
                    {getBookingStatusMeta(createdBooking.status).label}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm border-t border-blue-100 pt-3">
                  <div>
                    <span className="text-xs text-slate-500 block">
                      Jumlah Peserta
                    </span>
                    <span className="font-semibold text-slate-800">
                      {createdBooking.pax_count} Orang
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">
                      Total Tagihan
                    </span>
                    <span className="font-extrabold text-[#1B7A43]">
                      {formatRupiah(createdBooking.total_price)}
                    </span>
                  </div>
                </div>
              </div>

              {createdBooking.status === "PENDING" ? (
                <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#1B7A43] flex items-center justify-center shrink-0">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Instruksi Pembayaran ({createdBooking.payment_method})
                      </h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Transfer nominal tepat{" "}
                        <strong className="text-slate-900">
                          {formatRupiah(createdBooking.total_price)}
                        </strong>{" "}
                        ke Rekening Virtual{" "}
                        <span className="font-mono font-bold text-slate-900">
                          8801-0812-9000-1122
                        </span>{" "}
                        a.n. PT HorizonEscape Nusantara, lalu unggah bukti
                        transfer di bawah ini.
                      </p>
                    </div>
                  </div>

                  <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#1B7A43] bg-slate-50/70 hover:bg-emerald-50/30 p-6 cursor-pointer transition-all text-center">
                    {uploadingProof ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="w-6 h-6 text-[#1B7A43] animate-spin" />
                        <span className="text-sm font-semibold text-slate-700">
                          Mengunggah bukti pembayaran...
                        </span>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-7 h-7 text-[#1B7A43] mb-2" />
                        <span className="text-sm font-bold text-slate-800">
                          Unggah Bukti Pembayaran (JPG, PNG, PDF)
                        </span>
                        <span className="text-xs text-slate-500 mt-1">
                          Klik untuk memilih file dari perangkat Anda (maks. 10 MB)
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      onChange={handlePaymentProofUpload}
                      disabled={uploadingProof}
                      className="hidden"
                    />
                  </label>
                </div>
              ) : (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#1B7A43] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Bukti Pembayaran Berhasil Diunggah!
                    </h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Tim Admin HorizonEscape akan segera memverifikasi pesanan
                      Anda. Setelah dikonfirmasi, E-Ticket siap dicetak dari
                      Dashboard Pelanggan.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full bg-[#F1F5F9] hover:bg-slate-200 text-slate-700 px-5 py-2.5 text-sm font-semibold transition-colors"
                >
                  Lanjut Eksplorasi
                </button>
                <Link
                  href="/dashboard"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1B7A43] hover:bg-[#145E33] text-white px-6 py-2.5 text-sm font-semibold shadow-md transition-all"
                >
                  Lihat di Dashboard Saya
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Tanggal Keberangkatan
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split("T")[0]}
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-[#1B7A43] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Jumlah Peserta (Pax)
                  </label>
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() => setPaxCount((p) => Math.max(1, p - 1))}
                      aria-label="Kurangi peserta"
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      <Users className="w-4 h-4 text-[#1B7A43]" />
                      {paxCount} Pax
                    </div>
                    <button
                      type="button"
                      onClick={() => setPaxCount((p) => Math.min(50, p + 1))}
                      aria-label="Tambah peserta"
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Metode Pembayaran
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    "BCA Virtual Account",
                    "Mandiri Virtual Account",
                    "QRIS HorizonEscape",
                  ].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold text-left transition-all ${
                        paymentMethod === method
                          ? "border-[#1B7A43] bg-emerald-50 text-[#1B7A43]"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{method}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Catatan Khusus (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferensi makanan halal/vegetarian, permintaan kamar, atau info penerbangan..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#1B7A43] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="rounded-2xl bg-[#F1F5F9] p-4 space-y-2 border border-slate-200/70">
                <div className="flex justify-between text-xs text-slate-600">
                  <span>
                    {formatRupiah(destination.price_per_pax)} × {paxCount} pax
                  </span>
                  <span className="font-semibold text-slate-800">
                    {formatRupiah(estimatedTotal)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Biaya Layanan &amp; Asuransi Wisata</span>
                  <span className="font-semibold text-[#1B7A43]">Gratis</span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-900">
                    Total Pembayaran
                  </span>
                  <span className="text-xl font-extrabold text-[#1B7A43]">
                    {formatRupiah(estimatedTotal)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-[#1B7A43] shrink-0" />
                <span>
                  {user
                    ? `Memesan sebagai ${user.name} (${user.email})`
                    : "Anda akan diminta login/daftar sebelum konfirmasi pesanan."}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#D3453B] hover:bg-[#B7382F] text-white font-semibold py-3.5 text-sm shadow-lg shadow-[#D3453B]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Membuat Pesanan...
                  </>
                ) : user ? (
                  "Buat Pesanan & Lanjut Bayar"
                ) : (
                  "Login untuk Lanjut Booking"
                )}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
