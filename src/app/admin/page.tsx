import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  serializeBooking,
  serializeDestination,
  serializeSiteSetting,
  serializeUser,
} from "@/lib/serializers";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [destRows, bookingRows, settingRow, userRows] = await Promise.all([
    prisma.destination.findMany({
      orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
    }),
    prisma.booking.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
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
    prisma.siteSetting.findUnique({ where: { id: "main" } }),
    prisma.user.findMany({
      include: {
        _count: { select: { bookings: true, wishlists: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const bookings = bookingRows.map(serializeBooking);
  const destinations = destRows.map(serializeDestination);
  const customersCount = userRows.filter((u) => u.role === "CUSTOMER").length;

  const stats = {
    total_revenue: bookings
      .filter((b) => b.status === "CONFIRMED")
      .reduce((acc, b) => acc + b.total_price, 0),
    total_bookings: bookings.length,
    pending_verification: bookings.filter((b) => b.status === "PAID").length,
    pending_payment: bookings.filter((b) => b.status === "PENDING").length,
    confirmed_bookings: bookings.filter((b) => b.status === "CONFIRMED").length,
    active_destinations: destinations.length,
    registered_customers: customersCount,
  };

  const settings = settingRow
    ? serializeSiteSetting(settingRow)
    : {
        id: "main",
        hero_title: "Exploring Nature's Beauty, at Labuan Bajo.",
        hero_subtitle: "Curated Archipelago Expeditions.",
        hero_badge: "Nusa Tenggara Timur",
        hero_image: "/images/hero-labuan-bajo.jpg",
        hero_destination_slug: "labuan-bajo",
        featured_destination_id: destinations[0]?.id ?? null,
        featured_subtitle: "FEATURED DESTINATION",
        featured_title: "Labuan Bajo, Komodo, Manggarai Barat.",
        featured_description: "",
        featured_quote: "",
        polaroid_images: [],
        video_url: "",
        video_thumbnail: "/images/video-teaser-bg.jpg",
        video_quote: "",
        about_title: "Tentang HorizonEscape",
        about_description: "",
        contact_email: "concierge@horizonescape.id",
        contact_phone: "+62 812-9000-1122",
        contact_address: "Labuan Bajo, NTT",
      };

  const users = userRows.map((u) => ({
    ...serializeUser(u),
    booking_count: u._count.bookings,
    wishlist_count: u._count.wishlists,
  }));

  return (
    <AdminDashboardClient
      currentUser={user}
      initialStats={stats}
      initialDestinations={destinations}
      initialBookings={bookings}
      initialSettings={settings}
      initialUsers={users}
    />
  );
}
