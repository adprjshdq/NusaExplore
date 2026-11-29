"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Compass,
  Heart,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Play,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  Youtube,
} from "lucide-react";
import type { DestinationDTO, SiteSettingDTO } from "@/types";
import { useAppStore } from "@/store/useAppStore";
import { formatRupiah } from "@/lib/format";
import { TopNav } from "@/components/TopNav";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { DestinationModal } from "@/components/modals/DestinationModal";
import { AuthModal } from "@/components/modals/AuthModal";
import { VideoTeaserModal } from "@/components/modals/VideoTeaserModal";

const InteractiveMap = dynamic(() => import("@/components/InteractiveMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[440px] rounded-3xl bg-slate-100 animate-pulse flex items-center justify-center text-sm text-slate-500">
      Memuat peta interaktif Nusantara...
    </div>
  ),
});

interface LandingPageClientProps {
  destinations: DestinationDTO[];
  settings: SiteSettingDTO;
}

interface GalleryPhoto {
  url: string;
  destination: DestinationDTO;
  label: string;
}

export function LandingPageClient({
  destinations,
  settings,
}: LandingPageClientProps) {
  const {
    wishlistIds,
    toggleWishlist,
    openDestinationModal,
    setVideoModalOpen,
  } = useAppStore();

  const [selectedProvince, setSelectedProvince] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [focusedMapDestId, setFocusedMapDestId] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  const provinces = useMemo(() => {
    const unique = Array.from(new Set(destinations.map((d) => d.province)));
    return ["All", ...unique];
  }, [destinations]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(destinations.map((d) => d.category)));
    return ["All", ...unique];
  }, [destinations]);

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return destinations.filter((dest) => {
      if (selectedProvince !== "All" && dest.province !== selectedProvince) {
        return false;
      }
      if (selectedCategory !== "All" && dest.category !== selectedCategory) {
        return false;
      }
      if (q) {
        return (
          dest.title.toLowerCase().includes(q) ||
          dest.province.toLowerCase().includes(q) ||
          dest.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [destinations, selectedProvince, selectedCategory, searchQuery]);

  const galleryPhotos = useMemo(() => {
    const seen = new Set<string>();
    const list: GalleryPhoto[] = [];
    destinations.forEach((dest) => {
      const urls = [dest.image_url, ...dest.gallery_urls];
      urls.forEach((url, idx) => {
        if (url && !seen.has(url)) {
          seen.add(url);
          list.push({
            url,
            destination: dest,
            label: idx === 0 ? dest.title : `${dest.title} — View ${idx + 1}`,
          });
        }
      });
    });
    return list;
  }, [destinations]);

  const featuredDestination = useMemo(() => {
    return (
      destinations.find((d) => d.id === settings.featured_destination_id) ||
      destinations.find((d) => d.slug === settings.hero_destination_slug) ||
      destinations[0] ||
      null
    );
  }, [destinations, settings]);

  const polaroids =
    settings.polaroid_images.length >= 3
      ? settings.polaroid_images.slice(0, 3)
      : [
        { url: "/images/polaroid-1.jpg", caption: "Phinisi Sail, Komodo" },
        { url: "/images/polaroid-2.jpg", caption: "Golden Ridge, Flores" },
        { url: "/images/polaroid-3.jpg", caption: "Turquoise Cove" },
      ];

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <TopNav />

      {/* 1. HERO SECTION */}
      <section
        id="home"
        className="relative min-h-[90vh] lg:min-h-[94vh] flex items-center justify-center overflow-hidden bg-slate-900"
      >
        <img
          src={settings.hero_image}
          alt={settings.hero_title}
          className="absolute inset-0 w-full h-full object-cover scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/35 to-slate-950/75" />

        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center pt-20 pb-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="inline-flex items-center gap-2 rounded-full bg-[#1B7A43] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-lg shadow-black/20 mb-6"
          >
            <MapPin className="w-3.5 h-3.5" />
            {settings.hero_badge}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] font-extrabold text-white tracking-tight leading-[1.08] drop-shadow-sm"
          >
            {settings.hero_title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="mt-5 text-sm sm:text-base md:text-lg text-white/85 max-w-2xl mx-auto leading-relaxed font-normal"
          >
            {settings.hero_subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24 }}
            className="mt-8 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4"
          >
            <button
              type="button"
              onClick={() => scrollTo("featured")}
              className="w-full sm:w-auto rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/45 text-white px-7 py-3.5 text-sm font-semibold transition-all hover:scale-[1.02]"
            >
              Discover More
            </button>
            <button
              type="button"
              onClick={() => scrollTo("explore")}
              className="w-full sm:w-auto rounded-full bg-white hover:bg-slate-100 text-slate-900 px-7 py-3.5 text-sm font-bold shadow-xl transition-all hover:scale-[1.02]"
            >
              Explore Destination
            </button>
          </motion.div>
        </div>

        {/* Organic Curved Wave / Arch Divider */}
        <div className="absolute -bottom-px left-0 right-0 z-10 pointer-events-none">
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="w-full h-14 sm:h-20 md:h-24 block"
            aria-hidden="true"
          >
            <path
              d="M0,78 C240,12 480,115 760,64 C1040,14 1260,82 1440,34 L1440,120 L0,120 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </section>

      {/* 2. FEATURED DESTINATION / POLAROID COLLAGE */}
      <section
        id="featured"
        className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: 3 Tilted Polaroid Photos */}
          <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[440px] flex items-center justify-center overflow-hidden sm:overflow-visible py-2">
            <div className="relative w-full max-w-[340px] sm:max-w-[490px] h-[290px] sm:h-[420px]">
              {/* Polaroid 1 (Back-Left) */}
              <motion.div
                initial={{ opacity: 0, rotate: -10, y: 20 }}
                whileInView={{ opacity: 1, rotate: -7, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                whileHover={{ rotate: -3, scale: 1.03, zIndex: 30 }}
                transition={{ duration: 0.45 }}
                className="absolute left-1 sm:left-4 top-4 sm:top-6 w-[48%] sm:w-[235px] bg-white p-2 pb-5 sm:p-2.5 sm:pb-7 rounded-sm shadow-[0_22px_50px_rgba(15,23,42,0.16)] border border-slate-100 z-10 cursor-pointer"
                onClick={() =>
                  featuredDestination &&
                  openDestinationModal(featuredDestination, "overview")
                }
              >
                <div className="aspect-square overflow-hidden bg-slate-100">
                  <img
                    src={polaroids[0]?.url || "/images/polaroid-1.jpg"}
                    alt={polaroids[0]?.caption || "Polaroid 1"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="mt-2.5 text-center text-xs font-serif italic text-slate-600 truncate">
                  {polaroids[0]?.caption}
                </p>
              </motion.div>

              {/* Polaroid 2 (Top-Right) */}
              <motion.div
                initial={{ opacity: 0, rotate: 9, y: 24 }}
                whileInView={{ opacity: 1, rotate: 6, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                whileHover={{ rotate: 2, scale: 1.03, zIndex: 30 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="absolute right-2 sm:right-4 top-0 w-[52%] sm:w-[235px] bg-white p-2.5 pb-7 rounded-sm shadow-[0_22px_50px_rgba(15,23,42,0.16)] border border-slate-100 z-20 cursor-pointer"
                onClick={() =>
                  featuredDestination &&
                  openDestinationModal(featuredDestination, "overview")
                }
              >
                <div className="aspect-square overflow-hidden bg-slate-100">
                  <img
                    src={polaroids[1]?.url || "/images/polaroid-2.jpg"}
                    alt={polaroids[1]?.caption || "Polaroid 2"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="mt-2.5 text-center text-xs font-serif italic text-slate-600 truncate">
                  {polaroids[1]?.caption}
                </p>
              </motion.div>

              {/* Polaroid 3 (Front-Center Bottom) */}
              <motion.div
                initial={{ opacity: 0, rotate: -4, y: 30 }}
                whileInView={{ opacity: 1, rotate: -2, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                whileHover={{ rotate: 0, scale: 1.04, zIndex: 35 }}
                transition={{ duration: 0.45, delay: 0.18 }}
                className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[56%] sm:w-[245px] bg-white p-2.5 pb-8 rounded-sm shadow-[0_26px_60px_rgba(15,23,42,0.2)] border border-slate-100 z-20 cursor-pointer"
                onClick={() =>
                  featuredDestination &&
                  openDestinationModal(featuredDestination, "overview")
                }
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <img
                    src={polaroids[2]?.url || "/images/polaroid-3.jpg"}
                    alt={polaroids[2]?.caption || "Polaroid 3"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="mt-2.5 text-center text-xs font-serif italic text-slate-600 truncate">
                  {polaroids[2]?.caption}
                </p>
              </motion.div>
            </div>
          </div>

          {/* Right Column: Editorial Copy & Quote */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 space-y-5"
          >
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.22em] text-[#1B7A43]">
              <span className="w-6 h-[2px] bg-[#1B7A43] rounded-full" />
              {settings.featured_subtitle}
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              {settings.featured_title}
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {settings.featured_description}
            </p>

            {/* Editorial Quote Box */}
            <div className="rounded-2xl bg-[#EFF6FF] border-l-4 border-[#1B7A43] p-5 sm:p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <Quote className="w-5 h-5 text-[#1B7A43] shrink-0 mt-1" />
                <p className="text-sm sm:text-[15px] font-serif italic text-slate-700 leading-relaxed">
                  {settings.featured_quote}
                </p>
              </div>
            </div>

            {featuredDestination && (
              <div className="pt-1 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    openDestinationModal(featuredDestination, "overview")
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-[#1B7A43] hover:bg-[#145E33] text-white px-6 py-3 text-sm font-semibold shadow-md shadow-[#1B7A43]/20 transition-all"
                >
                  Lihat Paket {featuredDestination.title}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-xs font-semibold text-slate-500">
                  Mulai {formatRupiah(featuredDestination.price_per_pax)} / pax
                </span>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* 3. VIDEO TEASER BANNER */}
      <section className="relative w-full min-h-[420px] md:min-h-[490px] flex items-center justify-center overflow-hidden bg-slate-900">
        <img
          src={settings.video_thumbnail}
          alt="Video Teaser Nusantara"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-slate-950/45" />

        <div className="relative z-10 max-w-4xl mx-auto px-6 py-16 flex flex-col items-center text-center">
          <span className="text-xs font-bold uppercase tracking-[0.24em] text-white/85 mb-5">
            VISUAL EXPEDITION TEASER
          </span>

          <button
            type="button"
            onClick={() => setVideoModalOpen(true)}
            aria-label="Putar video teaser wisata"
            className="group relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white text-[#D3453B] flex items-center justify-center shadow-2xl transition-transform duration-300 hover:scale-110"
          >
            <span className="absolute inset-0 rounded-full bg-white/40 animate-ping" />
            <Play className="w-8 h-8 sm:w-9 sm:h-9 fill-current ml-1 relative z-10" />
          </button>

          <p className="mt-10 text-base sm:text-xl font-serif italic text-white/95 max-w-2xl leading-relaxed drop-shadow">
            {settings.video_quote}
          </p>
        </div>
      </section>

      {/* 4. EXPLORE YOUR ADVENTURE */}
      <section
        id="explore"
        className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#1B7A43]">
              CURATED PACKAGES
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1.5">
              Explore Your Adventure
            </h2>
          </div>

          {/* Right Social Badges */}
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F9] px-3.5 py-1.5 text-xs font-semibold text-slate-700">
              <Instagram className="w-3.5 h-3.5 text-[#D3453B]" />
              @horizonescape.id
            </span>
            <button
              type="button"
              onClick={() => setVideoModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] hover:bg-blue-100 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors"
            >
              <Youtube className="w-3.5 h-3.5 text-[#D3453B]" />
              Travel Films
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="rounded-2xl bg-[#F1F5F9]/80 border border-slate-200/60 p-4 mb-8 space-y-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari destinasi atau provinsi..."
                className="w-full rounded-full bg-white border border-slate-200 pl-10 pr-4 py-2 text-sm text-slate-800 focus:border-[#1B7A43] focus:outline-none"
              />
            </div>

            {/* Category Chips */}
            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-1 sm:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${selectedCategory === cat
                      ? "bg-[#1B7A43] text-white shadow-sm"
                      : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80"
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Province Pills */}
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70 pb-1 sm:pb-0">
            <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1.5">
              Provinsi:
            </span>
            {provinces.map((prov) => (
              <button
                key={prov}
                type="button"
                onClick={() => setSelectedProvince(prov)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-all ${selectedProvince === prov
                    ? "bg-slate-900 text-white"
                    : "bg-white/80 text-slate-600 hover:bg-white"
                  }`}
              >
                {prov}
              </button>
            ))}
          </div>
        </div>

        {/* 3-Column Horizontal Destination Cards */}
        {filteredDestinations.length === 0 ? (
          <div className="rounded-3xl bg-[#F1F5F9] py-16 text-center px-6">
            <Compass className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">
              Destinasi tidak ditemukan
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Coba ubah filter provinsi, kategori, atau kata kunci pencarian.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedProvince("All");
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-full bg-[#1B7A43] text-white px-5 py-2 text-xs font-semibold"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDestinations.map((dest, idx) => {
              const saved = wishlistIds.includes(dest.id);
              return (
                <motion.article
                  key={dest.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.25) }}
                  onClick={() => openDestinationModal(dest, "overview")}
                  className="group relative flex items-center gap-4 rounded-2xl bg-[#F1F5F9] hover:bg-[#EFF6FF] border border-slate-200/60 hover:border-[#1B7A43]/35 p-3.5 cursor-pointer transition-all duration-300 shadow-sm hover:shadow-lg"
                >
                  {/* Left Rounded Thumbnail */}
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 bg-slate-200">
                    <img
                      src={dest.image_url}
                      alt={dest.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>

                  {/* Right Content */}
                  <div className="flex-1 min-w-0 pr-6">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-[#1B7A43] truncate max-w-full">
                      {dest.province}
                    </span>
                    <h3 className="text-base sm:text-[17px] font-extrabold text-slate-900 leading-snug truncate mt-0.5 group-hover:text-[#1B7A43] transition-colors">
                      {dest.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                      <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{dest.duration}</span>
                    </div>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-sm font-extrabold text-slate-900">
                        {formatRupiah(dest.price_per_pax)}
                      </span>
                      <span className="text-[11px] text-slate-500">/ pax</span>
                    </div>
                  </div>

                  {/* Wishlist Heart */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(dest.id);
                    }}
                    aria-label={`Simpan ${dest.title} ke Wishlist`}
                    className={`absolute top-3 right-3 rounded-full p-1.5 transition-all ${saved
                        ? "bg-[#D3453B] text-white shadow-sm"
                        : "bg-white/85 text-slate-400 hover:text-[#D3453B] hover:bg-white"
                      }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`}
                    />
                  </button>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. MASONRY GALLERY SECTION */}
      <section
        id="gallery"
        className="bg-[#EFF6FF]/60 border-y border-slate-100 py-20 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#1B7A43]">
                ARCHIPELAGO ARCHIVE
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1.5">
                Editorial Travel Gallery
              </h2>
            </div>
            <p className="text-sm text-slate-500 max-w-md">
              Kumpulan potret autentik dari berbagai penjuru kepulauan Indonesia.
              Klik foto untuk melihat detail paket perjalanan.
            </p>
          </div>

          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {galleryPhotos.slice(0, 12).map((item, idx) => (
              <motion.div
                key={`${item.url}-${idx}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4 }}
                onClick={() => setLightboxPhoto(item)}
                className="break-inside-avoid group relative rounded-2xl overflow-hidden bg-white shadow-sm hover:shadow-xl cursor-pointer transition-all"
              >
                <img
                  src={item.url}
                  alt={item.label}
                  className="w-full h-auto object-cover block transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                    {item.destination.province}
                  </span>
                  <span className="text-base font-bold">{item.label}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. INTERACTIVE MAPS SECTION */}
      <section
        id="maps"
        className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#1B7A43]">
              INTERACTIVE ROUTE MAP
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1.5">
              Discover Across the Archipelago
            </h2>
          </div>
          <p className="text-sm text-slate-500 max-w-md">
            Pilih destinasi di bawah atau klik pin pada peta untuk melihat titik
            lokasi dan memesan paket trip secara langsung.
          </p>
        </div>

        {/* Quick Map Jump Pills */}
        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 mb-5 pb-1 sm:pb-0">
          {destinations.map((dest) => (
            <button
              key={dest.id}
              type="button"
              onClick={() => setFocusedMapDestId(dest.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${focusedMapDestId === dest.id
                  ? "bg-[#1B7A43] text-white shadow-sm"
                  : "bg-[#F1F5F9] text-slate-700 hover:bg-[#EFF6FF]"
                }`}
            >
              <MapPin className="w-3 h-3" />
              {dest.title}
            </button>
          ))}
        </div>

        <InteractiveMap
          destinations={destinations}
          focusedDestinationId={focusedMapDestId}
          onSelectDestination={(dest) => openDestinationModal(dest, "overview")}
        />
      </section>

      {/* 7. ABOUT PLATFORM & CONTACT + FOOTER */}
      <section
        id="about"
        className="bg-slate-950 text-white pt-16 sm:pt-20 pb-24 md:pb-10 relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-white/10">
            {/* Platform Story */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#1B7A43]/20 border border-[#1B7A43]/40 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
                <Sparkles className="w-3.5 h-3.5" />
                HorizonEscape Indonesia
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {settings.about_title}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {settings.about_description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 mb-2" />
                  <div className="text-sm font-bold">Operator Terkurasi</div>
                  <p className="text-xs text-slate-400 mt-1">
                    Mitra lokal bersertifikat dengan standar keselamatan laut &
                    gunung.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <Compass className="w-5 h-5 text-emerald-400 mb-2" />
                  <div className="text-sm font-bold">Rute Eksklusif</div>
                  <p className="text-xs text-slate-400 mt-1">
                    Itinerary seimbang antara eksplorasi alam dan budaya lokal.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <Heart className="w-5 h-5 text-[#D3453B] mb-2" />
                  <div className="text-sm font-bold">Ekowisata Berkelanjutan</div>
                  <p className="text-xs text-slate-400 mt-1">
                    Mendukung konservasi karang dan ekonomi masyarakat adat.
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Concierge Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white/5 border border-white/10 p-6 sm:p-8 space-y-5">
                <h3 className="text-lg font-bold">Hubungi Travel Concierge</h3>
                <div className="space-y-4 text-sm text-slate-300">
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                    <div>
                      <div className="text-xs text-slate-400">Email Resmi</div>
                      <div className="font-medium text-white">
                        {settings.contact_email}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                    <div>
                      <div className="text-xs text-slate-400">
                        WhatsApp / Hotline
                      </div>
                      <div className="font-medium text-white">
                        {settings.contact_phone}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                    <div>
                      <div className="text-xs text-slate-400">
                        Kantor Basecamp
                      </div>
                      <div className="font-medium text-white leading-relaxed">
                        {settings.contact_address}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    href="/dashboard"
                    className="rounded-full bg-[#1B7A43] hover:bg-[#145E33] px-5 py-2.5 text-xs font-bold text-white transition-colors"
                  >
                    Dashboard Pelanggan
                  </Link>
                  <Link
                    href="/admin"
                    className="rounded-full bg-white/10 hover:bg-white/20 px-5 py-2.5 text-xs font-bold text-white transition-colors"
                  >
                    Portal Admin
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div>
              © {new Date().getFullYear()} HorizonEscape Indonesia. Developer by Adipraja
            </div>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => scrollTo("home")}
                className="hover:text-white transition-colors"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => scrollTo("explore")}
                className="hover:text-white transition-colors"
              >
                Explore
              </button>
              <button
                type="button"
                onClick={() => scrollTo("gallery")}
                className="hover:text-white transition-colors"
              >
                Gallery
              </button>
              <button
                type="button"
                onClick={() => scrollTo("maps")}
                className="hover:text-white transition-colors"
              >
                Maps
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Lightbox Modal */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4"
            onClick={() => setLightboxPhoto(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-3xl overflow-hidden bg-slate-900 shadow-2xl border border-white/10"
            >
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Tutup pratinjau galeri"
                className="absolute top-4 right-4 z-10 rounded-full bg-black/60 hover:bg-black/80 text-white p-2"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={lightboxPhoto.url}
                alt={lightboxPhoto.label}
                className="w-full max-h-[75vh] object-contain bg-black"
              />
              <div className="p-5 flex flex-wrap items-center justify-between gap-4 bg-slate-900 text-white">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                    {lightboxPhoto.destination.province}
                  </span>
                  <h4 className="text-lg font-bold">{lightboxPhoto.label}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const dest = lightboxPhoto.destination;
                    setLightboxPhoto(null);
                    openDestinationModal(dest, "overview");
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#D3453B] hover:bg-[#B7382F] px-5 py-2.5 text-xs font-bold text-white"
                >
                  Lihat Paket Trip
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals & Mobile Bottom Nav */}
      <MobileBottomNav />
      <DestinationModal />
      <AuthModal />
      <VideoTeaserModal
        videoUrl={settings.video_url}
        quote={settings.video_quote}
        title="Wonderful Indonesia — Archipelago Teaser"
      />
    </div>
  );
}
