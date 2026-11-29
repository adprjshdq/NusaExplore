"use client";

import { CheckCircle2, Compass, Printer, QrCode, X } from "lucide-react";
import type { BookingDTO } from "@/types";
import { formatDateLong, formatDateShort, formatRupiah } from "@/lib/format";

interface ETicketModalProps {
  booking: BookingDTO | null;
  onClose: () => void;
}

export function ETicketModal({ booking, onClose }: ETicketModalProps) {
  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl overflow-hidden print-ticket"
      >
        {/* Top Action Bar (hidden when printing) */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-100 no-print">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            E-Ticket &amp; Official Invoice
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-full bg-[#1B7A43] hover:bg-[#145E33] text-white px-4 py-2 text-xs font-bold shadow-sm transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak / Simpan PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup E-Ticket"
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable E-Ticket Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-slate-200 pb-5">
            <div>
              <div className="flex items-center gap-2 text-[#1B7A43]">
                <Compass className="w-6 h-6" />
                <span className="text-xl font-extrabold tracking-tight text-slate-900">
                  HorizonEscape
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Official Archipelago Expedition Boarding Pass &amp; Invoice
              </p>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-[#1B7A43]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                CONFIRMED / LUNAS
              </div>
              <div className="mt-2 font-mono text-lg font-extrabold text-slate-900">
                {booking.booking_code}
              </div>
            </div>
          </div>

          {/* Destination Banner Info */}
          <div className="flex flex-col sm:flex-row gap-4 rounded-2xl bg-[#EFF6FF] p-4 border border-blue-100">
            {booking.destination?.image_url && (
              <img
                src={booking.destination.image_url}
                alt={booking.destination.title}
                className="w-full sm:w-32 h-24 rounded-xl object-cover shrink-0"
              />
            )}
            <div className="flex-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1B7A43]">
                {booking.destination?.province}
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                {booking.destination?.title}
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Durasi Paket: <strong>{booking.destination?.duration}</strong>
              </p>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-xs text-slate-400">Nama Traveler</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {booking.user?.name}
              </div>
              <div className="text-xs text-slate-500">
                {booking.user?.email}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Tanggal Keberangkatan</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {formatDateLong(booking.travel_date)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Jumlah Peserta</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {booking.pax_count} Orang (Pax)
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Tanggal Transaksi</div>
              <div className="font-semibold text-slate-700 mt-0.5">
                {formatDateShort(booking.created_at)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Metode Pembayaran</div>
              <div className="font-semibold text-slate-700 mt-0.5">
                {booking.payment_method}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Total Dibayarkan</div>
              <div className="font-extrabold text-[#1B7A43] text-base mt-0.5">
                {formatRupiah(booking.total_price)}
              </div>
            </div>
          </div>

          {booking.notes && (
            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 text-xs text-slate-600">
              <strong className="text-slate-800">Catatan:</strong>{" "}
              {booking.notes}
            </div>
          )}

          {/* Check-in QR Footer */}
          <div className="border-t border-dashed border-slate-200 pt-5 flex items-center justify-between gap-4">
            <div className="text-xs text-slate-500 max-w-md leading-relaxed">
              Tunjukkan E-Ticket ini kepada pemandu lokal atau kru pelabuhan
              HorizonEscape saat check-in keberangkatan. Hubungi concierge kami di{" "}
              <strong className="text-slate-700">+62 812-9000-1122</strong> jika
              membutuhkan bantuan penjemputan.
            </div>
            <div className="flex flex-col items-center p-2.5 rounded-xl border border-slate-200 bg-white shrink-0">
              <QrCode className="w-12 h-12 text-slate-900" />
              <span className="text-[9px] font-mono font-bold text-slate-500 mt-1">
                {booking.booking_code}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
