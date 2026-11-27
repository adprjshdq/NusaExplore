import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeBooking } from "@/lib/serializers";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const booking = await prisma.booking.findUnique({
      where: { id },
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

    if (!booking) {
      return NextResponse.json(
        { error: "Booking tidak ditemukan." },
        { status: 404 }
      );
    }

    if (user.role !== "ADMIN" && booking.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ booking: serializeBooking(booking) });
  } catch (error) {
    console.error("GET /api/bookings/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data booking." },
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

    const { id } = await context.params;
    const existing = await prisma.booking.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Booking tidak ditemukan." },
        { status: 404 }
      );
    }

    if (user.role !== "ADMIN" && existing.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const nextProofUrl =
      body.payment_proof_url !== undefined
        ? String(body.payment_proof_url).trim()
        : undefined;
    const nextPaymentMethod =
      body.payment_method !== undefined
        ? String(body.payment_method).trim()
        : undefined;
    const requestedStatus = body.status
      ? String(body.status).trim().toUpperCase()
      : undefined;

    if (user.role !== "ADMIN") {
      // Customer transitions
      if (requestedStatus === "CONFIRMED") {
        return NextResponse.json(
          { error: "Hanya Admin yang dapat mengonfirmasi pembayaran." },
          { status: 403 }
        );
      }

      if (requestedStatus === "CANCELLED") {
        if (existing.status === "CONFIRMED") {
          return NextResponse.json(
            {
              error:
                "Pesanan yang sudah Confirmed tidak dapat dibatalkan langsung. Hubungi admin.",
            },
            { status: 400 }
          );
        }
        const cancelled = await prisma.booking.update({
          where: { id },
          data: { status: "CANCELLED" },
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
        return NextResponse.json({ booking: serializeBooking(cancelled) });
      }

      if (!nextProofUrl) {
        return NextResponse.json(
          { error: "URL atau file bukti pembayaran wajib disertakan." },
          { status: 400 }
        );
      }

      if (existing.status === "CANCELLED") {
        return NextResponse.json(
          { error: "Pesanan sudah dibatalkan." },
          { status: 400 }
        );
      }

      const paid = await prisma.booking.update({
        where: { id },
        data: {
          paymentProofUrl: nextProofUrl,
          paymentMethod: nextPaymentMethod ?? existing.paymentMethod,
          status: existing.status === "CONFIRMED" ? "CONFIRMED" : "PAID",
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

      return NextResponse.json({ booking: serializeBooking(paid) });
    }

    // Admin transitions
    const allowedStatuses = ["PENDING", "PAID", "CONFIRMED", "CANCELLED"];
    if (requestedStatus && !allowedStatuses.includes(requestedStatus)) {
      return NextResponse.json(
        { error: "Status pesanan tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: requestedStatus ?? existing.status,
        paymentProofUrl:
          nextProofUrl !== undefined ? nextProofUrl : existing.paymentProofUrl,
        paymentMethod:
          nextPaymentMethod !== undefined
            ? nextPaymentMethod
            : existing.paymentMethod,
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

    return NextResponse.json({ booking: serializeBooking(updated) });
  } catch (error) {
    console.error("PATCH /api/bookings/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan." },
      { status: 500 }
    );
  }
}
