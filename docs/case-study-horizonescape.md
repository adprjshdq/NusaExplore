# HorizonEscape — Case Study

## Ringkasan Proyek

**HorizonEscape** adalah platform web untuk menemukan, membandingkan, dan memesan paket wisata kepulauan Indonesia — mulai dari Labuan Bajo/Komodo, Lombok, Raja Ampat, hingga Waerebo. Fokusnya bukan sekadar menjadi katalog destinasi, tetapi menyatukan seluruh alur transaksi dalam satu tempat:

**eksplorasi destinasi → pilih tanggal & jumlah peserta → pemesanan → unggah bukti pembayaran → verifikasi admin → e-ticket siap cetak.**

| | |
|---|---|
| **Nama produk** | HorizonEscape |
| **Jenis** | Web app pemesanan paket wisata (responsive) |
| **Peran** | Full-stack Developer (end-to-end) |
| **Timeline** | [isi durasi, contoh: 4–6 minggu] |
| **Stack utama** | Next.js 16, React 19, TypeScript, Tailwind CSS v4, Prisma, SQLite, Zustand, Leaflet |
| **Status** | Functional prototype / portfolio project [sesuaikan] |

> **Satu kalimat:** HorizonEscape dibuat untuk memindahkan proses pemesanan paket wisata dari DM dan chat yang tersebar ke satu alur digital yang transparan, aman, dan bisa dilacak oleh traveler maupun admin.

---

## Latar Belakang

Paket wisata kepulauan di Indonesia umumnya dipasarkan lewat Instagram, TikTok, atau WhatsApp. Calon traveler melihat foto dan video yang menarik, lalu harus menghubungi admin untuk menanyakan harga, ketersediaan tanggal, fasilitas, dan cara pembayaran. Prosesnya sering terasa seperti ini:

- Informasi tersebar di banyak postingan dan highlight.
- Harga masih berupa "mulai dari", total akhir baru diketahui setelah chat.
- Ketersediaan tanggal dan kuota tidak terlihat jelas.
- Pembayaran dilakukan lewat transfer manual, lalu bukti transfer dikirim ke chat.
- Status pesanan tidak transparan — traveler harus bertanya lagi.
- Admin merekap pesanan di spreadsheet dan memverifikasi bukti bayar satu per satu.
- Mengubah konten halaman utama butuh bantuan developer.

Dari sisi bisnis, operator lokal butuh etalase digital yang terlihat profesional dan back office sederhana, tanpa harus membangun sistem sendiri. Dari sisi traveler, yang dibutuhkan bukan sekadar galeri foto, melainkan **kepastian**: harga total, status pesanan, dan tiket yang bisa dipegang.

### Problem Statement

> Bagaimana merancang platform yang memudahkan traveler menemukan paket wisata, mengetahui harga total sejak awal, memesan tanpa bolak-balik chat, dan mendapatkan e-ticket — sementara admin dapat mengelola destinasi, memverifikasi pembayaran, dan mengubah konten landing page dalam satu dashboard?

### Tujuan

1. **Mempercepat discovery** — pencarian, filter provinsi/kategori, dan peta interaktif.
2. **Transparansi harga** — total dihitung otomatis dari harga per pax × jumlah peserta.
3. **Booking mandiri** — traveler memilih tanggal, jumlah peserta, metode pembayaran, dan mengunggah bukti bayar.
4. **Status yang jelas** — `PENDING → PAID → CONFIRMED / CANCELLED`, terlihat oleh traveler dan admin.
5. **Operasional admin mandiri** — verifikasi pembayaran, CRUD destinasi, CMS landing page, dan daftar pengguna.
6. **Mobile-first** — mayoritas traveler mengakses dari ponsel.

### Success Criteria

Karena ini proyek portfolio, target keberhasilan saya rumuskan secara kualitatif:

- Traveler bisa menyelesaikan booking tanpa berpindah ke WhatsApp.
- Tidak ada perhitungan harga dari client yang dipercaya begitu saja oleh server.
- Admin bisa memverifikasi pembayaran dan mengelola konten tanpa menyentuh kode.
- Halaman tetap nyaman digunakan di layar kecil, termasuk tabel dan modal.
- E-ticket bisa dicetak atau disimpan sebagai PDF.

---

## Peran Saya

Pada proyek ini saya berperan sebagai **Full-stack Developer end-to-end**. Saya mengerjakan:

- Merumuskan alur pengguna dan struktur informasi.
- Merancang model data dan relasi antar entitas.
- Membangun API, autentikasi, dan otorisasi berbasis role.
- Mengimplementasikan landing page, modal booking, dashboard customer, dan admin studio.
- Menangani upload media, validasi file, dan penyajian file.
- Mengerjakan responsive layout, empty state, error handling, dan QA manual.
- Menyusun seed data untuk demo dan pengujian alur.

> Jika proyek ini dikerjakan dalam tim, bagian ini bisa disesuaikan dengan pembagian tugas yang sebenarnya.

---

## Stack yang Digunakan & Alasannya

| Teknologi | Digunakan untuk | Alasan pemilihan |
|---|---|---|
| **Next.js 16 (App Router)** | Routing, server components, API route handlers | Satu codebase untuk frontend dan backend; server component mempercepat initial load karena data landing page diambil langsung dari database; route handler cukup untuk kebutuhan API proyek ini. |
| **React 19 + TypeScript** | UI interaktif | TypeScript membuat kontrak data (DTO) antara API dan UI lebih aman, sehingga kesalahan seperti salah nama field atau tipe data lebih cepat terdeteksi. |
| **Tailwind CSS v4** | Styling dan design system | Iterasi UI cepat, konsistensi spacing/warna terjaga, dan utility responsive memudahkan pendekatan mobile-first. |
| **Prisma ORM + SQLite** | Modeling dan akses database | Schema Prisma berfungsi sebagai dokumentasi data dan menghasilkan query yang type-safe. SQLite dipilih agar proyek mudah dijalankan tanpa konfigurasi server; untuk produksi dapat dimigrasikan ke PostgreSQL. |
| **Zustand** | State global | Kebutuhan state tidak terlalu kompleks (user, wishlist, modal, toast). Zustand lebih ringan dan minim boilerplate dibanding Redux, serta menghindari prop drilling. |
| **jose (JWT) + bcryptjs** | Autentikasi | Password di-hash dengan bcrypt; sesi disimpan sebagai JWT di cookie `httpOnly`, sehingga tidak dapat dibaca JavaScript di browser. Tidak perlu layanan auth eksternal untuk skala proyek ini. |
| **Leaflet + OpenStreetMap/CARTO** | Peta interaktif | Tidak memerlukan API key atau billing seperti Google Maps, tetap ringan, dan mendukung custom marker serta popup. |
| **Framer Motion** | Animasi dan transisi | Memberi kesan premium pada brand travel melalui transisi modal, scroll reveal, dan micro-interaction — tanpa harus menulis animasi CSS dari nol. |
| **lucide-react** | Ikon | Konsisten, ringan, dan mudah disesuaikan ukurannya. |
| **next/font** | Tipografi | Plus Jakarta Sans untuk UI dan Playfair Display untuk aksen editorial; font dioptimalkan otomatis sehingga mengurangi layout shift. |
| **Route handler + filesystem** | Upload media | Menghindari ketergantungan cloud pada tahap MVP. Folder, ekstensi, ukuran, dan path divalidasi; nantinya mudah diganti ke S3/Cloudinary. |

---

## Arsitektur & Alur

### Lapisan aplikasi

- **Server Components** mengambil data awal langsung dari Prisma, misalnya daftar destinasi dan site settings untuk landing page.
- **Client Components** menangani interaksi: filter, modal, booking form, upload, dashboard, dan peta.
- **API Route Handlers** menangani operasi tulis dan data yang bergantung pada sesi: auth, bookings, wishlists, destinations, upload, site settings, dan statistik admin.
- **Serializer** menormalkan data database menjadi DTO yang konsisten untuk frontend, termasuk mengubah field JSON string menjadi array bertipe.
- **Zustand** menyimpan state lintas komponen: user, wishlist, modal aktif, dan toast.

### Alur traveler

```text
Landing Page
  → Explore (search / filter provinsi & kategori / peta)
  → Detail paket (galeri, fasilitas, itinerary)
  → Pilih tanggal, jumlah pax, metode pembayaran
  → Login / Register (jika belum punya akun)
  → Booking dibuat (PENDING)
  → Upload bukti pembayaran
  → Status menjadi PAID (menunggu verifikasi)
  → Admin mengonfirmasi
  → CONFIRMED
  → E-Ticket dapat dilihat, dicetak, atau disimpan sebagai PDF
```

### Alur admin

```text
Login
  → Overview (pendapatan confirmed, total booking, antrean verifikasi)
  → Verifikasi pembayaran (lihat bukti → Confirm / Reject)
  → Kelola destinasi (tambah, edit, hapus, upload media)
  → CMS landing page (hero, featured, polaroid, video teaser)
  → Daftar pengguna (role, jumlah booking, wishlist)
```

### Model data inti

- **User** — role `ADMIN` / `CUSTOMER`, profil, password hash.
- **Destination** — judul, provinsi, kategori, slug, deskripsi, durasi, harga per pax, fasilitas, itinerary, galeri, koordinat, status featured.
- **Booking** — kode booking, user, destinasi, tanggal keberangkatan, jumlah pax, total harga, metode pembayaran, bukti bayar, status.
- **Wishlist** — relasi unik user–destinasi.
- **SiteSetting** — konten landing page yang dapat diedit admin.

---

## Fitur Utama

### 1. Landing page & discovery

- Hero editorial dengan badge lokasi, headline, dan CTA.
- Featured destination dengan kolase polaroid dan kutipan perjalanan.
- Video teaser yang mendukung URL YouTube (termasuk Shorts) dan file MP4.
- Pencarian destinasi serta filter provinsi dan kategori.
- Kartu destinasi dengan harga per pax, durasi, dan tombol wishlist.
- Galeri masonry dengan lightbox.
- Peta interaktif Leaflet: marker kustom, popup berisi foto/harga, dan tombol langsung ke detail paket.
- Navigasi responsif: top nav di desktop, bottom nav di mobile.
- Toast notification untuk feedback aksi.

### 2. Detail paket & booking

- Modal detail dengan dua tab: **Overview & Itinerary** dan **Book Paket Trip**.
- Galeri foto, fasilitas, itinerary per hari, durasi, dan harga.
- Form booking: tanggal keberangkatan, stepper jumlah peserta (1–50), metode pembayaran (BCA VA, Mandiri VA, QRIS), dan catatan khusus.
- Ringkasan harga otomatis dan total pembayaran.
- Jika belum login, user diarahkan ke auth modal; setelah berhasil login, modal kembali ke tab booking tanpa kehilangan konteks.
- Setelah booking dibuat, user langsung mendapat kode booking dan instruksi pembayaran.
- Upload bukti pembayaran (JPG, PNG, WEBP, PDF; maksimal 10 MB).

### 3. Dashboard customer

- Ringkasan total trip, booking confirmed, dan wishlist.
- Daftar pesanan dengan filter status.
- Upload ulang bukti pembayaran untuk pesanan `PENDING`.
- Pembatalan pesanan yang belum dikonfirmasi.
- Lihat e-ticket untuk pesanan `CONFIRMED`.
- Kelola wishlist.
- Edit profil: nama, nomor WhatsApp, foto avatar, dan password.

### 4. E-Ticket

- Tampilan boarding pass/invoice dengan kode booking, data traveler, destinasi, tanggal, jumlah pax, metode pembayaran, dan total.
- Tombol **Cetak / Simpan PDF** dengan CSS khusus print.
- Area QR dan kode booking untuk kebutuhan check-in.

### 5. Admin studio

- **Overview:** pendapatan dari booking confirmed, total booking, antrean verifikasi, pending payment, jumlah destinasi, dan pelanggan terdaftar.
- **Antrean verifikasi:** melihat bukti pembayaran lalu Confirm atau Reject.
- **CRUD destinasi:** form lengkap untuk judul, provinsi, kategori, slug, deskripsi, durasi, harga, fasilitas, itinerary, gambar utama, galeri, koordinat, dan status featured.
- **Manajemen booking:** filter status, tampilan tabel di desktop dan card list di mobile, preview bukti bayar, serta akses e-ticket.
- **CMS landing page:** mengubah hero, featured destination, polaroid, dan video teaser beserta upload media.
- **Manajemen pengguna:** role, kontak, jumlah booking, jumlah wishlist, dan tanggal registrasi.

### 6. Autentikasi & keamanan

- Register dan login dengan validasi input.
- Password di-hash menggunakan bcrypt.
- Sesi JWT 7 hari di cookie `httpOnly`, `sameSite=lax`, dan `secure` saat HTTPS.
- Otorisasi berbasis role di setiap route yang membutuhkan.
- Pengecekan kepemilikan data: customer hanya dapat mengakses booking miliknya.
- Upload dibatasi berdasarkan folder, ekstensi, ukuran, dan sanitasi path.

---

## Yang Saya Kerjakan

Secara garis besar, pekerjaan saya mencakup:

1. **Product & data design** — menentukan entitas, relasi, status booking, dan kontrak DTO.
2. **Backend** — membangun endpoint auth, destinations, bookings, wishlists, upload, site settings, users, dan admin stats.
3. **Auth & authorization** — implementasi hash password, JWT cookie, session helper, role guard, dan ownership guard.
4. **Booking engine** — validasi input, kalkulasi harga di server, pembuatan kode booking unik, dan transisi status.
5. **Public UI** — landing page, filter, modal detail, form booking, peta, galeri, video, auth modal, dan toast.
6. **Customer dashboard** — daftar pesanan, upload bukti, pembatalan, e-ticket, wishlist, dan profil.
7. **Admin studio** — statistik, verifikasi pembayaran, CRUD destinasi, CMS, dan tabel pengguna.
8. **Media pipeline** — upload, validasi, penyimpanan, dan penyajian file.
9. **Responsive & QA** — mobile bottom nav, card list untuk tabel, modal bottom-sheet, empty state, dan error handling.

---

## Tantangan & Solusi

### 1. Menjaga integritas harga

**Tantangan:** harga total dikirim dari client, sehingga secara teori bisa dimanipulasi sebelum request dikirim.

**Solusi:** client hanya menampilkan estimasi. Server mengambil harga dari database berdasarkan `destinationId`, memvalidasi jumlah pax (1–50), lalu menghitung `pricePerPax × paxCount` sendiri. Nilai dari client tidak pernah dipercaya sebagai total final.

**Dampak:** total pembayaran konsisten dan tidak bisa diubah dari browser.

### 2. Transisi status booking yang aman

**Tantangan:** status pesanan melibatkan dua aktor dengan hak berbeda. Customer tidak boleh bisa mengonfirmasi pembayarannya sendiri, dan pesanan yang sudah confirmed tidak boleh dibatalkan sepihak.

**Solusi:** saya menerapkan aturan transisi eksplisit. Customer hanya dapat mengunggah bukti (menjadi `PAID`) atau membatalkan pesanan yang belum `CONFIRMED`. Hanya admin yang dapat mengubah status menjadi `CONFIRMED` atau `CANCELLED`. Setiap endpoint memeriksa role dan kepemilikan data.

**Dampak:** alur status dapat diaudit dan disalahgunakan jauh lebih sulit.

### 3. Autentikasi tanpa layanan pihak ketiga

**Tantangan:** tetap aman dan sederhana tanpa menambah dependensi auth eksternal.

**Solusi:** bcrypt untuk hashing, JWT HS256 via `jose`, disimpan di cookie `httpOnly` selama 7 hari. Helper `getCurrentUser()` dipakai konsisten di route handler; halaman `/admin` dan `/dashboard` melakukan redirect berdasarkan sesi dan role.

**Dampak:** sesi tidak dapat dibaca JavaScript, implementasi ringan, dan hak akses tetap terkontrol.

### 4. Upload file tanpa cloud storage

**Tantangan:** bukti pembayaran dan media destinasi harus bisa diunggah, tetapi versi MVP belum memakai object storage.

**Solusi:** route upload memvalidasi ekstensi (JPG, PNG, WEBP, GIF, PDF, MP4), ukuran (10 MB untuk dokumen/gambar, 50 MB untuk video), dan folder yang diizinkan. Nama file disanitasi, file disimpan dengan nama unik, dan penyajian file dilindungi dari path traversal. Folder `destinations` dan `cms` hanya boleh diakses admin.

**Dampak:** kebutuhan MVP terpenuhi tanpa biaya cloud, dan implementasinya mudah diganti ke S3/Cloudinary di produksi.

### 5. Konsistensi sesi dan state di banyak komponen

**Tantangan:** user, wishlist, modal, dan toast digunakan di banyak tempat; jika state tersebar, UI mudah tidak sinkron.

**Solusi:** `SessionBootstrap` memanggil `/api/auth/me` saat aplikasi dimuat, lalu menyimpan user dan wishlist di Zustand. Wishlist memakai optimistic update: UI langsung berubah, dan jika request gagal, state dikembalikan ke kondisi sebelumnya.

**Dampak:** pengalaman terasa cepat, tetapi tetap konsisten dengan server.

### 6. Login di tengah alur booking

**Tantangan:** traveler bisa menekan "Pesan" sebelum punya akun. Jika diarahkan ke halaman login, konteks booking bisa hilang.

**Solusi:** saya menyimpan flag `pendingBookAfterAuth`. Setelah login/register berhasil, modal booking tetap terbuka dan otomatis berpindah ke tab booking.

**Dampak:** friksi berkurang; user tidak perlu mengulang pemilihan paket.

### 7. Peta interaktif yang aman untuk SSR

**Tantangan:** Leaflet membutuhkan `window`, sehingga rawan error saat dirender di server.

**Solusi:** komponen peta dimuat dengan `dynamic(..., { ssr: false })`, lalu marker dibuat dengan `divIcon` kustom. Pilihan destinasi di luar peta memicu `flyTo` dan membuka popup yang sesuai.

**Dampak:** peta tetap interaktif tanpa mengganggu proses render halaman.

### 8. Data JSON di dalam SQLite

**Tantangan:** fasilitas, itinerary, galeri, dan polaroid disimpan sebagai string JSON. Jika dipakai langsung, tipe datanya rawan tidak konsisten.

**Solusi:** serializer mengubah string JSON menjadi array bertipe sebelum dikirim ke frontend. Dengan begitu, UI selalu menerima bentuk data yang sama.

**Dampak:** schema tetap fleksibel, tetapi kontrak data tetap jelas dan type-safe.

### 9. Tabel dan modal kompleks di layar kecil

**Tantangan:** tabel admin dan modal booking memiliki banyak informasi; jika dipaksakan, pengalaman mobile menjadi buruk.

**Solusi:** tabel admin berubah menjadi card list di mobile, modal booking menjadi bottom-sheet, filter memakai horizontal scroll chips, dan tombol aksi disusun ulang agar tetap terjangkau.

**Dampak:** fitur tetap lengkap tanpa mengorbankan usability di ponsel.

### 10. Kode booking dan slug yang unik

**Tantangan:** kode booking dan slug destinasi harus unik, tetapi dibuat dari input pengguna atau nilai acak.

**Solusi:** kode booking memakai format `NX-YYYY-XXXXX` dengan pengecekan collision dan retry. Slug dinormalisasi, lalu diberi suffix acak jika sudah dipakai.

**Dampak:** tidak ada duplikasi data yang menyebabkan error saat booking atau akses destinasi.

### 11. E-ticket yang layak dicetak

**Tantangan:** e-ticket harus terlihat rapi di layar sekaligus saat dicetak.

**Solusi:** modal e-ticket dipisahkan dari elemen navigasi dengan class `no-print`, dan area tiket diberi class `print-ticket`. Tombol cetak memanggil `window.print()`.

**Dampak:** traveler bisa menyimpan tiket sebagai PDF tanpa perlu fitur ekspor tambahan.

---

## Keputusan Desain

- **Arah visual editorial travel:** hijau hutan `#1B7A43` sebagai warna utama, coral `#D3453B` sebagai aksen CTA, dipadukan dengan Playfair Display untuk kesan premium dan Plus Jakarta Sans untuk keterbacaan UI.
- **Mobile-first:** bottom navigation, target sentuh yang cukup besar, dan card layout untuk data tabel.
- **Progressive disclosure:** informasi panjang seperti itinerary dan fasilitas dimasukkan ke modal detail, bukan memenuhi landing page.
- **Trust signals:** status pembayaran yang eksplisit, instruksi transfer, bukti bayar, dan e-ticket resmi.
- **Motion secukupnya:** animasi digunakan untuk mengarahkan perhatian, bukan sebagai dekorasi berlebihan.

---

## Hasil

- Alur end-to-end berjalan: dari landing page hingga e-ticket yang dapat dicetak.
- Admin dapat mengelola destinasi, memverifikasi pembayaran, dan mengubah konten landing page tanpa deploy ulang.
- Traveler mendapatkan satu sumber kebenaran untuk harga, status, dan tiket.
- Struktur kode memisahkan tanggung jawab: server components untuk data awal, route handlers untuk mutasi, dan Zustand untuk state interaktif.

**Metrik yang bisa ditambahkan jika tersedia:** waktu rata-rata menyelesaikan booking, conversion rate dari detail paket ke booking, jumlah booking yang diverifikasi tanpa chat, dan waktu verifikasi admin. [Isi dengan data aktual bila ada.]

---

## Batasan Versi Ini

Agar case study tetap jujur, berikut batasan yang perlu disebutkan:

- Pembayaran masih manual (transfer/QRIS) dengan upload bukti, belum terintegrasi payment gateway.
- SQLite dan penyimpanan file lokal cocok untuk demo, belum untuk deployment multi-instance.
- Belum ada notifikasi email/WhatsApp otomatis.
- Belum ada manajemen kuota keberangkatan per tanggal.
- QR pada e-ticket masih berupa elemen visual, belum menjadi QR tervalidasi.

---

## Pembelajaran

1. **Server harus menjadi sumber kebenaran** untuk harga dan status transaksi.
2. **State machine sederhana** membuat aturan otorisasi jauh lebih mudah dipahami daripada mengecek status secara ad-hoc.
3. **Admin UX sama pentingnya dengan public UI** — platform transaksi tidak selesai di landing page.
4. **Detail kecil berdampak besar:** validasi upload, empty state, dan pesan error menentukan apakah produk terasa profesional.
5. **Scope disiplin:** memilih pembayaran manual terlebih dahulu memungkinkan alur inti selesai dan diuji sebelum menambah integrasi eksternal.

---

## Next Steps

- Integrasi payment gateway (Midtrans/Xendit) dan webhook untuk update status otomatis.
- Migrasi ke PostgreSQL dan deployment (misalnya Vercel + Neon/Supabase).
- Object storage untuk media dan optimasi gambar.
- Notifikasi email/WhatsApp otomatis.
- Manajemen kuota dan ketersediaan per tanggal keberangkatan.
- Rating/review, kode promo, dan multi-currency.
- Automated testing (unit + end-to-end) dan observability.
- Audit aksesibilitas dan SEO per destinasi.

---

## Penutup

HorizonEscape adalah studi tentang bagaimana sebuah alur transaksi yang biasanya tersebar di banyak chat bisa disatukan menjadi satu produk: discovery yang menarik, booking yang jelas, verifikasi yang terkontrol, dan tiket yang bisa dipegang. Bagi saya, proyek ini menunjukkan kemampuan membangun produk secara end-to-end — dari model data dan API hingga detail UI yang terasa nyaman digunakan.
