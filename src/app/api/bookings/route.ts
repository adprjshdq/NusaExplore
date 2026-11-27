import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeBooking } from "@/lib/serializers";
import { generateBookingCode } from "@/lib/format";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status")?.trim().toUpperCase();

    const whereClause: { userId?: string; status?: string } = {};
    if (user.role !== "ADMIN") {
      whereClause.userId = user.id;
    }
    if (
      status &&
      ["PENDING", "PAID", "CONFIRMED", "CANCELLED"].includes(status)
    ) {
      whereClause.status = status;
    }

    const rows = await prisma.booking.findMany({
      where: whereClause,
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
        destination: {
          select: {
            id: true,
            title: true,
            province: true,
            slug: true,
            duration: true,
            pricePerPax: true,
            imageUrl: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ bookings: rows.map(serializeBooking) });
  } catch (error) {
    console.error("GET /api/bookings error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data pemesanan." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu untuk melakukan pemesanan." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const destinationId = String(body.destination_id ?? "").trim();
    const travelDateRaw = String(body.travel_date ?? "").trim();
    const paxCount = Math.floor(Number(body.pax_count));
    const notes = body.notes ? String(body.notes).trim() : null;
    const paymentMethod = body.payment_method
      ? String(body.payment_method).trim()
      : "BCA Virtual Account";

    if (!destinationId || !travelDateRaw) {
      return NextResponse.json(
        { error: "Destinasi dan tanggal keberangkatan wajib dipilih." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(paxCount) || paxCount < 1 || paxCount > 50) {
      return NextResponse.json(
        { error: "Jumlah peserta harus antara 1 hingga 50 orang." },
        { status: 400 }
      );
    }

    const travelDate = new Date(travelDateRaw);
    if (Number.isNaN(travelDate.getTime())) {
      return NextResponse.json(
        { error: "Format tanggal keberangkatan tidak valid." },
        { status: 400 }
      );
    }

    const destination = await prisma.destination.findUnique({
      where: { id: destinationId },
    });
    if (!destination) {
      return NextResponse.json(
        { error: "Destinasi tidak ditemukan." },
        { status: 404 }
      );
    }

    let bookingCode = generateBookingCode();
    for (let i = 0; i < 4; i += 1) {
      const collision = await prisma.booking.findUnique({
        where: { bookingCode },
      });
      if (!collision) break;
      bookingCode = generateBookingCode();
    }

    // Server-side authoritative pricing calculation
    const totalPrice = destination.pricePerPax * paxCount;

    const created = await prisma.booking.create({
      data: {
        bookingCode,
        userId: user.id,
        destinationId: destination.id,
        travelDate,
        paxCount,
        totalPrice,
        notes,
        paymentMethod,
        status: "PENDING",
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
        destination: {
          select: {
            id: true,
            title: true,
            province: true,
            slug: true,
            duration: true,
            pricePerPax: true,
            imageUrl: true,
          },
        },
      },
    });

    return NextResponse.json(
      { booking: serializeBooking(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "Gagal membuat pemesanan baru." },
      { status: 500 }
    );
  }
}
