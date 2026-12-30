# User Flows — Profile-Web (Apple Liquid Glass Redesign)

Dokumen ini memetakan alur pengguna end-to-end untuk **Pengunjung / Rekruter** (Public Site) dan **Pemilik Profil / Administrator** (Admin Panel) berdasarkan `PRD.md`.

---

## 1. Alur Pengunjung / Rekruter (Public Site)

```mermaid
flowchart TD
    A["Landing: Home (/)"] --> B{"Navigasi Floating Glass Bar"}
    B --> C["About (/about)\nProfileCard 3D, Skills, Certs, GitHub"]
    B --> D["Experience (/experience)\nFilter: All / Work / Org / Volunteer"]
    B --> E["Portfolio (/portofolio)\nFilter Kategori & Tech Stack"]
    B --> F["Blog (/blog)\nFeatured Post, Search, Category & Tag"]
    B --> G["Contact (/contact)\nDirect Links + Contact Form"]
    A --> H["CV Preview & Export (/cv)"]

    D --> D1["Experience Detail (/experience/[id])"]
    E --> E1["Portfolio Detail (/portofolio/[id])"]
    F --> F1["Blog Article (/blog/[slug])\nMarkdown Prose"]

    H --> H1["Download PDF / Browser Print\n(@media print solid white)"]
    G --> G1{"Submit Form"}
    G1 -- "Valid" --> G2["Success Feedback"]
    G1 -- "Invalid / API Error" --> G3["Inline Error State"]
```

### Detail Langkah Kritis
1. **First Impression (`/`)**:
   - Pengunjung melihat *ambient gradient mesh* lembut, floating Apple Liquid Glass `Navbar`, Hero section dengan tipografi `DM Serif Text`, dan glass icon pills (`CV`, `GitHub`, `LinkedIn`, `Email`).
   - Scroll ke bawah menampilkan section `About` (dengan `ProfileCard` 3D interaktif yang bisa di-drag & tilt), `Experience` (3 terbaru), `Portfolio` (3 terbaru), `Blog` (3 terbaru), dan `Contact Footer` berkaca.
2. **Eksplorasi & Filtering (`/experience`, `/portofolio`, `/blog`)**:
   - Pengunjung memilih tab filter atau memasukkan kata kunci pada glass search input.
   - Daftar kartu diperbarui secara instan; jika tidak ada hasil, tampil **Empty State** kaca dengan tombol reset filter.
3. **Membaca Artikel & Detail (`/blog/[slug]`, `/experience/[id]`, `/portofolio/[id]`)**:
   - Permukaan baca menggunakan `.glass-panel` ber-opacity lebih tinggi (`74%`) agar teks panjang / Markdown prose nyaman dibaca lama di Light & Dark Mode.
4. **CV & Cetak (`/cv`)**:
   - Di layar: Toolbar aksi (`Back`, `Download PDF`) dan preview CV dibungkus `.glass-panel`.
   - Saat dicetak (`Ctrl+P` / Export PDF): `@media print` menonaktifkan ambient orbs dan `backdrop-filter`, mengubah kertas menjadi putih solid dengan teks hitam tajam.

---

## 2. Alur Kontrol Global (Theme, Bahasa, Mobile Menu)

```mermaid
flowchart LR
    U["Pengunjung di Halaman Mana Saja"] --> T["Klik Theme Toggle\n(Light <-> Dark)"]
    T --> T1["ThemeContext toggle class .dark\nTransisi CSS variables mulus"]

    U --> L["Klik Language Pill\n(ID / EN / DE)"]
    L --> L1["Buka Glass Dropdown\n(z-70, klik luar / Esc menutup)"]
    L1 --> L2["LanguageContext update bahasa\nseluruh UI & Translate"]

    U --> M["Viewport Mobile (<768px)\nKlik Hamburger Button"]
    M --> M1["Buka Mobile Glass Sheet Portal\n(z-100, blur 24px, kontras tinggi)"]
    M1 --> M2["Pilih Link / Theme / Bahasa\natau Klik Close / Esc"]
    M2 --> M3["Sheet tertutup & fokus kembali"]
```

---

## 3. Alur Administrator (`/login` & `/admin/**`)

```mermaid
flowchart TD
    L["Admin Login (/login)\nGlass Auth Card"] --> AUTH{"Validasi Kredensial"}
    AUTH -- "Gagal" --> ERR["Error Banner Kaca Merah\nFokus tetap di form"]
    AUTH -- "Berhasil" --> DASH["Admin Dashboard (/admin)\nSidebar Glass + Sticky Header + StatsCards"]

    DASH --> CRUD["Manajemen Entitas\n(Profile, Blogs, Portfolios, Experiences,\nEducations, Certifications, Achievements, Skills)"]
    DASH --> PROJ["Projects Workspace (/admin/projects)\nBoard / Table / Roadmap (ghp.css preserved)"]

    CRUD --> LIST["List View\nSearch/Filter + Glass Table/Cards"]
    LIST --> CREATE["Create / Edit Form\nGlass Inputs + TagInput + MarkdownEditor"]
    LIST --> DEL["Klik Hapus -> DeleteModal Glass"]
    DEL -- "Konfirmasi" --> DEL_OK["Hapus & Refresh List"]
    DEL -- "Batal / Esc" --> LIST

    DASH --> LOGOUT["Klik Logout di Sidebar"]
    LOGOUT --> L
```

### Edge-Case Flows Wajib Ditangani
- **Unauthenticated Access**: Akses langsung ke `/admin/*` tanpa `localStorage.adminAuth === 'true'` otomatis redirect ke `/login`.
- **Mobile Admin Navigation (`<1024px`)**: `Sidebar` tersembunyi off-canvas, dibuka lewat tombol `Menu` di `Header` dengan backdrop blur (`z-40`) dan drawer kaca (`z-50`), otomatis menutup saat rute berubah.
- **Data Fetching Failure**: Jika API gagal, halaman tidak crash — tampilkan error state kaca yang jelas dengan aksi muat ulang (*retry*).
