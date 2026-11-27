import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeBooking, serializeDestination } from "@/lib/serializers";
import { CustomerDashboardClient } from "@/components/CustomerDashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [bookingRows, wishlistRows] = await Promise.all([
    prisma.booking.findMany({
      where: { userId: user.id },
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
    }),
    prisma.wishlist.findMany({
      where: { userId: user.id },
      include: { destination: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <CustomerDashboardClient
      initialUser={user}
      initialBookings={bookingRows.map(serializeBooking)}
      initialWishlists={wishlistRows.map((w) => ({
        id: w.id,
        destination_id: w.destinationId,
        destination: serializeDestination(w.destination),
      }))}
    />
  );
}
