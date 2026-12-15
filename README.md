```markdown
# BISMA 3 — Portal Berita & Dokumentasi SMA Negeri 3 Metro

**BISMA 3** merupakan aplikasi web portal berita, informasi prestasi siswa, dan galeri dokumentasi kegiatan sekolah untuk **SMA Negeri 3 Metro**. Proyek ini dikembangkan sebagai bagian dari Capstone Project mahasiswa Program Studi Ilmu Komputer, **Fakultas Ilmu Komputer (FIKOM), Universitas Muhammadiyah Metro**.

---

## Fitur Utama

### 1. Portal Berita Publik (`index.html`)
* **Headline Carousel (Berita Slide):** Slider interaktif untuk menyoroti berita utama dan pengumuman penting sekolah.
* **Pencarian & Filter Tag Berita:** Pencarian artikel secara real-time berdasarkan judul, deskripsi, maupun tag kategori (`#PrestasiSiswa`, `#Akademik`, `#Ekstrakurikuler`, `#Pengumuman`, `#GaleriDokumentasi`).
* **Sorotan Prestasi Siswa:** Bagian khusus yang menampilkan daftar pencapaian dan kejuaraan siswa SMA Negeri 3 Metro di berbagai tingkat kompetisi.
* **Galeri Dokumentasi (Foto & Video):** Mendukung tampilan berita berbasis foto maupun pemutaran dokumentasi video kegiatan.
* **Berita Terpopuler:** Peringkat artikel dengan jumlah pembaca dan interaksi tertinggi.
* **Interaksi Pengguna:** Fitur simpan berita (*bookmark*), kolom komentar interaktif pada setiap artikel, serta tombol berbagi langsung ke **WhatsApp**, **Facebook**, dan **Instagram**.

### 2. Portal Admin Sekolah (`admin.html`)
* **Autentikasi Admin:** Halaman masuk khusus pengelola portal sekolah.
* **Manajemen Publikasi Berita:** Formulir pembuatan dan pengelolaan artikel berita (judul, kategori, deskripsi lengkap, serta lampiran media foto/video) yang dilengkapi validasi input sebelum diterbitkan.
* **Manajemen Kategori & Arsip:** Pengaturan tag berita dan arsip dokumentasi kegiatan sekolah.

---

## Teknologi yang Digunakan

* **Frontend:** React (Vite)
* **Styling:** Tailwind CSS & PostCSS
* **Arsitektur Halaman:** Multi-Page Entry (`index.html` untuk pengunjung publik & `admin.html` untuk pengelola sekolah)

---

## Struktur Direktori

```text
capstone-project-BISMA3/
├── public/               # Aset statis & logo resmi (BISMA 3, SMAN 3 Metro, FIKOM, UM Metro)
├── src/                  # Kode sumber komponen React (Portal Publik & Dashboard Admin)
├── admin.html            # Entry point halaman Admin Sekolah
├── index.html            # Entry point halaman Portal Berita Publik
├── package.json          # Daftar dependensi dan skrip aplikasi
├── postcss.config.js     # Konfigurasi PostCSS
├── tailwind.config.js    # Konfigurasi Tailwind CSS
└── vite.config.js        # Konfigurasi bundler Vite

```

---

## Cara Menjalankan Proyek di Lokal

1. **Clone repository ini:**
```bash
git clone [https://github.com/Farrelshin/capstone-project-BISMA3.git](https://github.com/Farrelshin/capstone-project-BISMA3.git)
cd capstone-project-BISMA3

```


2. **Instal seluruh dependensi:**
```bash
npm install

```


3. **Jalankan server pengembangan:**
```bash
npm run dev

```


4. **Buka di browser:**
* **Portal Berita Publik:** `http://localhost:5173/`
* **Portal Admin Sekolah:** `http://localhost:5173/admin.html`



---

## Kolaborasi & Kredit Institusi

* **Mitra Sekolah:** SMA Negeri 3 Metro
* **Institusi Akademik:** Program Studi S1 Ilmu Komputer, Fakultas Ilmu Komputer (FIKOM), Universitas Muhammadiyah Metro
* **Dosen Pembimbing:** Mustika, S.Kom., M.M.Kom.
* **Pengembang (Website Programmer):** Farrel Ardhan Mahendra & Tim Capstone BISMA 3

```

---

### Cara Memasang di GitHub
1. Setelah file proyek selesai di-commit ke repository **`capstone-project-BISMA3`**, klik tombol hijau **`Add a README`** di halaman utama repository[cite: 11].
2. Tempel (*paste*) seluruh teks di atas ke dalam editor, lalu klik **`Commit changes...`** di pojok kanan atas.

```
