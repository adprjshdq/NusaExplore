import { prisma } from "@/lib/prisma";
import { serializeDestination, serializeSiteSetting } from "@/lib/serializers";
import { LandingPageClient } from "@/components/LandingPageClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [destRows, settingRow] = await Promise.all([
    prisma.destination.findMany({
      orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
    }),
    prisma.siteSetting.findUnique({
      where: { id: "main" },
    }),
  ]);

  const destinations = destRows.map(serializeDestination);

  const settings = settingRow
    ? serializeSiteSetting(settingRow)
    : {
        id: "main",
        hero_title: "Exploring Nature's Beauty, at Labuan Bajo.",
        hero_subtitle:
          "Curated Archipelago Expeditions across Indonesia's iconic islands.",
        hero_badge: "Nusa Tenggara Timur",
        hero_image: "/images/hero-labuan-bajo.jpg",
        hero_destination_slug: "labuan-bajo",
        featured_destination_id: destinations[0]?.id ?? null,
        featured_subtitle: "FEATURED DESTINATION",
        featured_title: "Labuan Bajo, Komodo, Manggarai Barat.",
        featured_description:
          "Gerbang pelayaran paling memukau di Indonesia Timur dengan lanskap pulau vulkanik dan terumbu karang kelas dunia.",
        featured_quote:
          "“Bepergian ke timur Nusantara memberi ruang bagi laut dan angin untuk mengubah cara kita memandang dunia.”",
        polaroid_images: [
          { url: "/images/polaroid-1.jpg", caption: "Phinisi Sail" },
          { url: "/images/polaroid-2.jpg", caption: "Golden Ridge" },
          { url: "/images/polaroid-3.jpg", caption: "Turquoise Cove" },
        ],
        video_url: "https://www.youtube.com/watch?v=kQIri35Yjds",
        video_thumbnail: "/images/video-teaser-bg.jpg",
        video_quote:
          "“Di antara ribuan pulau khatulistiwa, ketenangan sejati selalu ditemukan di tempat daratan bertemu cakrawala biru.”",
        about_title: "Tentang HorizonEscape",
        about_description:
          "Platform kurasi wisata alam dan budaya Indonesia yang menghubungkan traveler dengan operator lokal terpercaya.",
        contact_email: "concierge@horizonescape.id",
        contact_phone: "+62 812-9000-1122",
        contact_address: "Labuan Bajo, Nusa Tenggara Timur",
      };

  return (
    <LandingPageClient destinations={destinations} settings={settings} />
  );
}
