"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Compass, Home, Image as ImageIcon, MapPin, User } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

const MOBILE_TABS = [
  { id: "home", label: "Home", icon: Home },
  { id: "explore", label: "Explore", icon: Compass },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "maps", label: "Maps", icon: MapPin },
];

export function MobileBottomNav() {
  const { user, openAuthModal } = useAppStore();
  const [active, setActive] = useState("home");

  useEffect(() => {
    const onScroll = () => {
      const offsets = MOBILE_TABS.map((item) => {
        const el = document.getElementById(item.id);
        if (!el) return { id: item.id, top: Infinity };
        return { id: item.id, top: el.getBoundingClientRect().top };
      });
      const current = offsets
        .filter((o) => o.top <= 220)
        .sort((a, b) => b.top - a.top)[0];
      if (current) {
        setActive(current.id);
      } else if (window.scrollY < 100) {
        setActive("home");
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      setActive(id);
    }
  };

  return (
    <nav
      aria-label="Navigasi Mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] no-print"
    >
      <div className="grid grid-cols-5 h-16 px-1">
        {MOBILE_TABS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold transition-colors ${
                isActive ? "text-[#1B7A43]" : "text-slate-500"
              }`}
            >
              <Icon
                className={`w-5 h-5 ${
                  isActive ? "stroke-[2.5]" : "stroke-[1.8]"
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}

        {user ? (
          <Link
            href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
            className="flex flex-col items-center justify-center gap-1 text-[10px] font-bold text-[#D3453B]"
          >
            <User className="w-5 h-5 stroke-[2.2]" />
            <span>{user.role === "ADMIN" ? "Admin" : "Akun"}</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => openAuthModal("login", false)}
            className="flex flex-col items-center justify-center gap-1 text-[10px] font-bold text-[#D3453B]"
          >
            <User className="w-5 h-5 stroke-[2.2]" />
            <span>Login</span>
          </button>
        )}
      </div>
    </nav>
  );
}
