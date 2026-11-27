import type { Booking, Destination, SiteSetting, User } from "@prisma/client";
import type {
  BookingDTO,
  BookingStatus,
  DestinationDTO,
  ItineraryDay,
  PolaroidItem,
  SiteSettingDTO,
  UserDTO,
  UserRole,
} from "@/types";

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function serializeUser(user: User): UserDTO {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatar_url: user.avatarUrl,
    role: (user.role === "ADMIN" ? "ADMIN" : "CUSTOMER") as UserRole,
    created_at: user.createdAt.toISOString(),
  };
}

export function serializeDestination(dest: Destination): DestinationDTO {
  return {
    id: dest.id,
    title: dest.title,
    province: dest.province,
    category: dest.category,
    slug: dest.slug,
    description: dest.description,
    duration: dest.duration,
    price_per_pax: dest.pricePerPax,
    facilities: safeJsonParse<string[]>(dest.facilities, []),
    itinerary: safeJsonParse<ItineraryDay[]>(dest.itinerary, []),
    image_url: dest.imageUrl,
    gallery_urls: safeJsonParse<string[]>(dest.galleryUrls, []),
    latitude: dest.latitude,
    longitude: dest.longitude,
    is_featured: dest.isFeatured,
    created_at: dest.createdAt.toISOString(),
  };
}

type BookingWithRelations = Booking & {
  user?: Pick<User, "id" | "name" | "email" | "phone"> | null;
  destination?: Pick<
    Destination,
    "id" | "title" | "province" | "slug" | "duration" | "pricePerPax" | "imageUrl"
  > | null;
};

export function serializeBooking(booking: BookingWithRelations): BookingDTO {
  return {
    id: booking.id,
    booking_code: booking.bookingCode,
    user_id: booking.userId,
    destination_id: booking.destinationId,
    travel_date: booking.travelDate.toISOString(),
    pax_count: booking.paxCount,
    total_price: booking.totalPrice,
    notes: booking.notes,
    payment_method: booking.paymentMethod,
    payment_proof_url: booking.paymentProofUrl,
    status: booking.status as BookingStatus,
    created_at: booking.createdAt.toISOString(),
    user: booking.user
      ? {
          id: booking.user.id,
          name: booking.user.name,
          email: booking.user.email,
          phone: booking.user.phone,
        }
      : undefined,
    destination: booking.destination
      ? {
          id: booking.destination.id,
          title: booking.destination.title,
          province: booking.destination.province,
          slug: booking.destination.slug,
          duration: booking.destination.duration,
          price_per_pax: booking.destination.pricePerPax,
          image_url: booking.destination.imageUrl,
        }
      : undefined,
  };
}

export function serializeSiteSetting(setting: SiteSetting): SiteSettingDTO {
  return {
    id: setting.id,
    hero_title: setting.heroTitle,
    hero_subtitle: setting.heroSubtitle,
    hero_badge: setting.heroBadge,
    hero_image: setting.heroImage,
    hero_destination_slug: setting.heroDestinationSlug,
    featured_destination_id: setting.featuredDestinationId,
    featured_subtitle: setting.featuredSubtitle,
    featured_title: setting.featuredTitle,
    featured_description: setting.featuredDescription,
    featured_quote: setting.featuredQuote,
    polaroid_images: safeJsonParse<PolaroidItem[]>(setting.polaroidImages, []),
    video_url: setting.videoUrl,
    video_thumbnail: setting.videoThumbnail,
    video_quote: setting.videoQuote,
    about_title: setting.aboutTitle,
    about_description: setting.aboutDescription,
    contact_email: setting.contactEmail,
    contact_phone: setting.contactPhone,
    contact_address: setting.contactAddress,
  };
}
