import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeDestination } from "@/lib/serializers";
import { slugify } from "@/lib/format";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const province = searchParams.get("province")?.trim().toLowerCase();
    const category = searchParams.get("category")?.trim().toLowerCase();
    const search = searchParams.get("search")?.trim().toLowerCase();
    const featured = searchParams.get("featured");

    const rows = await prisma.destination.findMany({
      orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
    });

    let items = rows.map(serializeDestination);

    if (province && province !== "all") {
      items = items.filter((d) => d.province.toLowerCase() === province);
    }
    if (category && category !== "all") {
      items = items.filter((d) => d.category.toLowerCase() === category);
    }
    if (featured === "true") {
      items = items.filter((d) => d.is_featured);
    }
    if (search) {
      items = items.filter(
        (d) =>
          d.title.toLowerCase().includes(search) ||
          d.province.toLowerCase().includes(search) ||
          d.category.toLowerCase().includes(search) ||
          d.description.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({ destinations: items });
  } catch (error) {
    console.error("GET /api/destinations error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar destinasi." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const province = String(body.province ?? "").trim();
    const category = String(body.category ?? "Islands & Marine").trim();
    const description = String(body.description ?? "").trim();
    const duration = String(body.duration ?? "3 Days 2 Nights").trim();
    const pricePerPax = Number(body.price_per_pax);
    const imageUrl = String(body.image_url ?? "").trim();
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);
    const isFeatured = Boolean(body.is_featured);

    if (
      !title ||
      !province ||
      !description ||
      !imageUrl ||
      !Number.isFinite(pricePerPax) ||
      pricePerPax <= 0 ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude)
    ) {
      return NextResponse.json(
        {
          error:
            "Mohon lengkapi nama destinasi, provinsi, deskripsi, harga valid, gambar utama, serta koordinat latitude/longitude.",
        },
        { status: 400 }
      );
    }

    const rawSlug = body.slug ? slugify(String(body.slug)) : slugify(title);
    let finalSlug = rawSlug || `dest-${Date.now()}`;
    const existingSlug = await prisma.destination.findUnique({
      where: { slug: finalSlug },
    });
    if (existingSlug) {
      finalSlug = `${finalSlug}-${Math.random().toString(36).slice(2, 6)}`;
    }

    const facilities = Array.isArray(body.facilities)
      ? body.facilities.map((x: unknown) => String(x).trim()).filter(Boolean)
      : [];
    const itinerary = Array.isArray(body.itinerary) ? body.itinerary : [];
    const galleryUrls = Array.isArray(body.gallery_urls)
      ? body.gallery_urls.map((x: unknown) => String(x).trim()).filter(Boolean)
      : [imageUrl];

    const created = await prisma.destination.create({
      data: {
        title,
        province,
        category,
        slug: finalSlug,
        description,
        duration,
        pricePerPax: Math.round(pricePerPax),
        facilities: JSON.stringify(facilities),
        itinerary: JSON.stringify(itinerary),
        imageUrl,
        galleryUrls: JSON.stringify(
          galleryUrls.length > 0 ? galleryUrls : [imageUrl]
        ),
        latitude,
        longitude,
        isFeatured,
      },
    });

    return NextResponse.json(
      { destination: serializeDestination(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/destinations error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan destinasi baru." },
      { status: 500 }
    );
  }
}
