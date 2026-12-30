# PRD: Apple Liquid Glass Redesign — Profile-Web (Muhammad Ade Dzakwan)

## 1. Ringkasan Produk
Transformasi menyeluruh antarmuka web profil pribadi **Muhammad Ade Dzakwan** (Mahasiswa Sistem Informasi ITS semester 7 menuju 8) pada repository Next.js 15 + Tailwind CSS 3 (`Profile-Web`) menjadi estetika **Apple Liquid Glass**. Desain baru menghadirkan permukaan kaca transparan (*translucent frosted glass*), `backdrop-blur` + saturasi lembut, border tipis bercahaya (*luminous specular edge*), bayangan berlapis lembut (*soft ambient elevation*), serta latar belakang *ambient gradient mesh* halus agar efek refraksi kaca terasa nyata dan tetap nyaman dibaca di **Light Mode** maupun **Dark Mode**.

## 2. Tujuan & Metrik Keberhasilan
1. **Konsistensi Visual Liquid Glass 100%**: Seluruh halaman publik dan panel admin menggunakan sistem token & utility Liquid Glass yang terpadu.
2. **Kenyamanan Light & Dark Mode**: Transisi tema via `ThemeContext` (`.dark` class) berjalan mulus tanpa konflik `!important` lama, dengan kontras teks memenuhi standar keterbacaan WCAG AA (>= 4.5:1 untuk teks body, >= 3:1 untuk teks besar/ikon).
3. **Zero Functional Regression**: Seluruh fitur eksisting (multi-bahasa ID/EN/DE via `LanguageContext`, animasi lanyard 3D `ProfileCard`, filter experience/blog/portfolio, form contact, export/print CV, dan CRUD Admin Panel) tetap berfungsi penuh tanpa mengubah backend/database.
4. **Build & Lint Hijau**: `npm run lint` dan `npm run build` lulus tanpa error TypeScript/Next.js.

## 3. Scope (In-Scope)
Modifikasi langsung pada file frontend nyata di repository:
- **Design System & Foundation**:
  - `tailwind.config.ts` (custom colors, glass shadows, backdrop blur/saturate tokens, keyframe animasi ambient halus).
  - `src/app/globals.css` (CSS variables light/dark untuk Liquid Glass, utility classes `.glass-panel`, `.glass-card`, `.glass-nav`, `.glass-pill`, `.glass-input`, `.glass-button`, refactor/pembersihan aturan `.dark ... !important` lama yang merusak transparansi kaca, `@supports not (backdrop-filter)` fallback, `prefers-reduced-motion`, serta `@media print` untuk CV).
  - `src/app/layout.tsx` (ambient liquid mesh background layer non-interaktif `pointer-events-none` yang responsif terhadap light/dark mode).
- **Navigasi & Komponen Global (`src/components/`)**:
  - `Navbar.tsx` (floating translucent Apple Liquid Glass bar/pill, active state pill, theme toggle & language dropdown berkaca).
  - `HamburgerMenu.tsx` (mobile glass sheet overlay dengan kontras teks jelas di light & dark mode).
  - `ScrollProgressBar.tsx`, `ScrollToTop.tsx`, `Skeleton.tsx`.
- **Komponen & Halaman Publik (`src/app/` & `src/components/`)**:
  - Home: `src/app/page.tsx` (Hero, About, Experience, Portfolio, Blog, Contact Footer), `ProfileCard.tsx`, `ExperienceCard.tsx`, `PortfolioCard.tsx`, `BlogCard.tsx` (`BlogCard` & `FeaturedBlogCard`), `Contact.tsx`, `GitHubProgress.tsx`.
  - Halaman publik lainnya: `src/app/about/page.tsx`, `src/app/experience/page.tsx`, `src/app/experience/[id]/page.tsx`, `src/app/portofolio/PortfolioClient.tsx`, `src/app/portofolio/[id]/page.tsx`, `src/app/blog/page.tsx`, `src/app/blog/[slug]/page.tsx`, `src/app/contact/page.tsx`, `src/app/cv/page.tsx`, `src/app/login/page.tsx`.
- **Admin Panel UI (`src/app/admin/`)**:
  - `src/app/admin/layout.tsx`, `src/app/admin/components/Sidebar.tsx`, `src/app/admin/components/Header.tsx`, `src/app/admin/components/StatsCard.tsx`, `src/app/admin/components/DeleteModal.tsx`, `src/app/admin/components/TagInput.tsx`, `src/app/admin/page.tsx`, serta penyelarasan container card/tabel/form pada halaman CRUD admin.

## 4. Non-Goals (Out-of-Scope)
- Tidak mengubah endpoint API (`src/app/api/**`), query/model database (`src/lib/db/**`), maupun skrip migrasi (`database/**`).
- Tidak mengubah konfigurasi Docker/deployment (`Dockerfile`, `docker-compose*.yml`, `next.config.ts`) kecuali jika ada isu build yang sifatnya wajib dan disetujui.
- Tidak mengubah logika autentikasi, struktur data, atau menghapus fitur `LanguageContext` (ID/EN/DE), `ThemeContext`, maupun interaktivitas `ProfileCard`.
- Tidak menambah dependensi npm eksternal baru yang tidak diperlukan (gunakan Tailwind CSS, CSS native, Framer Motion, dan Lucide/React Icons yang sudah ada).

## 5. User Stories & Acceptance Criteria

### US-01: Sistem Token & Fondasi Apple Liquid Glass
**Sebagai** pengunjung situs, **saya ingin** merasakan kedalaman visual kaca tembus pandang yang elegan di latar belakang halaman, **agar** tampilan profil terasa modern seperti desain Apple Liquid Glass.
- **AC-1.1**: `tailwind.config.ts` dan `src/app/globals.css` mendefinisikan token CSS variables & utility classes Liquid Glass (translucent background, `backdrop-filter: blur(...) saturate(...)`, luminous top/outer border, inner specular highlight, dan soft multi-layer shadow) untuk Light Mode dan Dark Mode.
- **AC-1.2**: `src/app/layout.tsx` menampilkan *ambient gradient mesh / soft glowing orbs* di lapisan belakang (`-z-10 pointer-events-none`) sehingga efek `backdrop-blur` pada navbar dan kartu terlihat nyata di Light maupun Dark Mode.
- **AC-1.3**: Aturan legacy `.dark .bg-white !important` dan `.dark nav !important` di `globals.css` direfactor/dihapus konflik spesifisitasnya sehingga elemen kaca tetap mempertahankan transparansi dan specular border di Dark Mode.

### US-02: Navigasi & Kontrol Global Liquid Glass
**Sebagai** pengunjung desktop maupun mobile, **saya ingin** navbar, dropdown bahasa, toggle tema, dan menu mobile tampil sebagai permukaan kaca melayang yang intuitif.
- **AC-2.1**: `Navbar.tsx` menggunakan desain *floating glass bar* dengan efek frosted blur, border tipis bercahaya, indikator halaman aktif, serta dropdown bahasa dan tombol tema bergaya glass pill.
- **AC-2.2**: `HamburgerMenu.tsx` menampilkan overlay/drawer frosted glass yang responsif pada mobile dengan kontras tinggi (teks terbaca jelas di Light & Dark Mode) dan tombol tutup yang mudah dijangkau.
- **AC-2.3**: `ScrollProgressBar.tsx`, `ScrollToTop.tsx`, dan `Skeleton.tsx` selaras dengan palet warna dan transparansi Liquid Glass.

### US-03: Transformasi Halaman & Komponen Publik
**Sebagai** pengunjung/rekruter, **saya ingin** seluruh halaman profil (`Home`, `About`, `Experience`, `Portfolio`, `Blog`, `Contact`, `Login`) memiliki kartu, form, filter tabs, dan badge berkaca yang seragam.
- **AC-3.1**: Seluruh kartu (`ProfileCard`, `ExperienceCard`, `PortfolioCard`, `BlogCard`, `FeaturedBlogCard`) menggunakan glass surface, luminous border pada hover, dan transisi elevasi lembut tanpa merusak animasi lanyard 3D `ProfileCard`.
- **AC-3.2**: Halaman `Home`, `About`, `Experience`, `Portfolio`, `Blog`, `Contact`, dan `Login` (beserta halaman detail `[id]`/`[slug]`) seluruhnya mendukung Light & Dark Mode secara konsisten tanpa teks tak terbaca (mis. teks gelap di atas kaca gelap atau teks putih di atas kaca terang).
- **AC-3.3**: Form `Contact.tsx` dan `Login` menggunakan glass input fields dengan focus ring bercahaya yang jelas untuk aksesibilitas keyboard.

### US-04: Halaman CV Ramah Cetak & Export PDF
**Sebagai** rekruter/pemilik profil, **saya ingin** halaman `/cv` tampil modern dengan wrapper Liquid Glass di layar namun tetap bersih dan tajam saat dicetak atau diekspor ke PDF.
- **AC-4.1**: Wrapper navigasi/toolbar dan preview container `/cv` menggunakan styling Liquid Glass saat dilihat di browser.
- **AC-4.2**: Aturan `@media print` memastikan latar belakang cetak tetap solid putih dengan teks gelap tajam dan tanpa artefak `backdrop-filter`/ambient orbs.

### US-05: Admin Panel Liquid Glass
**Sebagai** pemilik profil (admin), **saya ingin** dashboard dan manajemen konten di `/admin` memiliki estetika Apple Liquid Glass yang konsisten dengan situs publik.
- **AC-5.1**: `src/app/admin/layout.tsx`, `Sidebar.tsx`, `Header.tsx`, `StatsCard.tsx`, `DeleteModal.tsx`, dan `TagInput.tsx` menggunakan translucent frosted glass surfaces, border tipis bercahaya, dan mendukung toggle Light/Dark Mode dari `Header`.
- **AC-5.2**: Halaman dashboard (`src/app/admin/page.tsx`) dan container tabel/form CRUD tetap rapi, responsif (desktop & mobile drawer sidebar), serta tidak memutus fungsi CRUD maupun workspace `/admin/projects`.

### US-06: Verifikasi Kualitas Kode, Lint & Build
**Sebagai** tim engineering, **saya ingin** memastikan tidak ada error TypeScript, ESLint, atau Next.js production build setelah redesign.
- **AC-6.1**: `npm run lint` lulus tanpa error.
- **AC-6.2**: `npm run build` lulus penuh menghasilkan bundle produksi tanpa error kompilasi/SSR.

### Skenario Negatif & Edge Cases (Wajib Diverifikasi QA — Merujuk Episodic Memory `ep-ede03dc5`)
- **EC-01 (Konflik Dark Mode Legacy)**: Saat toggle tema dipindah berulang kali antara Light dan Dark Mode di semua halaman (termasuk `/blog/[slug]` prose & `/admin`), tidak ada elemen kaca yang berubah menjadi blok solid gelap/putih buram akibat `!important` legacy atau teks yang menjadi tidak terbaca.
- **EC-02 (Fallback Browser & Reduced Motion)**: Pada browser tanpa dukungan `backdrop-filter` (`@supports not (backdrop-filter: blur(1px))`), permukaan kaca fallback ke warna semi-solid ber-opacity tinggi (~92%) agar teks tetap terbaca. Saat `prefers-reduced-motion: reduce` aktif, animasi ambient orb/hover berlebih diminimalkan.
- **EC-03 (CV Print / PDF Export)**: Saat halaman `/cv` dicetak/export PDF, elemen ambient background dan efek blur dinonaktifkan via `@media print` sehingga dokumen CV tidak terpotong atau kabur.
- **EC-04 (Mobile Overflow & Z-Index Stacking)**: Pada viewport mobile (`375px`), tidak ada horizontal scroll/overflow dari ambient orbs maupun floating navbar; dropdown bahasa, `HamburgerMenu` portal, dan `DeleteModal` memiliki lapisan `z-index` yang benar tanpa tertutup elemen lain.

## 6. Risiko & Mitigasi
| Risiko | Dampak | Mitigasi |
|---|---|---|
| Legacy `.dark ... !important` di `globals.css` menimpa utility Liquid Glass | Tinggi | Architect & Frontend #1 mengaudit dan merefactor `globals.css` sejak Task T-02 menggunakan CSS variables & layer Tailwind yang bersih. |
| Overuse `backdrop-filter: blur()` pada banyak elemen bertumpuk menyebabkan lag GPU | Sedang | Batasi blur radius terukur (`12px–24px`), hindari nested `backdrop-filter` berlapis tanpa perlu, gunakan `will-change` secara hemat. |
| Kontras teks rendah di atas kaca transparan (terutama di atas gradient/orbs) | Tinggi | UI/UX menetapkan opacity permukaan & token warna teks kontras tinggi untuk Light & Dark mode; QA memverifikasi kontras. |
| Regresi tampilan `/admin/projects` (`ghp.css`) atau SSR `src/app/portofolio/page.tsx` | Sedang | Jaga `PortfolioPage` tetap Server Component dan hindari merusak selector spesifik `ghp.css`. |

## 7. Backlog Teknis Terurut (Bebas Dependensi Sirkular)
1. **T-01 (UI/UX)**: Menyusun spesifikasi Design System Apple Liquid Glass (`DESIGN_SYSTEM.md`: palette light/dark, opacity, blur/saturate, specular border, shadow, ambient canvas, states, dan aturan kontras). *(Deps: -)*
2. **T-02 (Architect)**: Merancang arsitektur styling Tailwind + `globals.css` (strategi migrasi `.dark !important`, konvensi utility classes `.glass-*`, strategi performa GPU & `@media print` fallback). *(Deps: T-01)*
3. **T-03 (Frontend #1)**: Implementasi fondasi nyata pada `tailwind.config.ts`, `src/app/globals.css`, dan `src/app/layout.tsx` (ambient mesh background). *(Deps: T-02)*
4. **T-04 (Frontend #1)**: Redesign navigasi & komponen global (`Navbar.tsx`, `HamburgerMenu.tsx`, `ScrollProgressBar.tsx`, `ScrollToTop.tsx`, `Skeleton.tsx`) serta kartu utama (`ProfileCard`, `ExperienceCard`, `PortfolioCard`, `BlogCard`, `Contact`, `GitHubProgress`). *(Deps: T-03)*
5. **T-05 (Frontend #1)**: Redesign seluruh halaman publik (`/`, `/about`, `/experience`, `/experience/[id]`, `/portofolio`, `/portofolio/[id]`, `/blog`, `/blog/[slug]`, `/contact`, `/cv` dengan print fallback, `/login`). *(Deps: T-04)*
6. **T-06 (Frontend #2)**: Redesign Admin Panel (`src/app/admin/layout.tsx`, `Sidebar.tsx`, `Header.tsx`, `StatsCard.tsx`, `DeleteModal.tsx`, `TagInput.tsx`, `src/app/admin/page.tsx`, dan halaman CRUD admin) agar selaras dengan token Liquid Glass Light & Dark mode. *(Deps: T-03 — dapat berjalan paralel dengan T-04/T-05)*
7. **T-07 (Architect)**: Code review kesesuaian token, performa `backdrop-filter`, kebersihan CSS, dan zero-regression terhadap backend/API. *(Deps: T-05, T-06)*
8. **T-08 (QA Tester)**: Verifikasi `npm run lint`, `npm run build`, audit seluruh AC & 4 skenario negatif/edge cases (EC-01 s.d. EC-04). *(Deps: T-07)*

## 8. Komposisi Tim (`team_plan`)
- `ui-ux` (1): Design System Apple Liquid Glass & panduan kontras Light/Dark Mode.
- `architect` (1): Arsitektur CSS/Tailwind refactor, guardrails performa, dan code review.
- `frontend` (2): Frontend #1 fokus fondasi + public site; Frontend #2 fokus Admin Panel + sinkronisasi komponen.
- `qa-tester` (1): Verifikasi build/lint, audit AC, dan validasi edge cases.
- `backend` (0), `data-engineer` (0), `mobile` (0), `devops` (0): Tidak diperlukan karena scope murni UI/UX & Frontend.
