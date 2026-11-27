import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeDestination } from "@/lib/serializers";
import { slugify } from "@/lib/format";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const dest = await prisma.destination.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
    });

    if (!dest) {
      return NextResponse.json(
        { error: "Destinasi tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ destination: serializeDestination(dest) });
  } catch (error) {
    console.error("GET /api/destinations/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail destinasi." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const existing = await prisma.destination.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Destinasi tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = await request.json();
    let nextSlug = existing.slug;
    if (body.slug && slugify(String(body.slug)) !== existing.slug) {
      const candidate = slugify(String(body.slug));
      if (candidate) {
        const collision = await prisma.destination.findFirst({
          where: { slug: candidate, id: { not: id } },
        });
        nextSlug = collision
          ? `${candidate}-${Math.random().toString(36).slice(2, 6)}`
          : candidate;
      }
    }

    const updated = await prisma.destination.update({
      where: { id },
      data: {
        title:
          body.title !== undefined
            ? String(body.title).trim()
            : existing.title,
        province:
          body.province !== undefined
            ? String(body.province).trim()
            : existing.province,
        category:
          body.category !== undefined
            ? String(body.category).trim()
            : existing.category,
        slug: nextSlug,
        description:
          body.description !== undefined
            ? String(body.description).trim()
            : existing.description,
        duration:
          body.duration !== undefined
            ? String(body.duration).trim()
            : existing.duration,
        pricePerPax:
          body.price_per_pax !== undefined &&
          Number.isFinite(Number(body.price_per_pax))
            ? Math.round(Number(body.price_per_pax))
            : existing.pricePerPax,
        facilities: Array.isArray(body.facilities)
          ? JSON.stringify(
              body.facilities
                .map((x: unknown) => String(x).trim())
                .filter(Boolean)
            )
          : existing.facilities,
        itinerary: Array.isArray(body.itinerary)
          ? JSON.stringify(body.itinerary)
          : existing.itinerary,
        imageUrl:
          body.image_url !== undefined
            ? String(body.image_url).trim()
            : existing.imageUrl,
        galleryUrls: Array.isArray(body.gallery_urls)
          ? JSON.stringify(
              body.gallery_urls
                .map((x: unknown) => String(x).trim())
                .filter(Boolean)
            )
          : existing.galleryUrls,
        latitude:
          body.latitude !== undefined && Number.isFinite(Number(body.latitude))
            ? Number(body.latitude)
            : existing.latitude,
        longitude:
          body.longitude !== undefined &&
          Number.isFinite(Number(body.longitude))
            ? Number(body.longitude)
            : existing.longitude,
        isFeatured:
          body.is_featured !== undefined
            ? Boolean(body.is_featured)
            : existing.isFeatured,
      },
    });

    return NextResponse.json({ destination: serializeDestination(updated) });
  } catch (error) {
    console.error("PATCH /api/destinations/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui destinasi." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    await prisma.destination.delete({ where: { id } });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/destinations/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus destinasi." },
      { status: 500 }
    );
  }
}
