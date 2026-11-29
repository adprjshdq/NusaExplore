import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { SessionBootstrap } from "@/components/SessionBootstrap";
import { ToastContainer } from "@/components/ToastContainer";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "HorizonEscape — Curated Indonesian Archipelago Expeditions",
  description:
    "Platform eksplorasi dan pemesanan paket wisata alam Indonesia — Labuan Bajo, Pulau Padar, Raja Ampat, Pulau Lombok, Waerebo, dan Gili Trawangan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-slate-900 flex flex-col">
        <SessionBootstrap />
        {children}
        <ToastContainer />
      </body>
    </html>
  );
}
