import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [
      bookings,
      activeDestinationsCount,
      customerCount,
    ] = await Promise.all([
      prisma.booking.findMany({
        select: { status: true, totalPrice: true },
      }),
      prisma.destination.count(),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
    ]);

    const confirmedRevenue = bookings
      .filter((b) => b.status === "CONFIRMED")
      .reduce((acc, b) => acc + b.totalPrice, 0);

    const pendingVerificationCount = bookings.filter(
      (b) => b.status === "PAID"
    ).length;

    const pendingPaymentCount = bookings.filter(
      (b) => b.status === "PENDING"
    ).length;

    const confirmedBookingsCount = bookings.filter(
      (b) => b.status === "CONFIRMED"
    ).length;

    return NextResponse.json({
      stats: {
        total_revenue: confirmedRevenue,
        total_bookings: bookings.length,
        pending_verification: pendingVerificationCount,
        pending_payment: pendingPaymentCount,
        confirmed_bookings: confirmedBookingsCount,
        active_destinations: activeDestinationsCount,
        registered_customers: customerCount,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json(
      { error: "Gagal memuat statistik admin." },
      { status: 500 }
    );
  }
}
