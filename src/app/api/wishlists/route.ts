import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeDestination } from "@/lib/serializers";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows = await prisma.wishlist.findMany({
      where: { userId: user.id },
      include: { destination: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      items: rows.map((row) => ({
        id: row.id,
        destination_id: row.destinationId,
        created_at: row.createdAt.toISOString(),
        destination: serializeDestination(row.destination),
      })),
    });
  } catch (error) {
    console.error("GET /api/wishlists error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar wishlist." },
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

    const body = await request.json();
    const destinationId = String(body.destination_id ?? "").trim();
    if (!destinationId) {
      return NextResponse.json(
        { error: "destination_id wajib diisi." },
        { status: 400 }
      );
    }

    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_destinationId: {
          userId: user.id,
          destinationId,
        },
      },
    });

    if (existing) {
      await prisma.wishlist.delete({ where: { id: existing.id } });
      return NextResponse.json({ saved: false });
    }

    await prisma.wishlist.create({
      data: {
        userId: user.id,
        destinationId,
      },
    });

    return NextResponse.json({ saved: true }, { status: 201 });
  } catch (error) {
    console.error("POST /api/wishlists error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui wishlist." },
      { status: 500 }
    );
  }
}
