export type UserRole = "ADMIN" | "CUSTOMER";

export type BookingStatus = "PENDING" | "PAID" | "CONFIRMED" | "CANCELLED";

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface DestinationDTO {
  id: string;
  title: string;
  province: string;
  category: string;
  slug: string;
  description: string;
  duration: string;
  price_per_pax: number;
  facilities: string[];
  itinerary: ItineraryDay[];
  image_url: string;
  gallery_urls: string[];
  latitude: number;
  longitude: number;
  is_featured: boolean;
  created_at: string;
}

export interface BookingDTO {
  id: string;
  booking_code: string;
  user_id: string;
  destination_id: string;
  travel_date: string;
  pax_count: number;
  total_price: number;
  notes: string | null;
  payment_method: string;
  payment_proof_url: string | null;
  status: BookingStatus;
  created_at: string;
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  destination?: {
    id: string;
    title: string;
    province: string;
    slug: string;
    duration: string;
    price_per_pax: number;
    image_url: string;
  };
}

export interface PolaroidItem {
  url: string;
  caption: string;
}

export interface SiteSettingDTO {
  id: string;
  hero_title: string;
  hero_subtitle: string;
  hero_badge: string;
  hero_image: string;
  hero_destination_slug: string | null;
  featured_destination_id: string | null;
  featured_subtitle: string;
  featured_title: string;
  featured_description: string;
  featured_quote: string;
  polaroid_images: PolaroidItem[];
  video_url: string;
  video_thumbnail: string;
  video_quote: string;
  about_title: string;
  about_description: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
}
