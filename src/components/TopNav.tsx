"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Compass,
  Instagram,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  X,
  Youtube,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

const NAV_ITEMS = [
  { id: "home", label: "HOME" },
  { id: "explore", label: "EXPLORE" },
  { id: "gallery", label: "GALLERY" },
  { id: "maps", label: "MAPS" },
  { id: "about", label: "ABOUT" },
];

export function TopNav() {
  const router = useRouter();
  const { user, setUser, setWishlistIds, openAuthModal, addToast } =
    useAppStore();

  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [now, setNow] = useState<{ weekday: string; dateStr: string } | null>(
    null
  );

  useEffect(() => {
    const updateClock = () => {
      const current = new Date();
      const weekday = new Intl.DateTimeFormat("en-US", {
        weekday: "long",
      })
        .format(current)
        .toUpperCase();
      const dateStr = new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
      }).format(current);
      setNow({ weekday, dateStr });
    };
    updateClock();
    const timer = setInterval(updateClock, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);

      const offsets = NAV_ITEMS.map((item) => {
        const el = document.getElementById(item.id);
        if (!el) return { id: item.id, top: Infinity };
        return { id: item.id, top: el.getBoundingClientRect().top };
      });

      const current = offsets
        .filter((o) => o.top <= 180)
        .sort((a, b) => b.top - a.top)[0];
      if (current) {
        setActiveSection(current.id);
      } else if (window.scrollY < 100) {
        setActiveSection("home");
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      setActiveSection(id);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWishlistIds([]);
    setProfileMenuOpen(false);
    addToast("info", "Anda telah logout.");
    router.refresh();
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100 py-3"
          : "bg-gradient-to-b from-slate-950/60 to-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Login Capsule / User Profile + Social Icons */}
        <div className="flex items-center gap-3.5 shrink-0">
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full bg-[#D3453B] hover:bg-[#B7382F] text-white px-4 py-2 text-xs sm:text-sm font-semibold shadow-lg shadow-[#D3453B]/25 transition-all"
              >
                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[11px] font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.name}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </button>

              {profileMenuOpen && (
                <div
                  onMouseLeave={() => setProfileMenuOpen(false)}
                  className="absolute left-0 mt-2 w-52 rounded-2xl bg-white shadow-xl border border-slate-100 py-2 z-50 text-slate-800"
                >
                  <div className="px-4 py-2 border-b border-slate-100">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {user.name}
                    </div>
                    <div className="text-[11px] text-[#1B7A43] font-semibold uppercase tracking-wider">
                      {user.role}
                    </div>
                  </div>

                  {user.role === "ADMIN" ? (
                    <Link
                      href="/admin"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-slate-50 text-slate-700"
                    >
                      <Shield className="w-4 h-4 text-[#1B7A43]" />
                      Admin Panel
                    </Link>
                  ) : null}

                  <Link
                    href="/dashboard"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-slate-50 text-slate-700"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#1B7A43]" />
                    Dashboard Saya
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-red-50 text-[#D3453B] text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal("login", false)}
              className="rounded-full bg-[#D3453B] hover:bg-[#B7382F] text-white px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-lg shadow-[#D3453B]/25 transition-all hover:scale-[1.02]"
            >
              Login Now
            </button>
          )}

          {/* Minimalist Social Icons */}
          <div
            className={`hidden sm:flex items-center gap-2 ${
              isScrolled ? "text-slate-500" : "text-white/85"
            }`}
          >
            <a
              href="#explore"
              aria-label="Instagram HorizonEscape"
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href="#gallery"
              aria-label="YouTube HorizonEscape"
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors"
            >
              <Youtube className="w-4 h-4" />
            </a>
            <a
              href="#maps"
              aria-label="HorizonEscape Routes"
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors"
            >
              <Compass className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Center: Dynamic Real-Time Date Widget */}
        <div
          className={`flex flex-col items-center text-center select-none transition-colors ${
            isScrolled ? "text-slate-900" : "text-white"
          }`}
        >
          <span className="text-[11px] sm:text-sm lg:text-base font-extrabold tracking-[0.16em] sm:tracking-[0.22em] leading-none">
            {now ? now.weekday : "EXPLORE"}
          </span>
          <span
            className={`text-[10px] sm:text-xs font-medium mt-0.5 sm:mt-1 tracking-wide ${
              isScrolled ? "text-slate-500" : "text-white/80"
            }`}
          >
            {now ? now.dateStr : "Indonesia"}
          </span>
        </div>

        {/* Right: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`relative py-1 text-xs font-bold tracking-[0.16em] transition-colors ${
                  isScrolled
                    ? active
                      ? "text-[#1B7A43]"
                      : "text-slate-600 hover:text-slate-900"
                    : active
                    ? "text-white"
                    : "text-white/80 hover:text-white"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full ${
                      isScrolled ? "bg-[#1B7A43]" : "bg-[#22c55e]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Toggle Menu"
          className={`lg:hidden p-2 rounded-full transition-colors ${
            isScrolled
              ? "text-slate-800 hover:bg-slate-100"
              : "text-white hover:bg-white/15"
          }`}
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown Nav */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 px-6 py-4 shadow-lg">
          {now && (
            <div className="pb-3 mb-3 border-b border-slate-100 flex items-center justify-between text-xs">
              <span className="font-extrabold tracking-[0.18em] text-slate-900">
                {now.weekday}
              </span>
              <span className="text-slate-500">{now.dateStr}</span>
            </div>
          )}
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`text-left py-2 text-xs font-bold tracking-[0.16em] border-l-2 pl-3 transition-colors ${
                    active
                      ? "border-[#1B7A43] text-[#1B7A43]"
                      : "border-transparent text-slate-600"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
