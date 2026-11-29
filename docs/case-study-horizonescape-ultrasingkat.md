# HorizonEscape — Case Study (Ultra-Singkat)

## Latar Belakang

Pemesanan paket wisata masih lewat DM/WhatsApp: informasi tersebar, harga tidak transparan, bukti bayar manual, dan status pesanan tidak jelas. HorizonEscape menyatukan semuanya dalam satu alur digital, dari eksplorasi destinasi hingga e-ticket.

## Yang Saya Kerjakan

Membangun platform end-to-end: model data dan API, autentikasi JWT + RBAC, landing page dan alur booking, upload bukti pembayaran, dashboard customer, admin studio (verifikasi, CRUD destinasi, CMS), serta responsive UI.

## Tantangan & Solusi

- **Harga bisa dimanipulasi dari client** → server menghitung ulang harga dari database.
- **Customer bisa mengubah status sendiri** → aturan transisi status + cek role dan kepemilikan data.
- **Upload tanpa cloud storage** → whitelist ekstensi/folder, batas ukuran, dan sanitasi path.
- **Login di tengah alur booking** → konteks booking dipertahankan setelah autentikasi.
- **Leaflet error saat SSR** → komponen peta dimuat dinamis tanpa SSR.
- **Tabel dan modal berat di mobile** → card list dan bottom-sheet.

## Fitur Utama

- **Discovery:** pencarian, filter, galeri, dan peta interaktif.
- **Booking:** pilih tanggal/pax, total otomatis, upload bukti, kode booking.
- **Customer:** status pesanan, wishlist, profil, dan e-ticket PDF.
- **Admin:** verifikasi pembayaran, CRUD destinasi, CMS landing page, dan manajemen pengguna.
