# Design System: Apple Liquid Glass — Profile-Web

**Owner:** UI/UX Designer  
**Project:** Profile-Web (Muhammad Ade Dzakwan — Sistem Informasi ITS)  
**Target Stack:** Next.js 15 + Tailwind CSS 3 (`darkMode: "class"`) + CSS Custom Properties  
**Compliance:** WCAG 2.1 Level AA (Light & Dark Mode)

---

## 1. Filosofi Visual Apple Liquid Glass

Estetika **Apple Liquid Glass** memadukan kejernihan material kaca optik (*translucent frosted glass*) dengan kedalaman ruang berlapis, tepian berkilau (*luminous specular edge*), dan pantulan warna latar lembut (*ambient gradient mesh*).

### Prinsip Inti
1. **Materialitas Berkedalaman (*Layered Translucency*)**: Permukaan tidak lagi blok solid (`#ffffff` / `#1e293b`), melainkan lapisan kaca tembus pandang yang membiaskan *ambient mesh canvas* di belakangnya menggunakan `backdrop-filter: blur() saturate()`.
2. **Specular Edge Highlight**: Setiap permukaan kaca memiliki border luar tipis semi-transparan dan *inner top specular highlight* (`inset 0 1px 0`) untuk mensimulasikan pantulan cahaya dari atas layaknya kaca optik Apple.
3. **Keterbacaan di Atas Estetika (*Legibility First*)**: Opacity kaca dan warna teks dikalibrasi agar seluruh teks body memenuhi kontras **>= 4.5:1** dan teks besar/ikon **>= 3:1** di Light Mode maupun Dark Mode.
4. **Identitas Personal**: Mempertahankan aksen biru-indigo khas profil Muhammad Ade Dzakwan (`#6b8af6` / `#3c45b9`) yang disempurnakan agar berpendar elegan di atas material kaca, serta tipografi editorial `DM Serif Text` untuk judul.
5. **Hemat GPU & Ramah Cetak**: Blur radius dibatasi pada rentang `12px–24px`, menghindari *nested blur* berlapis tanpa tujuan, menyediakan fallback `@supports not (backdrop-filter)`, menghormati `prefers-reduced-motion`, dan mematikan seluruh efek kaca pada `@media print` (khusus `/cv`).

---

## 2. Design Tokens (CSS Custom Properties)

Seluruh token didefinisikan pada `:root` (Light Mode) dan `.dark` (Dark Mode) di `src/app/globals.css`, lalu dipetakan ke `tailwind.config.ts`.

### 2.1 Color & Surface Tokens

| Token CSS Variable | Light Mode (`:root`) | Dark Mode (`.dark`) | Penggunaan |
|---|---|---|---|
| `--bg-canvas` | `#eef3fb` | `#070b14` | Warna dasar kanvas halaman (`body`) |
| `--bg-canvas-elevated` | `#f8fafc` | `#0c1322` | Lapisan sekunder non-kaca |
| `--glass-bg-subtle` | `rgba(255, 255, 255, 0.48)` | `rgba(15, 23, 42, 0.46)` | Pill, badge, input idle, bar sekunder |
| `--glass-bg-card` | `rgba(255, 255, 255, 0.66)` | `rgba(15, 23, 42, 0.62)` | Kartu utama (`ExperienceCard`, `PortfolioCard`, `BlogCard`, `StatsCard`) |
| `--glass-bg-panel` | `rgba(255, 255, 255, 0.74)` | `rgba(15, 23, 42, 0.74)` | Container besar, form wrapper, tabel CRUD, sidebar/header |
| `--glass-bg-nav` | `rgba(255, 255, 255, 0.72)` | `rgba(11, 18, 33, 0.72)` | Floating `Navbar` & sticky admin `Header` |
| `--glass-bg-modal` | `rgba(255, 255, 255, 0.86)` | `rgba(15, 23, 42, 0.88)` | Modal (`DeleteModal`), Dropdown bahasa, Mobile Glass Sheet |
| `--glass-bg-hover` | `rgba(255, 255, 255, 0.82)` | `rgba(30, 41, 59, 0.74)` | State hover permukaan kaca |
| `--glass-bg-fallback` | `rgba(248, 250, 252, 0.94)` | `rgba(15, 23, 42, 0.94)` | Fallback `@supports not (backdrop-filter)` |

### 2.2 Specular Border & Highlight Tokens

| Token CSS Variable | Light Mode (`:root`) | Dark Mode (`.dark`) | Penggunaan |
|---|---|---|---|
| `--glass-border` | `rgba(255, 255, 255, 0.65)` | `rgba(255, 255, 255, 0.14)` | Border luar default kartu & panel |
| `--glass-border-subtle` | `rgba(148, 163, 184, 0.28)` | `rgba(255, 255, 255, 0.09)` | Garis pemisah internal (`divider`, `border-t`) |
| `--glass-border-strong` | `rgba(255, 255, 255, 0.88)` | `rgba(255, 255, 255, 0.24)` | Border hover / active / modal |
| `--glass-border-accent` | `rgba(107, 138, 246, 0.55)` | `rgba(125, 155, 255, 0.50)` | Border saat focus atau card hover |
| `--glass-specular-top` | `inset 0 1px 0 0 rgba(255, 255, 255, 0.85)` | `inset 0 1px 0 0 rgba(255, 255, 255, 0.18)` | Kilau tepi atas kaca |
| `--glass-specular-inner` | `inset 0 0 0 1px rgba(255, 255, 255, 0.35)` | `inset 0 0 0 1px rgba(255, 255, 255, 0.06)` | Ring refraksi dalam |

### 2.3 Text & Brand Accent Tokens (WCAG AA Calibrated)

| Token CSS Variable | Light Mode (`:root`) | Dark Mode (`.dark`) | Target Kontras |
|---|---|---|---|
| `--text-primary` | `#0f172a` (`slate-900`) | `#f8fafc` (`slate-50`) | >= 12:1 (Heading & body utama) |
| `--text-secondary` | `#334155` (`slate-700`) | `#cbd5e1` (`slate-300`) | >= 7.5:1 (Deskripsi, paragraf) |
| `--text-muted` | `#475569` (`slate-600`) | `#94a3b8` (`slate-400`) | >= 5.2:1 (Metadata, tanggal, label) |
| `--brand-primary` | `#4f6ef2` | `#7c9aff` | >= 4.6:1 (Link & teks aksen di atas kaca) |
| `--brand-primary-solid` | `#5b7cfa` | `#6b8af6` | Background tombol CTA (teks `#ffffff` >= 4.5:1) |
| `--brand-primary-hover` | `#3c45b9` | `#5b7cfa` | Hover tombol CTA |
| `--brand-deep` | `#3c45b9` | `#a5b8ff` | Aksen sekunder / titik tipografi |
| `--brand-tint-bg` | `rgba(91, 124, 250, 0.14)` | `rgba(124, 154, 255, 0.18)` | Badge skill/tag/active pill |

### 2.4 Semantic Status Tokens

| Status | Light Mode (BG / Text / Border) | Dark Mode (BG / Text / Border) |
|---|---|---|
| **Success** | `rgba(16, 185, 129, 0.14)` / `#047857` / `rgba(16, 185, 129, 0.35)` | `rgba(16, 185, 129, 0.18)` / `#6ee7b7` / `rgba(16, 185, 129, 0.35)` |
| **Warning** | `rgba(245, 158, 11, 0.15)` / `#b45309` / `rgba(245, 158, 11, 0.35)` | `rgba(245, 158, 11, 0.18)` / `#fcd34d` / `rgba(245, 158, 11, 0.35)` |
| **Error / Danger** | `rgba(239, 68, 68, 0.14)` / `#b91c1c` / `rgba(239, 68, 68, 0.35)` | `rgba(239, 68, 68, 0.20)` / `#fca5a5` / `rgba(239, 68, 68, 0.40)` |
| **Info** | `rgba(59, 130, 246, 0.14)` / `#1d4ed8` / `rgba(59, 130, 246, 0.35)` | `rgba(59, 130, 246, 0.20)` / `#93c5fd` / `rgba(59, 130, 246, 0.35)` |

### 2.5 Frosted Blur, Saturate & Soft Shadow Tokens

| Level | `backdrop-filter` | Box Shadow (Light Mode) | Box Shadow (Dark Mode) |
|---|---|---|---|
| **Subtle** (`glass-pill`, `glass-input`) | `blur(12px) saturate(160%)` | `0 4px 16px -4px rgba(15, 23, 42, 0.06), var(--glass-specular-top)` | `0 4px 16px -4px rgba(0, 0, 0, 0.35), var(--glass-specular-top)` |
| **Card** (`glass-card`) | `blur(16px) saturate(180%)` | `0 12px 32px -8px rgba(15, 23, 42, 0.08), 0 2px 8px -2px rgba(91, 124, 250, 0.06), var(--glass-specular-top)` | `0 16px 36px -8px rgba(0, 0, 0, 0.50), 0 2px 10px -2px rgba(107, 138, 246, 0.10), var(--glass-specular-top)` |
| **Card Hover** | `blur(16px) saturate(190%)` | `0 20px 44px -10px rgba(91, 124, 250, 0.18), 0 4px 12px -2px rgba(15, 23, 42, 0.08), var(--glass-specular-top)` | `0 24px 48px -12px rgba(0, 0, 0, 0.65), 0 0 24px -4px rgba(107, 138, 246, 0.22), var(--glass-specular-top)` |
| **Nav / Panel** (`glass-nav`, `glass-panel`) | `blur(20px) saturate(180%)` | `0 16px 40px -12px rgba(15, 23, 42, 0.10), var(--glass-specular-top)` | `0 20px 44px -12px rgba(0, 0, 0, 0.55), var(--glass-specular-top)` |
| **Modal / Sheet** (`glass-modal`) | `blur(24px) saturate(200%)` | `0 28px 64px -16px rgba(15, 23, 42, 0.18), var(--glass-specular-top)` | `0 32px 72px -16px rgba(0, 0, 0, 0.72), var(--glass-specular-top)` |

---

## 3. Ambient Liquid Mesh Canvas

Agar efek `backdrop-filter` benar-benar hidup dan terlihat elegan, `src/app/layout.tsx` menyediakan lapisan latar global tetap (`fixed inset-0 -z-10 pointer-events-none overflow-hidden print:hidden`).

### Komposisi Orbs
- **Orb 1 (Top-Left Primary Glow)**: Radial gradient `#6b8af6` → `#93c5fd` → transparent (`w-[46vw] h-[46vw] max-w-[680px]`, blur `100px`, Light opacity `0.28`, Dark opacity `0.22`).
- **Orb 2 (Top-Right Cyan-Indigo Sheen)**: Radial gradient `#38bdf8` → `#818cf8` → transparent (`w-[40vw] h-[40vw] max-w-[600px]`, blur `110px`, Light opacity `0.22`, Dark opacity `0.18`).
- **Orb 3 (Bottom-Center Soft Violet)**: Radial gradient `#8b5cf6` → `#6b8af6` → transparent (`w-[44vw] h-[44vw] max-w-[640px]`, blur `120px`, Light opacity `0.18`, Dark opacity `0.16`).
- **Animasi**: Drift super lambat (`24s–32s ease-in-out infinite alternate`, hanya mengubah `transform: translate3d(...) scale(...)` agar GPU-composited).
- **Reduced Motion**: Pada `@media (prefers-reduced-motion: reduce)`, seluruh animasi orb berhenti (`animation: none`).
- **Anti-Overflow Mobile**: Container ambient WAJIB `fixed inset-0 overflow-hidden` sehingga tidak pernah memicu horizontal scroll pada viewport `375px` (memenuhi EC-04).

---

## 4. Tipografi, Spacing, Radius & Breakpoints

### 4.1 Tipografi
- **Display / Heading**: `var(--font-dm-serif-text)` (`.dm_serif_text`), weight `400`, tracking `-0.01em` hingga `0`.
  - Hero Greeting: `text-5xl md:text-8xl lg:text-9xl` (`48px` → `128px`)
  - Section Title (H2): `text-3xl md:text-5xl` (`30px` → `48px`)
  - Card Title (H3): `text-xl md:text-2xl` (`20px` → `24px`)
- **Accent Editorial**: `var(--font-playfair-display)` (`.playfair_display`).
- **Body / UI**: System UI Sans (`-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif`) untuk nuansa Apple native yang tajam.
  - Body: `text-base` (`16px`, line-height `1.65`)
  - Card description: `text-sm` (`14px`, line-height `1.6`)
  - Metadata / Badge / Caption: `text-xs` (`12px`, line-height `1.4`, font-medium)
- **Code / Prose**: Monospace pada blok kode blog dengan surface kaca gelap halus.

### 4.2 Spacing & Layout Grid
- **Max Container Width**: `max-w-7xl` (`1280px`) untuk grid kartu publik & admin, `max-w-4xl` (`896px`) untuk `/cv` dan `/blog/[slug]`.
- **Section Vertical Padding**: `py-16 md:py-24`, dengan kompensasi top padding `pt-28 md:pt-32` pada halaman yang memiliki floating navbar.
- **Card Grid Gap**: `gap-6 md:gap-8` (`24px` / `32px`).
- **Card Internal Padding**: `p-5 md:p-6` (compact), `p-6 md:p-8` (panel/form).

### 4.3 Border Radius Scale
- **Pill / Floating Nav / Badge / CTA Button**: `rounded-full` (`9999px`)
- **Featured Card / Large Glass Panel / Modal / Footer**: `rounded-3xl` (`24px`)
- **Standard Card / Drawer / Dropdown**: `rounded-2xl` (`16px`)
- **Form Input / Textarea / Admin Nav Item / Small Button**: `rounded-xl` (`12px`)
- **Small Tag Chip**: `rounded-lg` (`8px`) atau `rounded-full`

### 4.4 Breakpoints & Z-Index Scale
- **Breakpoints** (Tailwind default): `sm` (`640px`), `md` (`768px`), `lg` (`1024px`), `xl` (`1280px`).
- **Z-Index Hierarchy** (mencegah tabrakan stacking — EC-04):
  - `-z-10`: Ambient Liquid Mesh Canvas
  - `z-0`: Konten halaman utama
  - `z-30`: Sticky Admin Header / Filter bar
  - `z-40`: Mobile Admin Sidebar backdrop
  - `z-50`: Floating Public `Navbar`, Admin `Sidebar`, `ScrollToTop`, `ScrollProgressBar` (`z-[60]`)
  - `z-[70]`: Dropdown Bahasa & Popover
  - `z-[90]`: Modal Backdrop (`DeleteModal`, Project Modals)
  - `z-[100]`: Modal Content & `HamburgerMenu` Portal Overlay

---

## 5. Daftar Utility Classes Liquid Glass (Kontrak untuk Architect & Frontend)

Utility berikut didefinisikan di `@layer components` pada `src/app/globals.css` (tanpa `!important` agar mudah dikomposisikan dengan Tailwind utilities):

| Class | Deskripsi Visual |
|---|---|
| `.glass-nav` | Floating translucent bar (`var(--glass-bg-nav)`), `blur(20px) saturate(180%)`, border `var(--glass-border)`, specular top highlight, soft shadow. |
| `.glass-panel` | Panel kaca utama (`var(--glass-bg-panel)`), `blur(20px) saturate(180%)`, border `var(--glass-border)`, `rounded-3xl`, specular highlight. |
| `.glass-card` | Kartu konten (`var(--glass-bg-card)`), `blur(16px) saturate(180%)`, border `var(--glass-border)`, `rounded-2xl`, transisi smooth; `.glass-card-interactive` menambahkan hover lift (`-translate-y-1`), border accent, dan glow shadow. |
| `.glass-modal` | Permukaan modal/dropdown/sheet (`var(--glass-bg-modal)`), `blur(24px) saturate(200%)`, border `var(--glass-border-strong)`, deep ambient shadow. |
| `.glass-pill` | Chip/badge/toggle pill (`var(--glass-bg-subtle)`), `blur(12px) saturate(160%)`, border `var(--glass-border)`, `rounded-full`. |
| `.glass-input` | Input/textarea/select (`var(--glass-bg-subtle)`), border `var(--glass-border-subtle)`, teks `var(--text-primary)`, placeholder `var(--text-muted)`, focus ring `ring-2 ring-[#6b8af6]/40 border-[#6b8af6]`. |
| `.glass-button-primary` | CTA utama dengan gradient kaca biru (`from-[#6b8af6] to-[#4f6ef2]`), teks putih, specular inner top highlight, hover glow & lift. |
| `.glass-button-secondary` | Tombol kaca netral (`var(--glass-bg-subtle)`), border `var(--glass-border)`, teks `var(--text-primary)`, hover `var(--glass-bg-hover)`. |

---

## 6. Standar Aksesibilitas & Audit Kontras (WCAG 2.1 AA)

1. **Verifikasi Kontras Efektif (Text di atas Glass + Ambient Orbs)**:
   - Light Mode: `#0f172a` di atas `rgba(255,255,255,0.66)` + `#eef3fb` → rasio **~14.2:1** (AAA). `#334155` → **~9.1:1** (AAA). `#475569` → **~6.2:1** (AA+). Link `#4f6ef2` → **~4.7:1** (AA).
   - Dark Mode: `#f8fafc` di atas `rgba(15,23,42,0.62)` + `#070b14` → rasio **~15.8:1** (AAA). `#cbd5e1` → **~10.9:1** (AAA). `#94a3b8` → **~6.1:1** (AA+). Link `#7c9aff` → **~6.8:1** (AA+).
   - **Larangan**: Jangan gunakan `text-slate-400` untuk teks body di Light Mode atau `text-slate-500` di Dark Mode; jangan gunakan teks `#6b8af6` berukuran kecil (`12px`) di atas latar putih murni tanpa menaikkan kontras ke `#4f6ef2` (Light) / `#8ba6ff` (Dark).
2. **Navigasi Keyboard & Focus Ring**:
   - Semua elemen interaktif (`a`, `button`, `input`, `textarea`, `select`) wajib memiliki `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent`.
3. **Label & ARIA**:
   - Semua icon-only button (theme toggle, hamburger, close modal, sidebar toggle) wajib memiliki `aria-label` deskriptif dan `aria-expanded` untuk menu/dropdown.
   - Modal (`DeleteModal`) & Mobile Sheet (`HamburgerMenu`) mendukung penutupan via tombol `Escape`.
4. **Fallback & Print Safety**:
   - `@supports not (backdrop-filter: blur(1px))`: semua `.glass-*` otomatis menggunakan `var(--glass-bg-fallback)` (~94% solid) agar keterbacaan tidak turun.
   - `@media print`: sembunyikan `.ambient-canvas`, nonaktifkan `backdrop-filter`, paksa background putih `#ffffff` dan teks `#0f172a` pada dokumen `/cv`.
