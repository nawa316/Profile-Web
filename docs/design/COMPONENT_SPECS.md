# Component Specifications — Apple Liquid Glass

Dokumen ini mendefinisikan spesifikasi visual, interaktivitas, aksesibilitas, dan seluruh **5 UI States** (`default`, `loading`, `empty`, `error`, `success`) untuk komponen di `Profile-Web`.

---

## 1. Navigasi & Komponen Global (`src/components/`)

### 1.1 `Navbar.tsx` (Floating Apple Liquid Glass Bar)
- **Layout**: Floating container `fixed top-3 md:top-4 inset-x-3 md:inset-x-6 max-w-7xl mx-auto z-50` berbentuk kapsul (`.glass-nav rounded-full px-5 md:px-7 py-2.5 md:py-3`).
- **Struktur**:
  - Kiri: Logo `Awan` (`dm_serif_text text-2xl md:text-3xl text-[var(--text-primary)]`).
  - Tengah (Desktop `md+`): Link navigasi dibungkus pill halus; item aktif (`usePathname()`) memakai active glass pill (`bg-[var(--brand-tint-bg)] text-[var(--brand-primary)] border border-[var(--glass-border-accent)] rounded-full px-3.5 py-1.5`).
  - Kanan (Desktop `md+`):
    - **Theme Toggle**: Glass circular button (`w-9 h-9 rounded-full .glass-pill`) dengan ikon Lucide `Sun` / `Moon` (ganti emoji jika ingin lebih tajam, atau pertahankan ikon konsisten dengan `aria-label`).
    - **Language Switcher**: Trigger `.glass-pill` + dropdown `.glass-modal rounded-2xl z-[70]` berisi opsi ID / EN / DE.
- **States**:
  - `default`: Translucent glass bar mengambang di atas konten.
  - `hover / focus`: Link berubah ke `--brand-primary`, focus-visible ring biru lembut.
  - `active` (current route): Pill indikator berkaca dengan aksen biru.
  - `open` (dropdown): Chevron berotasi `180deg`, dropdown muncul dengan animasi opacity/scale halus.

### 1.2 `HamburgerMenu.tsx` (Mobile Glass Sheet Overlay)
- **Trigger**: Tombol `.glass-pill` (`w-10 h-10 rounded-full`) dengan garis hamburger berwarna `var(--text-primary)` (bukan hardcode putih agar terbaca di Light Mode!).
- **Overlay Portal (`z-[100]`)**:
  - Mengganti solid `#05081c` lama dengan `.glass-modal` full-screen sheet (`backdrop-filter: blur(24px) saturate(200%)`) yang adaptif Light & Dark Mode:
    - Light Mode: `rgba(248, 250, 252, 0.88)` dengan teks `#0f172a` dan active link `#4f6ef2`.
    - Dark Mode: `rgba(7, 11, 20, 0.88)` dengan teks `#f8fafc` dan active link `#7c9aff`.
  - Tombol tutup (`X`) berada di pojok kanan atas (`w-11 h-11 .glass-pill`) dengan `aria-label="Close menu"`.
  - Bagian bawah menampilkan kontrol Theme Toggle dan Language Pills dalam container `.glass-card`.
- **Aksesibilitas**: Tutup saat menekan `Escape` atau klik tautan; kunci `pointer-events-none` saat tertutup.

### 1.3 `ScrollProgressBar.tsx` & `ScrollToTop.tsx`
- **`ScrollProgressBar`**: Garis tipis `h-[3px]` di puncak viewport (`z-[60]`) dengan gradient luminous `from-[#6b8af6] via-[#38bdf8] to-[#8b5cf6]` dan subtle glow.
- **`ScrollToTop`**: Tombol melayang pojok kanan bawah (`w-11 h-11 rounded-full .glass-nav hover:scale-105`), ikon panah `var(--text-primary)`, focus ring jelas.

### 1.4 `Skeleton.tsx` (Loading State Global)
- `CardSkeleton`, `BlogCardSkeleton`, `ProfileCardSkeleton`, `GridSkeleton`:
  - Container menggunakan `.glass-card` (bukan `bg-white/80` solid).
  - Shimmer blocks menggunakan `bg-slate-300/50 dark:bg-slate-700/50 animate-pulse` agar menyatu harmonis dengan latar kaca di kedua tema.

---

## 2. Kartu & Komponen Konten Publik (`src/components/`)

### 2.1 `ProfileCard.tsx` (3D Interactive Lanyard ID Card)
- **Constraint Wajib**: Pertahankan penuh fisika `framer-motion` drag, spring return, 3D tilt (`rotateX`/`rotateY`), dan SVG lanyard!
- **Glass Adaptation**:
  - Badan kartu menggunakan `.glass-card` dengan opacity sedikit lebih tinggi (`--glass-bg-panel`), specular top border, dan shadow 3D lembut.
  - Slot lubang lanyard & barcode menggunakan warna adaptif (`bg-slate-900/20 dark:bg-white/25`) agar tetap terlihat elegan di Dark Mode.
  - Nama (`Awan`) menggunakan `text-[var(--text-primary)]`.

### 2.2 `ExperienceCard.tsx`, `PortfolioCard.tsx`, `BlogCard.tsx`, `FeaturedBlogCard`
- **Container**: `.glass-card .glass-card-interactive rounded-2xl` (atau `rounded-3xl` untuk `FeaturedBlogCard`) dengan `overflow-hidden`.
- **Media Header**:
  - Overlay gradient halus di atas gambar agar badge kategori (`.glass-pill` dengan teks kontras tinggi) selalu terbaca apa pun warna gambarnya.
  - Badge `type` pada `ExperienceCard` memakai warna semantik yang terbaca di atas banner gelap (`bg-slate-900/45 text-white border border-white/25 backdrop-blur-md`).
- **Typography & Metadata**:
  - Judul: `dm_serif_text text-[var(--text-primary)] group-hover:text-[var(--brand-primary)]`.
  - Deskripsi: `text-[var(--text-secondary)]`.
  - Tanggal/lokasi/read-time: `text-[var(--text-muted)]`.
  - Skill/Tech/Tag chips: `bg-[var(--brand-tint-bg)] text-[var(--brand-primary)] border border-[var(--glass-border-accent)]/30 rounded-full px-2.5 py-0.5 text-xs font-medium`.
  - Divider bawah: `border-t border-[var(--glass-border-subtle)]`.

### 2.3 `Contact.tsx` (Public Contact Form)
- **Wrapper**: Dibungkus `.glass-panel` (pada Home Footer & halaman `/contact`).
- **Fields**: Label `text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]`, input & textarea menggunakan `.glass-input rounded-xl`.
- **Submit Button**: `.glass-button-primary rounded-xl w-full py-3`.
- **5 States**:
  - `default`: Input kaca bersih, tombol aktif.
  - `loading`: Tombol disabled + spinner/teks mengirim (`aria-busy="true"`).
  - `empty`: Validasi HTML5/react-hook-form menandai field wajib dengan border error.
  - `error`: Alert banner kaca merah semantik di atas form dengan pesan jelas.
  - `success`: Alert banner kaca hijau semantik setelah pesan terkirim.

### 2.4 `GitHubProgress.tsx`
- Container `.glass-panel p-6`, grid kontribusi / stat card menggunakan `.glass-card` dengan kontras angka & label yang jelas di Light & Dark Mode.

---

## 3. Halaman Publik (`src/app/`)

| Halaman | Spesifikasi Liquid Glass & States |
|---|---|
| **Home (`/`)** | Hilangkan `bg-slate-50` solid pada wrapper utama (gunakan `bg-transparent text-[var(--text-primary)]` agar ambient mesh terlihat). Hero social icons dibungkus `.glass-pill` circular buttons. About bio dibungkus `.glass-panel`. Footer menggunakan glass-tinted gradient banner (`from-[#6b8af6]/85 to-[#3c45b9]/90 backdrop-blur-xl border-t border-white/25`) dengan form card `.glass-panel`. |
| **About (`/about`)** | Header editorial, `ProfileCard`, skill category cards (`.glass-card`), certification cards (`.glass-card`), dan `GitHubProgress`. Loading memakai `ProfileCardSkeleton` & `CardSkeleton`; empty memakai `.glass-panel` info. |
| **Experience (`/experience` & `[id]`)** | Filter tabs menggunakan container `.glass-pill p-1` dengan tab aktif `.glass-button-primary` / active pill. Halaman detail `[id]` membungkus konten utama dalam `.glass-panel`. |
| **Portfolio (`/portofolio` & `[id]`)** | Pertahankan `src/app/portofolio/page.tsx` sebagai Server Component; ubah `PortfolioClient.tsx` & `[id]/page.tsx` memakai filter glass pills, `.glass-card`, dan `.glass-panel`. |
| **Blog (`/blog` & `[slug]`)** | Search bar `.glass-input` + category/tag `.glass-pill`. Pada `/blog/[slug]`, artikel Markdown dibungkus `.glass-panel` (opacity 74%) dengan aturan prose bersih berbasis CSS variables (tanpa `!important` yang merusak elemen lain). |
| **Contact (`/contact`)** | Layout 2 kolom (info kontak `.glass-card` + form `.glass-panel`). |
| **CV (`/cv`)** | Di layar: tombol kembali `.glass-pill`, header CV gradient berkaca, body CV `.glass-panel`. Pada `@media print`: class `.cv-print-sheet` memaksa `background: #ffffff`, `color: #0f172a`, `box-shadow: none`, `backdrop-filter: none`, dan menyembunyikan tombol navigasi/download (`print:hidden`). |
| **Login (`/login`)** | Centered `.glass-modal rounded-3xl p-8` di atas ambient mesh canvas, input `.glass-input` dengan ikon, error banner semantik, tombol `.glass-button-primary`. |

---

## 4. Admin Panel (`src/app/admin/`)

### 4.1 `AdminLayout` (`src/app/admin/layout.tsx`)
- Ganti `bg-gray-50` solid dengan `bg-transparent text-[var(--text-primary)]` agar ambient liquid mesh global terlihat di belakang sidebar & kartu dashboard.

### 4.2 `Sidebar.tsx`
- **Desktop & Mobile Drawer**: Ganti `bg-[#3c45b9]` solid dengan `.glass-panel` (atau tinted indigo-glass yang harmonis di Light & Dark Mode):
  - Light Mode: `bg-white/75 backdrop-blur-xl border-r border-[var(--glass-border)] text-[var(--text-primary)]`.
  - Dark Mode: `bg-slate-900/75 backdrop-blur-xl border-r border-[var(--glass-border)] text-[var(--text-primary)]`.
  - Item aktif: `bg-[var(--brand-tint-bg)] text-[var(--brand-primary)] border border-[var(--glass-border-accent)]/40 shadow-sm`.
  - Item hover: `hover:bg-[var(--glass-bg-hover)]`.
  - Logout button di footer sidebar dengan hover aksen merah semantik.

### 4.3 `Header.tsx`
- Sticky glass header (`sticky top-0 z-30 .glass-nav border-b border-[var(--glass-border-subtle)]`).
- Tombol mobile menu, theme toggle (`Sun`/`Moon`), notifikasi, dan profil admin menggunakan `.glass-pill` dan teks `var(--text-primary)` / `var(--text-muted)`.

### 4.4 `StatsCard.tsx`, `DeleteModal.tsx`, `TagInput.tsx`
- **`StatsCard`**: `.glass-card .glass-card-interactive p-6`, ikon di dalam glass badge berwarna aksen, angka `text-[var(--text-primary)]`, label `text-[var(--text-muted)]`.
- **`DeleteModal`**: Backdrop `bg-slate-950/45 backdrop-blur-sm z-[90]`, dialog `.glass-modal rounded-3xl p-6 z-[100]`, tombol Batal `.glass-button-secondary`, tombol Hapus merah semantik dengan state `isDeleting` loading.
- **`TagInput`**: Container `.glass-input`, tag chips `.glass-pill` dengan tombol hapus `x` ber-`aria-label`.

### 4.5 Halaman Dashboard & CRUD Admin + `/admin/projects`
- **Dashboard (`/admin`)**: Grid `StatsCard`, quick actions `.glass-card`, recent items dalam `.glass-panel`.
- **CRUD Pages (`blogs`, `portfolios`, `experiences`, `educations`, `certifications`, `achievements`, `skills`, `profile`)**:
  - Search & filter bar: `.glass-input`.
  - Table / List wrapper: `.glass-panel overflow-hidden`, header tabel `bg-[var(--glass-bg-subtle)]`, baris hover `hover:bg-[var(--glass-bg-hover)]`, divider `border-[var(--glass-border-subtle)]`.
  - Create / Edit form card: `.glass-panel p-6 md:p-8` (ganti `bg-white shadow` lama).
- **Kompatibilitas `/admin/projects` (`ghp.css`)**:
  - Jaga selector spesifik `ghp.css` agar BoardView, TableView, RoadmapView, dan Drawers tidak rusak; cukup selaraskan warna latar outer wrapper agar menyatu dengan tema Light/Dark.

---

## 5. Ringkasan Matriks 5 State Universal

| State | Pola Visual Liquid Glass |
|---|---|
| **`default`** | `.glass-card` / `.glass-panel` / `.glass-input` dengan teks `--text-primary` & `--text-secondary`, border `--glass-border`, specular top highlight. |
| **`loading`** | Skeleton `.glass-card` dengan pulse block translucent; tombol aksi menampilkan spinner + `disabled` + `opacity-70 cursor-not-allowed`. |
| **`empty`** | `.glass-panel` terpusat (`py-12 px-6 text-center`) berisi ikon muted dalam `.glass-pill`, judul singkat, subjudul penjelas, dan tombol aksi sekunder (mis. "Reset Filter" / "Tambah Data"). |
| **`error`** | Banner `.glass-card` beraksen merah semantik (`border-red-500/35 bg-red-500/10`), teks kontras tinggi (`#b91c1c` Light / `#fca5a5` Dark), disertai aksi retry bila relevan. |
| **`success`** | Banner `.glass-card` beraksen hijau semantik (`border-emerald-500/35 bg-emerald-500/10`), teks kontras tinggi (`#047857` Light / `#6ee7b7` Dark). |

---

## 6. Catatan Migrasi Legacy CSS untuk Architect & Frontend

Saat memeriksa `src/app/globals.css` saat ini, ditemukan banyak aturan `.dark ... !important` (baris 36–273), termasuk:
- `.dark body { background-color: #0f172a !important; }`
- `.dark .bg-white { background-color: #1e293b !important; }`
- `.dark .bg-white\/80 { background-color: rgba(30, 41, 59, 0.8) !important; }`
- `.dark nav { background-color: rgba(15, 23, 42, 0.85) !important; }`
- `.dark .hamburger-overlay { background-color: #05081c !important; backdrop-filter: none !important; }`

**Rekomendasi UI/UX untuk T-02 (Architect) & T-03 (Frontend #1)**:
1. Hapus/refactor aturan `.dark ... !important` tersebut agar tidak menimpa transparansi, `backdrop-filter`, dan specular border kelas `.glass-*`.
2. Gantikan dengan token CSS variables (`:root` & `.dark`) yang dibaca langsung oleh kelas `.glass-*` sehingga transisi Light ↔ Dark Mode terjadi otomatis tanpa konflik spesifisitas (memenuhi AC-1.3 & EC-01).
3. Pastikan elemen `article` pada `/blog/[slug]` menggunakan scoping khusus `.glass-prose` agar tidak memengaruhi `<article>` pada `BlogCard` / `FeaturedBlogCard`.
