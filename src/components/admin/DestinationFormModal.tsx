"use client";

import { useState } from "react";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import type { DestinationDTO, ItineraryDay } from "@/types";
import { useAppStore } from "@/store/useAppStore";

interface DestinationFormModalProps {
  open: boolean;
  editing: DestinationDTO | null;
  onClose: () => void;
  onSaved: (dest: DestinationDTO, isEdit: boolean) => void;
}

const CATEGORIES = [
  "Islands & Marine",
  "Mountains & Highlands",
  "Culture & Heritage",
  "Beaches & Diving",
];

export function DestinationFormModal({
  open,
  editing,
  onClose,
  onSaved,
}: DestinationFormModalProps) {
  if (!open) return null;

  return (
    <DestinationFormBody
      key={editing?.id ?? "new"}
      editing={editing}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function DestinationFormBody({
  editing,
  onClose,
  onSaved,
}: {
  editing: DestinationDTO | null;
  onClose: () => void;
  onSaved: (dest: DestinationDTO, isEdit: boolean) => void;
}) {
  const { addToast } = useAppStore();

  const [title, setTitle] = useState(editing?.title ?? "");
  const [province, setProvince] = useState(editing?.province ?? "");
  const [category, setCategory] = useState(
    editing?.category ?? "Islands & Marine"
  );
  const [slug, setSlug] = useState(editing?.slug ?? "");
  const [duration, setDuration] = useState(
    editing?.duration ?? "3 Days 2 Nights"
  );
  const [pricePerPax, setPricePerPax] = useState(
    editing ? String(editing.price_per_pax) : "3200000"
  );
  const [latitude, setLatitude] = useState(
    editing ? String(editing.latitude) : "-8.5"
  );
  const [longitude, setLongitude] = useState(
    editing ? String(editing.longitude) : "119.8"
  );
  const [description, setDescription] = useState(editing?.description ?? "");
  const [imageUrl, setImageUrl] = useState(editing?.image_url ?? "");
  const [galleryUrls, setGalleryUrls] = useState<string[]>(
    editing?.gallery_urls ?? []
  );
  const [facilitiesText, setFacilitiesText] = useState(
    editing
      ? editing.facilities.join("\n")
      : "Penginapan / Resort\nTransportasi Lokal & Kapal\nPeralatan Snorkeling\nTour Guide Lokal"
  );
  const [itinerary, setItinerary] = useState<ItineraryDay[]>(
    editing && editing.itinerary.length > 0
      ? editing.itinerary
      : [
          {
            day: 1,
            title: "Kedatangan & Eksplorasi Pertama",
            description: "Penjemputan dan orientasi destinasi.",
          },
        ]
  );
  const [isFeatured, setIsFeatured] = useState(editing?.is_featured ?? true);

  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);

  const uploadFile = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "destinations");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      addToast("error", data.error || "Gagal upload gambar.");
      return null;
    }
    return data.url as string;
  };

  const handleMainImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMain(true);
    const url = await uploadFile(file);
    if (url) {
      setImageUrl(url);
      addToast("success", "Gambar utama berhasil diunggah.");
    }
    setUploadingMain(false);
  };

  const handleGalleryUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    const uploaded: string[] = [];
    for (const f of files) {
      const url = await uploadFile(f);
      if (url) uploaded.push(url);
    }
    if (uploaded.length > 0) {
      setGalleryUrls((prev) => [...prev, ...uploaded]);
      addToast("success", `${uploaded.length} foto galeri berhasil diunggah.`);
    }
    setUploadingGallery(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const facilities = facilitiesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const cleanItinerary = itinerary
        .filter((item) => item.title.trim() || item.description.trim())
        .map((item, idx) => ({
          day: idx + 1,
          title: item.title.trim() || `Hari ${idx + 1}`,
          description: item.description.trim(),
        }));

      const payload = {
        title,
        province,
        category,
        slug: slug.trim() || undefined,
        duration,
        price_per_pax: Number(pricePerPax),
        latitude: Number(latitude),
        longitude: Number(longitude),
        description,
        image_url: imageUrl,
        gallery_urls:
          galleryUrls.length > 0
            ? galleryUrls
            : imageUrl
            ? [imageUrl]
            : [],
        facilities,
        itinerary: cleanItinerary,
        is_featured: isFeatured,
      };

      const url = editing
        ? `/api/destinations/${editing.id}`
        : "/api/destinations";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast("error", data.error || "Gagal menyimpan destinasi.");
        setSaving(false);
        return;
      }

      onSaved(data.destination, Boolean(editing));
      onClose();
      addToast(
        "success",
        editing
          ? "Destinasi berhasil diperbarui."
          : "Destinasi baru berhasil ditambahkan!"
      );
    } catch {
      addToast("error", "Kesalahan jaringan saat menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-extrabold text-slate-900">
            {editing
              ? `Edit Destinasi: ${editing.title}`
              : "Tambah Destinasi Baru"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Nama Destinasi *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Misal: Kepulauan Derawan"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B7A43] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Provinsi / Badge Lokasi *
              </label>
              <input
                type="text"
                required
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                placeholder="Misal: Kalimantan Timur"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B7A43] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:border-[#1B7A43] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Durasi Paket *
              </label>
              <input
                type="text"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="3 Days 2 Nights"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B7A43] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Harga per Pax (IDR) *
              </label>
              <input
                type="number"
                required
                min={10000}
                step={10000}
                value={pricePerPax}
                onChange={(e) => setPricePerPax(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B7A43] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Slug URL (Opsional)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="otomatis-dari-nama"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B7A43] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Latitude (Maps) *
              </label>
              <input
                type="number"
                step="any"
                required
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B7A43] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Longitude (Maps) *
              </label>
              <input
                type="number"
                step="any"
                required
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B7A43] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Deskripsi Destinasi *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B7A43] focus:outline-none"
            />
          </div>

          <div className="rounded-2xl bg-[#F1F5F9] p-4 space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Gambar Utama *
            </label>
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="w-24 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              )}
              <input
                type="text"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/... atau upload file"
                className="flex-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-[#1B7A43] focus:outline-none"
              />
              <label className="inline-flex items-center gap-1.5 rounded-full bg-[#1B7A43] hover:bg-[#145E33] text-white px-4 py-2 text-xs font-bold cursor-pointer shrink-0">
                {uploadingMain ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                Upload Gambar
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handleMainImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl bg-[#EFF6FF] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Foto Galeri ({galleryUrls.length})
              </label>
              <label className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 text-xs font-bold cursor-pointer">
                {uploadingGallery ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                Tambah Foto Galeri
                <input
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handleGalleryUpload}
                  className="hidden"
                />
              </label>
            </div>
            {galleryUrls.length > 0 && (
              <div className="flex flex-wrap gap-2.5">
                {galleryUrls.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative w-20 h-16 rounded-xl overflow-hidden border border-slate-200 group"
                  >
                    <img
                      src={url}
                      alt={`Gallery ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryUrls((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      className="absolute top-1 right-1 rounded-full bg-black/70 text-white p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Fasilitas (Satu item per baris)
            </label>
            <textarea
              rows={3}
              value={facilitiesText}
              onChange={(e) => setFacilitiesText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B7A43] focus:outline-none"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Itinerary Perjalanan
              </label>
              <button
                type="button"
                onClick={() =>
                  setItinerary((prev) => [
                    ...prev,
                    { day: prev.length + 1, title: "", description: "" },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-[#1B7A43] px-3 py-1 text-xs font-bold hover:bg-emerald-100"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Hari
              </button>
            </div>
            {itinerary.map((dayItem, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#1B7A43]">
                    Hari {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setItinerary((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-slate-400 hover:text-[#D3453B]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={dayItem.title}
                  onChange={(e) =>
                    setItinerary((prev) =>
                      prev.map((d, i) =>
                        i === idx ? { ...d, title: e.target.value } : d
                      )
                    )
                  }
                  placeholder="Judul aktivitas hari ini..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:border-[#1B7A43] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={dayItem.description}
                  onChange={(e) =>
                    setItinerary((prev) =>
                      prev.map((d, i) =>
                        i === idx ? { ...d, description: e.target.value } : d
                      )
                    )
                  }
                  placeholder="Rincian rute & aktivitas..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-[#1B7A43] focus:outline-none"
                />
              </div>
            ))}
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="w-4 h-4 accent-[#1B7A43]"
            />
            <span className="text-sm font-semibold text-slate-700">
              Tandai sebagai Destinasi Unggulan (Featured)
            </span>
          </label>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#1B7A43] hover:bg-[#145E33] text-white px-7 py-2.5 text-sm font-bold shadow-md flex items-center gap-2 disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {editing ? "Simpan Perubahan" : "Simpan Destinasi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
