import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeSiteSetting } from "@/lib/serializers";

export async function GET() {
  try {
    let setting = await prisma.siteSetting.findUnique({
      where: { id: "main" },
    });

    if (!setting) {
      setting = await prisma.siteSetting.create({
        data: {
          id: "main",
          heroBadge: "Nusa Tenggara Timur",
          heroTitle: "Exploring Nature's Beauty, at Labuan Bajo.",
          heroSubtitle:
            "Curated Archipelago Expeditions — Sail across turquoise Komodo bays and uncover Indonesia's untouched islands.",
          heroImage: "/images/hero-labuan-bajo.jpg",
          heroDestinationSlug: "labuan-bajo",
          featuredSubtitle: "FEATURED DESTINATION",
          featuredTitle: "Labuan Bajo, Komodo, Manggarai Barat.",
          featuredDescription:
            "Terletak di ujung barat Pulau Flores, Labuan Bajo adalah gerbang pelayaran paling memukau di Indonesia Timur.",
          featuredQuote:
            "“Travel is never just about reaching a coordinate — it is about letting the archipelago slow your pulse.”",
          polaroidImages: JSON.stringify([
            { url: "/images/polaroid-1.jpg", caption: "Phinisi Sail" },
            { url: "/images/polaroid-2.jpg", caption: "Golden Ridge" },
            { url: "/images/polaroid-3.jpg", caption: "Turquoise Cove" },
          ]),
          videoUrl: "https://www.youtube.com/watch?v=kQIri35Yjds",
          videoThumbnail: "/images/video-teaser-bg.jpg",
          videoQuote:
            "“Di antara ribuan pulau khatulistiwa, ketenangan sejati selalu ditemukan di tempat daratan bertemu cakrawala biru.”",
          aboutTitle: "Tentang HorizonEscape",
          aboutDescription:
            "Platform kurasi wisata alam dan budaya Indonesia yang menghubungkan traveler dengan operator lokal terpercaya.",
          contactEmail: "concierge@horizonescape.id",
          contactPhone: "+62 812-9000-1122",
          contactAddress: "Labuan Bajo, Nusa Tenggara Timur",
        },
      });
    }

    return NextResponse.json({ settings: serializeSiteSetting(setting) });
  } catch (error) {
    console.error("GET /api/site-settings error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil pengaturan konten." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const existing = await prisma.siteSetting.findUnique({
      where: { id: "main" },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Site settings belum diinisialisasi." },
        { status: 404 }
      );
    }

    const body = await request.json();

    const updated = await prisma.siteSetting.update({
      where: { id: "main" },
      data: {
        heroTitle:
          body.hero_title !== undefined
            ? String(body.hero_title)
            : existing.heroTitle,
        heroSubtitle:
          body.hero_subtitle !== undefined
            ? String(body.hero_subtitle)
            : existing.heroSubtitle,
        heroBadge:
          body.hero_badge !== undefined
            ? String(body.hero_badge)
            : existing.heroBadge,
        heroImage:
          body.hero_image !== undefined
            ? String(body.hero_image)
            : existing.heroImage,
        heroDestinationSlug:
          body.hero_destination_slug !== undefined
            ? body.hero_destination_slug
              ? String(body.hero_destination_slug)
              : null
            : existing.heroDestinationSlug,
        featuredDestinationId:
          body.featured_destination_id !== undefined
            ? body.featured_destination_id
              ? String(body.featured_destination_id)
              : null
            : existing.featuredDestinationId,
        featuredSubtitle:
          body.featured_subtitle !== undefined
            ? String(body.featured_subtitle)
            : existing.featuredSubtitle,
        featuredTitle:
          body.featured_title !== undefined
            ? String(body.featured_title)
            : existing.featuredTitle,
        featuredDescription:
          body.featured_description !== undefined
            ? String(body.featured_description)
            : existing.featuredDescription,
        featuredQuote:
          body.featured_quote !== undefined
            ? String(body.featured_quote)
            : existing.featuredQuote,
        polaroidImages: Array.isArray(body.polaroid_images)
          ? JSON.stringify(body.polaroid_images)
          : existing.polaroidImages,
        videoUrl:
          body.video_url !== undefined
            ? String(body.video_url)
            : existing.videoUrl,
        videoThumbnail:
          body.video_thumbnail !== undefined
            ? String(body.video_thumbnail)
            : existing.videoThumbnail,
        videoQuote:
          body.video_quote !== undefined
            ? String(body.video_quote)
            : existing.videoQuote,
        aboutTitle:
          body.about_title !== undefined
            ? String(body.about_title)
            : existing.aboutTitle,
        aboutDescription:
          body.about_description !== undefined
            ? String(body.about_description)
            : existing.aboutDescription,
        contactEmail:
          body.contact_email !== undefined
            ? String(body.contact_email)
            : existing.contactEmail,
        contactPhone:
          body.contact_phone !== undefined
            ? String(body.contact_phone)
            : existing.contactPhone,
        contactAddress:
          body.contact_address !== undefined
            ? String(body.contact_address)
            : existing.contactAddress,
      },
    });

    return NextResponse.json({ settings: serializeSiteSetting(updated) });
  } catch (error) {
    console.error("PATCH /api/site-settings error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan halaman." },
      { status: 500 }
    );
  }
}
