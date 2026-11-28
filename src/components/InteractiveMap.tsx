"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { DestinationDTO } from "@/types";
import { formatRupiah } from "@/lib/format";

interface InteractiveMapProps {
  destinations: DestinationDTO[];
  focusedDestinationId?: string | null;
  onSelectDestination: (dest: DestinationDTO) => void;
}

export default function InteractiveMap({
  destinations,
  focusedDestinationId,
  onSelectDestination,
}: InteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const onSelectRef = useRef(onSelectDestination);

  useEffect(() => {
    onSelectRef.current = onSelectDestination;
  }, [onSelectDestination]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [-4.8, 121.2],
      zoom: 5,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;
    const markers = markersRef.current;

    return () => {
      map.remove();
      mapRef.current = null;
      markers.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();

    destinations.forEach((dest) => {
      const icon = L.divIcon({
        className: "nusa-custom-pin",
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
            <div style="background:#1B7A43;color:#fff;padding:4px 10px;border-radius:9999px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 6px 16px rgba(15,23,42,0.25);border:2px solid #fff;">
              ${dest.title}
            </div>
            <div style="width:10px;height:10px;background:#D3453B;border:2px solid #fff;border-radius:9999px;margin-top:2px;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const popupEl = document.createElement("div");
      popupEl.innerHTML = `
        <div style="font-family:inherit;background:#fff;">
          <img src="${dest.image_url}" alt="${dest.title}" style="width:100%;height:124px;object-fit:cover;display:block;" />
          <div style="padding:12px 14px;">
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:#1B7A43;">${dest.province}</div>
            <div style="font-size:15px;font-weight:800;color:#0f172a;margin-top:2px;">${dest.title}</div>
            <div style="font-size:12px;color:#475569;margin-top:4px;">${dest.duration} · <strong style="color:#0f172a;">${formatRupiah(dest.price_per_pax)}</strong>/pax</div>
            <button data-open-dest style="margin-top:10px;width:100%;background:#D3453B;color:#fff;border:none;border-radius:9999px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer;">
              Lihat Detail &amp; Pesan
            </button>
          </div>
        </div>
      `;

      const btn = popupEl.querySelector("[data-open-dest]");
      if (btn) {
        btn.addEventListener("click", () => {
          onSelectRef.current(dest);
        });
      }

      const marker = L.marker([dest.latitude, dest.longitude], { icon })
        .addTo(map)
        .bindPopup(popupEl, { closeButton: true, offset: [0, -18] });

      markersRef.current.set(dest.id, marker);
    });
  }, [destinations]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusedDestinationId) return;
    const dest = destinations.find((d) => d.id === focusedDestinationId);
    const marker = markersRef.current.get(focusedDestinationId);
    if (dest && marker) {
      map.flyTo([dest.latitude, dest.longitude], 8, { duration: 1.1 });
      marker.openPopup();
    }
  }, [focusedDestinationId, destinations]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[320px] sm:h-[420px] lg:h-[480px] rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200 shadow-lg bg-slate-100"
    />
  );
}
