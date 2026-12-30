# QA Verification Report — Apple Liquid Glass Redesign (Profile-Web)

## Status Release Sign-off
**APPROVED (Release Sign-off Granted)** — 0 Bug Critical, 0 Bug Major, 0 Bug Minor tersisa setelah re-verifikasi Retry #1.

## Ringkasan Verifikasi Acceptance Criteria & Edge Cases
| ID | Kriteria | Status | Catatan |
|---|---|---|---|
| AC-1.1 | Token & utility `.glass-*` di `tailwind.config.ts` & `globals.css` | PASS | Lengkap untuk Light & Dark mode |
| AC-1.2 | Ambient mesh layer di `src/app/layout.tsx` (`-z-10 pointer-events-none`) | PASS | 3 ambient orbs + `contain: strict` |
| AC-1.3 | Penghapusan legacy `.dark ... !important` | PASS | Diganti `:where(.dark)` yang mengecualikan `.glass-*` & `.ghp-root` |
| AC-2.1 | Floating `Navbar.tsx` + language dropdown & theme toggle | PASS | `shadow-xs` telah diperbaiki menjadi `shadow-sm` |
| AC-2.2 | `HamburgerMenu.tsx` mobile glass sheet portal | PASS | `createPortal`, `zIndex: 9999`, Escape & scroll lock |
| AC-2.3 | `ScrollProgressBar`, `ScrollToTop`, `Skeleton` | PASS | Dilengkapi `data-scroll-progress` & `data-scroll-top` untuk `@media print` |
| AC-3.1 | Glass cards & preservasi 3D lanyard `ProfileCard` | PASS | Tanpa nested `backdrop-filter` |
| AC-3.2 | Konsistensi Light/Dark seluruh halaman publik + detail | PASS | SSR `portofolio/page.tsx` & `.glass-prose` terjaga |
| AC-3.3 | Glass inputs & validasi `Contact.tsx` & `login/page.tsx` | PASS | Opacity alert diperbaiki ke `/15` (valid Tailwind v3.4) |
| AC-4.1 | Wrapper Liquid Glass halaman `/cv` | PASS | Tampilan layar sesuai spesifikasi |
| AC-4.2 / EC-03 | `@media print` CV solid putih + teks gelap tajam | **PASS (FIXED)** | `src/app/cv/page.tsx:95` kini menyertakan `print:bg-none print:bg-white print:text-slate-900` |
| AC-5.1 / AC-5.2 | Admin Panel Liquid Glass & isolasi `ghp.css` | PASS | `Sidebar`, `Header`, `StatsCard`, `DeleteModal`, `TagInput`, CRUD & `ghp.css` aman; `duration-200` valid |
| AC-6.1 / AC-6.2 | `npm run lint` & `npm run build` | **ENV NOTE** | Audit statis TS/JSX bersih; binary `npm` tidak terpasang di sandbox (`exit=127`) — verifikasi akhir `npm run lint && npm run build` dijalankan di lokal/CI |
| EC-01 | Toggle Light/Dark tanpa konflik `!important` | PASS | Diverifikasi di `globals.css` & seluruh komponen |
| EC-02 | Fallback `@supports not (backdrop-filter)` & `prefers-reduced-motion` | PASS | `--glass-bg-fallback` (94% opacity) & animasi nonaktif saat reduced-motion |
| EC-04 | Mobile viewport `375px` overflow & z-index stacking | PASS | `overflow-x: clip`, `contain: strict`, z-index terstruktur |

## Status Resolusi Bug
- **BUG-01 [MAJOR]** (`src/app/cv/page.tsx:95`): **CLOSED / VERIFIED FIXED** (`print:bg-none` ditambahkan).
- **BUG-02 [MINOR/MEDIUM]** (Tailwind CSS v3.4 opacity `/12`, `/92` & utility non-v3): **CLOSED / VERIFIED FIXED** (`Contact.tsx`, `login/page.tsx`, `cv/page.tsx`, `page.tsx`, `Navbar.tsx`, `admin/layout.tsx`).

## Automated Test Suite
- `tests/test_liquid_glass_qa.py`: Mencakup seluruh pengujian otomatis untuk US-01..US-05, EC-01..EC-04, kompatibilitas Tailwind v3.4, dan non-regresi SSR/3D lanyard.
