import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding HorizonEscape database...");

  const adminPasswordHash = await bcrypt.hash("admin123", 10);
  const customerPasswordHash = await bcrypt.hash("user123", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@travel.com" },
    update: {
      name: "Ardian Pratama",
      role: "ADMIN",
      phone: "081290001122",
      passwordHash: adminPasswordHash,
    },
    create: {
      name: "Ardian Pratama",
      email: "admin@travel.com",
      passwordHash: adminPasswordHash,
      phone: "081290001122",
      role: "ADMIN",
    },
  });

  const customerUser = await prisma.user.upsert({
    where: { email: "user@travel.com" },
    update: {
      name: "Nadia Kusuma",
      role: "CUSTOMER",
      phone: "081344556677",
      passwordHash: customerPasswordHash,
    },
    create: {
      name: "Nadia Kusuma",
      email: "user@travel.com",
      passwordHash: customerPasswordHash,
      phone: "081344556677",
      role: "CUSTOMER",
    },
  });

  const destinationsData = [
    {
      title: "Labuan Bajo",
      province: "Nusa Tenggara Timur",
      category: "Islands & Marine",
      slug: "labuan-bajo",
      description:
        "Gerbang utama menuju Taman Nasional Komodo. Nikmati pelayaran kapal Phinisi tradisional melintasi gugusan pulau vulkanik, snorkeling di perairan sejernih kristal, hingga menyaksikan matahari terbenam keemasan di Teluk Labuan Bajo.",
      duration: "4 Days 3 Nights",
      pricePerPax: 4850000,
      facilities: JSON.stringify([
        "Liveaboard Phinisi Cabin AC",
        "Makan 3x Sehari & Snack Laut",
        "Peralatan Snorkeling & Life Jacket",
        "Tiket Masuk Taman Nasional Komodo",
        "Dokumentasi Drone & Underwater",
        "Antar-Jemput Bandara Komodo",
      ]),
      itinerary: JSON.stringify([
        {
          day: 1,
          title: "Kedatangan & Sunset Pulau Kalong",
          description:
            "Penjemputan di Bandara Komodo, check-in kapal Phinisi di Pelabuhan Labuan Bajo, berlayar menuju Pulau Kelor untuk trekking ringan dan menikmati senja kelelawar di Pulau Kalong.",
        },
        {
          day: 2,
          title: "Sunrise Pulau Padar, Pink Beach & Pulau Komodo",
          description:
            "Mendaki puncak Pulau Padar saat fajar, bersantai di pasir merah muda Pink Beach, trekking bersama ranger di Pulau Komodo, lalu berenang bersama pari manta di Manta Point.",
        },
        {
          day: 3,
          title: "Taka Makassar & Pulau Kanawa",
          description:
            "Berfoto di pulau pasir timbul Taka Makassar, snorkeling di terumbu karang Pulau Kanawa, dan kembali bersandar menuju dermaga Labuan Bajo.",
        },
        {
          day: 4,
          title: "Bukit Sylvia & Kepulangan",
          description:
            "Menikmati pagi di Bukit Sylvia sambil berburu oleh-oleh khas Flores sebelum pengantaran kembali menuju bandara.",
        },
      ]),
      imageUrl: "/images/hero-labuan-bajo.jpg",
      galleryUrls: JSON.stringify([
        "/images/hero-labuan-bajo.jpg",
        "/images/polaroid-1.jpg",
        "/images/polaroid-2.jpg",
        "/images/polaroid-3.jpg",
        "/images/gallery-komodo.jpg",
      ]),
      latitude: -8.4964,
      longitude: 119.8877,
      isFeatured: true,
    },
    {
      title: "Pulau Lombok",
      province: "Nusa Tenggara Barat",
      category: "Mountains & Highlands",
      slug: "pulau-lombok",
      description:
        "Perpaduan memukau antara teluk berpasir putih di pesisir selatan, desa adat Sasak yang autentik, air terjun sejuk di kaki Gunung Rinjani, serta panorama senja yang menghadap ke tiga Gili yang ikonik.",
      duration: "3 Days 2 Nights",
      pricePerPax: 3650000,
      facilities: JSON.stringify([
        "Boutique Resort Bintang 4 (2 Malam)",
        "Private Car AC & Driver Berpengalaman",
        "Sarapan Harian & Makan Siang Khas Sasak",
        "Local Tour Guide Bersertifikat",
        "Tiket Masuk Wisata & Air Terjun",
      ]),
      itinerary: JSON.stringify([
        {
          day: 1,
          title: "Desa Adat Sade, Pantai Kuta Mandalika & Tanjung Aan",
          description:
            "Eksplorasi arsitektur tradisional Suku Sasak di Desa Sade, makan siang hidangan Ayam Taliwang, lalu menikmati panorama Bukit Merese saat matahari terbenam.",
        },
        {
          day: 2,
          title: "Sembalun Valley & Air Terjun Tiu Kelep",
          description:
            "Perjalanan menuju dataran tinggi Sembalun di lereng Gunung Rinjani, dilanjutkan menyusuri hutan tropis menuju Air Terjun Sendang Gile dan Tiu Kelep.",
        },
        {
          day: 3,
          title: "Malimbu Cliff & Oleh-Oleh Mataram",
          description:
            "Berhenti di Tebing Malimbu dengan latar siluet Gunung Agung dan Gili, sebelum transfer menuju Bandara Internasional Lombok.",
        },
      ]),
      imageUrl: "/images/dest-lombok.jpg",
      galleryUrls: JSON.stringify([
        "/images/dest-lombok.jpg",
        "/images/dest-gili-trawangan.jpg",
        "/images/video-teaser-bg.jpg",
      ]),
      latitude: -8.65,
      longitude: 116.3249,
      isFeatured: true,
    },
    {
      title: "Kabupaten Raja Ampat",
      province: "Papua Barat Daya",
      category: "Islands & Marine",
      slug: "kabupaten-raja-ampat",
      description:
        "Surga keanekaragaman hayati laut terbaik di dunia. Gugusan pulau karst hijau zamrud di Piaynemo dan Wayag, laguna biru pirus yang tenang, serta terumbu karang utuh di jantung Segitiga Karang Dunia.",
      duration: "5 Days 4 Nights",
      pricePerPax: 8900000,
      facilities: JSON.stringify([
        "Eco-Resort Waterfront Cottage (4 Malam)",
        "Fast Boat Charter Antar-Pulau",
        "PIN Konservasi Raja Ampat",
        "Peralatan Snorkeling & Guide Lokal Papua",
        "Full-Board Meals & Refreshment",
      ]),
      itinerary: JSON.stringify([
        {
          day: 1,
          title: "Sorong - Waisai & Sunset Dermaga",
          description:
            "Penjemputan di Bandara Domine Eduard Osok Sorong, penyeberangan kapal cepat menuju Waisai, check-in resort tepi laut dan waktu santai.",
        },
        {
          day: 2,
          title: "Puncak Piaynemo & Telaga Bintang",
          description:
            "Mendaki tangga kayu menuju viewpoint ikonik Piaynemo, berfoto di laguna berbentuk bintang Telaga Bintang, dan snorkeling di Yenbuba Jetty.",
        },
        {
          day: 3,
          title: "Pasir Timbul Mansuar & Desa Wisata Arborek",
          description:
            "Berjalan di hamparan pasir putih tengah laut, menyelam bersama gerombolan ikan karang di bawah dermaga Arborek, dan berinteraksi dengan pengrajin anyaman lokal.",
        },
        {
          day: 4,
          title: "Kali Biru Warsambin & Friwen Wall",
          description:
            "Menyusuri sungai berair biru jernih di pedalaman hutan Waigeo dan menikmati wall snorkeling spektakuler di Friwen.",
        },
        {
          day: 5,
          title: "Kembali ke Sorong",
          description:
            "Sarapan tepi pantai, penyeberangan kembali ke Pelabuhan Sorong, dan pengantaran ke bandara.",
        },
      ]),
      imageUrl: "/images/dest-raja-ampat.jpg",
      galleryUrls: JSON.stringify([
        "/images/dest-raja-ampat.jpg",
        "/images/gallery-raja-ampat-2.jpg",
        "/images/video-teaser-bg.jpg",
      ]),
      latitude: -0.2333,
      longitude: 130.5167,
      isFeatured: true,
    },
    {
      title: "Waerebo Village",
      province: "Nusa Tenggara Timur",
      category: "Culture & Heritage",
      slug: "waerebo-village",
      description:
        "Desa adat di atas awan pada ketinggian 1.200 mdpl di Manggarai, Flores. Terkenal dengan tujuh rumah adat kerucut Mbaru Niang warisan budaya UNESCO yang dikelilingi lembah hutan hujan berkabut.",
      duration: "3 Days 2 Nights",
      pricePerPax: 2950000,
      facilities: JSON.stringify([
        "Menginap di Rumah Adat Mbaru Niang (1 Malam) & Hotel Ruteng",
        "Transportasi 4WD dari Labuan Bajo - Denge",
        "Porter & Pemandu Trekking Lokal Manggarai",
        "Upacara Adat Penyambutan Waelu'u",
        "Kopi Arabika Flores & Makan Tradisional",
      ]),
      itinerary: JSON.stringify([
        {
          day: 1,
          title: "Labuan Bajo menuju Desa Denge & Sawah Jaring Laba-Laba",
          description:
            "Perjalanan darat melintasi perbukitan Flores singgah di persawahan tradisional Lingko Cancar sebelum bermalam di pintu gerbang Denge.",
        },
        {
          day: 2,
          title: "Trekking Hutan Pegunungan & Kehidupan di Waerebo",
          description:
            "Pendakian 3 jam menembus hutan tropis yang asri, upacara adat penyambutan oleh tetua desa, menikmati kopi Flores hangat, dan bermalam di bawah atap Mbaru Niang.",
        },
        {
          day: 3,
          title: "Kabut Pagi Lembah Waerebo & Kembali",
          description:
            "Mengabadikan suasana kabut pagi yang menyelimuti tujuh rumah kerucut, turun menuju Denge, dan kembali menuju Labuan Bajo.",
        },
      ]),
      imageUrl: "/images/dest-waerebo.jpg",
      galleryUrls: JSON.stringify([
        "/images/dest-waerebo.jpg",
        "/images/gallery-waerebo-huts.jpg",
        "/images/polaroid-2.jpg",
      ]),
      latitude: -8.7694,
      longitude: 120.2839,
      isFeatured: true,
    },
    {
      title: "Gili Trawangan",
      province: "Nusa Tenggara Barat",
      category: "Beaches & Diving",
      slug: "gili-trawangan",
      description:
        "Pulau bebas kendaraan bermotor dengan atmosfer santai, air laut jernih berwarna biru pirus, jalur bersepeda tepi pantai, serta spot snorkeling bersama penyu hijau di perairan Gili Meno dan Gili Air.",
      duration: "3 Days 2 Nights",
      pricePerPax: 2450000,
      facilities: JSON.stringify([
        "Beachfront Villa / Boutique Hotel (2 Malam)",
        "Tiket Speedboat PP Bali / Bangsal Lombok",
        "Private Snorkeling 3 Gili & Glass Bottom Boat",
        "Sewa Sepeda Sepanjang Menginap",
        "Dokumentasi GoPro Underwater",
      ]),
      itinerary: JSON.stringify([
        {
          day: 1,
          title: "Check-in Pulau & Sunset Ayunan Tepi Pantai",
          description:
            "Tiba di Pelabuhan Gili Trawangan, naik cidomo menuju penginapan, bersepeda mengelilingi pulau hingga momen sunset di sisi barat pulau.",
        },
        {
          day: 2,
          title: "Island Hopping & Snorkeling 3 Gili",
          description:
            "Berlayar mengunjungi patung bawah laut Nest di Gili Meno, berenang bersama penyu di Turtle Point, dan bersantai di pantai pasir putih Gili Air.",
        },
        {
          day: 3,
          title: "Morning Sunrise Yoga & Kepulangan",
          description:
            "Menikmati sarapan tepi laut dengan latar Gunung Rinjani sebelum penyeberangan speedboat kembali.",
        },
      ]),
      imageUrl: "/images/dest-gili-trawangan.jpg",
      galleryUrls: JSON.stringify([
        "/images/dest-gili-trawangan.jpg",
        "/images/dest-lombok.jpg",
        "/images/video-teaser-bg.jpg",
      ]),
      latitude: -8.3483,
      longitude: 116.0384,
      isFeatured: true,
    },
    {
      title: "Pulau Padar",
      province: "Nusa Tenggara Timur",
      category: "Islands & Marine",
      slug: "pulau-padar",
      description:
        "Ikon lanskap paling fotogenik di Nusantara. Dari puncak perbukitan Pulau Padar, mata dimanjakan oleh tiga teluk melengkung sempurna dengan warna pasir putih, merah muda, dan hitam vulkanik.",
      duration: "2 Days 1 Night",
      pricePerPax: 3250000,
      facilities: JSON.stringify([
        "Speedboat Eksklusif & Cabin Boat 1 Malam",
        "Guide Pendakian Sunrise Pulau Padar",
        "Tiket Kawasan Taman Nasional Komodo",
        "Peralatan Snorkeling & Makan Lengkap",
        "Fotografer Trip & Drone Aerial",
      ]),
      itinerary: JSON.stringify([
        {
          day: 1,
          title: "Pelayaran Pulau Padar & Golden Hour Ridge",
          description:
            "Berangkat pagi dari Labuan Bajo, eksplorasi pantai tersembunyi di sekitar Padar, dan pendakian sore menyaksikan gradasi cahaya senja di atas tiga teluk.",
        },
        {
          day: 2,
          title: "Sunrise Puncak Padar & Siaba Turtle Spot",
          description:
            "Trekking fajar menuju viewpoint utama Pulau Padar, snorkeling di Pulau Siaba bersama penyu laut, lalu kembali ke pelabuhan Labuan Bajo.",
        },
      ]),
      imageUrl: "/images/dest-pulau-padar.jpg",
      galleryUrls: JSON.stringify([
        "/images/dest-pulau-padar.jpg",
        "/images/gallery-padar-2.jpg",
        "/images/video-teaser-bg.jpg",
      ]),
      latitude: -8.6472,
      longitude: 119.5789,
      isFeatured: true,
    },
    {
      title: "Pantai Merah",
      province: "Nusa Tenggara Timur",
      category: "Beaches & Diving",
      slug: "pantai-merah",
      description:
        "Salah satu dari sedikit pantai berpasir merah muda alami di dunia. Warna merah lembut berasal dari serpihan koral merah mikroskopis yang berpadu harmonis dengan air laut pirus sebening kaca.",
      duration: "2 Days 1 Night",
      pricePerPax: 2750000,
      facilities: JSON.stringify([
        "Full-Day Speedboat & Penginapan Labuan Bajo",
        "Peralatan Snorkeling Premium",
        "Makan Siang Beach Picnic & Air Mineral",
        "Tiket Wisata & Pemandu Lokal",
        "Foto Aerial Pantai Merah",
      ]),
      itinerary: JSON.stringify([
        {
          day: 1,
          title: "Pink Beach Komodo & Taman Karang Dangkal",
          description:
            "Pelayaran cepat menuju Pantai Merah, berenang dan snorkeling di tepian karang sehat berwarna-warni, serta bersantai di atas hamparan pasir merah muda.",
        },
        {
          day: 2,
          title: "Pulau Rinca / Komodo & Pulau Bidadari",
          description:
            "Mengamati komodo di habitat aslinya, dilanjutkan snorkeling santai di Pulau Bidadari sebelum kembali ke hotel.",
        },
      ]),
      imageUrl: "/images/dest-pantai-merah.jpg",
      galleryUrls: JSON.stringify([
        "/images/dest-pantai-merah.jpg",
        "/images/dest-pulau-padar.jpg",
        "/images/polaroid-3.jpg",
      ]),
      latitude: -8.6012,
      longitude: 119.5194,
      isFeatured: true,
    },
  ];

  const createdDestinations: Record<string, { id: string; pricePerPax: number }> =
    {};

  for (const d of destinationsData) {
    const dest = await prisma.destination.upsert({
      where: { slug: d.slug },
      update: d,
      create: d,
    });
    createdDestinations[d.slug] = { id: dest.id, pricePerPax: dest.pricePerPax };
  }

  const labuanBajoId = createdDestinations["labuan-bajo"]?.id ?? null;

  await prisma.siteSetting.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      heroBadge: "Nusa Tenggara Timur",
      heroTitle: "Exploring Nature's Beauty, at Labuan Bajo.",
      heroSubtitle:
        "Curated Archipelago Expeditions — Sail across turquoise Komodo bays, trek volcanic savannah ridges, and uncover Indonesia's untouched islands with local experts.",
      heroImage: "/images/hero-labuan-bajo.jpg",
      heroDestinationSlug: "labuan-bajo",
      featuredDestinationId: labuanBajoId,
      featuredSubtitle: "FEATURED DESTINATION",
      featuredTitle: "Labuan Bajo, Komodo, Manggarai Barat.",
      featuredDescription:
        "Terletak di ujung barat Pulau Flores, Labuan Bajo telah bertransformasi dari desa nelayan yang tenang menjadi gerbang pelayaran paling memukau di Indonesia Timur. Dari panorama tiga teluk Pulau Padar, pasir merah muda Pink Beach, hingga perairan penuh pari manta, setiap sudutnya menawarkan keajaiban alam yang autentik.",
      featuredQuote:
        "“Bepergian ke timur Nusantara bukan sekadar mengisi galeri foto, melainkan memberi ruang bagi laut, angin, dan budaya lokal untuk mengubah cara kita memandang dunia.”",
      polaroidImages: JSON.stringify([
        {
          url: "/images/polaroid-1.jpg",
          caption: "Phinisi Sail, Komodo Bay",
        },
        {
          url: "/images/polaroid-2.jpg",
          caption: "Golden Ridge, Flores",
        },
        {
          url: "/images/polaroid-3.jpg",
          caption: "Turquoise Cove, Bajo",
        },
      ]),
      videoUrl: "https://www.youtube.com/watch?v=kQIri35Yjds",
      videoThumbnail: "/images/video-teaser-bg.jpg",
      videoQuote:
        "“Di antara ribuan pulau khatulistiwa, ketenangan sejati selalu ditemukan di tempat daratan bertemu cakrawala biru.”",
      aboutTitle: "Tentang HorizonEscape",
      aboutDescription:
        "HorizonEscape adalah platform kurasi ekspedisi wisata alam dan budaya Indonesia yang menghubungkan traveler dengan operator lokal terpercaya di Flores, Lombok, hingga Raja Ampat. Setiap paket dirancang dengan standar keselamatan tinggi, transparansi biaya, dan komitmen pelestarian ekosistem laut serta masyarakat adat setempat.",
      contactEmail: "concierge@horizonescape.id",
      contactPhone: "+62 812-9000-1122",
      contactAddress:
        "Jl. Soekarno Hatta No. 88, Labuan Bajo, Manggarai Barat, Nusa Tenggara Timur 86763",
    },
  });

  // Seed sample bookings so both Customer Dashboard and Admin Dashboard immediately work end-to-end
  const padar = createdDestinations["pulau-padar"];
  const labuan = createdDestinations["labuan-bajo"];

  if (labuan) {
    await prisma.booking.upsert({
      where: { bookingCode: "NX-2026-LB01" },
      update: {},
      create: {
        bookingCode: "NX-2026-LB01",
        userId: customerUser.id,
        destinationId: labuan.id,
        travelDate: new Date("2026-12-18T00:00:00.000Z"),
        paxCount: 2,
        totalPrice: labuan.pricePerPax * 2,
        notes: "Kabin kapal dengan pemandangan laut, request makanan halal.",
        paymentMethod: "BCA Virtual Account",
        paymentProofUrl: "/images/polaroid-1.jpg",
        status: "CONFIRMED",
      },
    });
  }

  if (padar) {
    await prisma.booking.upsert({
      where: { bookingCode: "NX-2026-PD02" },
      update: {},
      create: {
        bookingCode: "NX-2026-PD02",
        userId: customerUser.id,
        destinationId: padar.id,
        travelDate: new Date("2027-01-10T00:00:00.000Z"),
        paxCount: 3,
        totalPrice: padar.pricePerPax * 3,
        notes: "Berangkat pagi untuk sunrise trekking.",
        paymentMethod: "QRIS HorizonEscape",
        paymentProofUrl: "/images/dest-pulau-padar.jpg",
        status: "PAID",
      },
    });
  }

  if (createdDestinations["kabupaten-raja-ampat"]) {
    await prisma.wishlist.upsert({
      where: {
        userId_destinationId: {
          userId: customerUser.id,
          destinationId: createdDestinations["kabupaten-raja-ampat"].id,
        },
      },
      update: {},
      create: {
        userId: customerUser.id,
        destinationId: createdDestinations["kabupaten-raja-ampat"].id,
      },
    });
  }

  console.log("Seed completed:", {
    admin: adminUser.email,
    customer: customerUser.email,
    destinations: Object.keys(createdDestinations).length,
  });
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
