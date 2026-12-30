# Architecture Decision Record (ADR-001): Apple Liquid Glass Styling Architecture

## Status
Accepted — Implemented core boilerplate (`tailwind.config.ts`, `src/app/globals.css`) for parallel Frontend #1 and Frontend #2 execution.

## Context
Repository `Profile-Web` (Next.js 15 + React 19 + Tailwind CSS 3.4) previously implemented Dark Mode via 200+ lines of `.dark ... !important` overrides in `src/app/globals.css`. Those legacy rules caused severe architectural conflicts with an **Apple Liquid Glass** redesign:
1. `.dark .section { background-color: #0f172a !important; }` painted opaque dark backgrounds over sections, hiding ambient gradient mesh layers needed for glass refraction.
2. `.dark .bg-white !important` and `.dark input !important` stripped translucency from glass cards and inputs.
3. `.dark nav !important` hijacked both the public `Navbar` and the `<nav>` element inside `Admin Sidebar`.
4. `.dark .hamburger-overlay { background-color: #05081c !important; backdrop-filter: none !important; }` blocked frosted glass on mobile navigation.
5. `src/app/admin/projects/ghp.css` relies on isolated GitHub Primer CSS variables (`.ghp-root`) and must not regress.

## Architecture Decisions

### 1. CSS Custom Properties + `@layer components` Contract (Zero `!important`)
- All Liquid Glass tokens are defined as CSS variables under `:root` (Light Mode) and `.dark` (Dark Mode) in `src/app/globals.css` and mapped into `tailwind.config.ts`.
- Reusable glass primitives live in `@layer components` (so Tailwind `@layer utilities` can still override spacing, border-radius, or layout cleanly):
  - `.glass-panel` — standard frosted container (`blur(18px) saturate(180%)`, specular inset border, soft shadow)
  - `.glass-elevated` — dropdowns, modals, popovers (`blur(24px)`, stronger luminous border)
  - `.glass-card` / `.glass-card-interactive` — cards with subtle `-3px` hover elevation & luminous border
  - `.glass-nav` — floating translucent navigation bar (`blur(24px)`)
  - `.glass-pill` — standalone glass badge/tab (`blur(12px)`)
  - `.glass-pill-nested` — badge/chip **inside** an existing glass surface (**NO nested `backdrop-filter`**)
  - `.glass-input` — translucent form input/textarea/select with luminous `--accent-primary` focus ring
  - `.glass-button` / `.glass-button-primary` — secondary frosted button & signature blue glass CTA
  - `.glass-sidebar` / `.glass-header` — Admin Panel navigation surfaces
  - `.hamburger-overlay` — theme-aware frosted mobile sheet
  - `.glass-prose` — clean Markdown prose styling for `/blog/[slug]` without `!important`

### 2. Zero-Specificity Legacy Migration Guard (`:where(.dark)`)
- All legacy `!important` rules in `globals.css` have been removed.
- To prevent un-migrated admin CRUD subpages (e.g., raw `bg-white` forms) from breaking in Dark Mode during parallel development, low-specificity `:where(.dark)` fallbacks (`specificity: 0,0,0`) are provided. They explicitly exclude `[class*="glass-"]` and `.ghp-root` / `.ghp-root *`, and are trivially overridden by any Tailwind `dark:*` class.

### 3. Ambient Mesh Layer Contract (`src/app/layout.tsx`)
Frontend #1 must render the non-interactive ambient background layer inside `RootLayout`:
```tsx
<div className="ambient-mesh" aria-hidden="true">
  <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#6b8af6]/25 dark:bg-[#6b8af6]/20 blur-3xl animate-ambient-float" />
  <div className="absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-sky-400/20 dark:bg-sky-400/15 blur-3xl animate-ambient-float-slow" />
  <div className="absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-indigo-400/20 dark:bg-violet-500/15 blur-3xl animate-ambient-float" />
</div>
```
- Because `.ambient-mesh` uses `position: fixed; inset: 0; z-index: -10; pointer-events: none; overflow: hidden; contain: strict;`, orbs never cause horizontal scroll on `375px` mobile viewports (EC-04).
- Page wrappers (`src/app/page.tsx`, `/about`, `/blog`, `/admin/layout.tsx`, etc.) MUST use `bg-transparent` instead of opaque `bg-slate-50` / `bg-gray-50` so the ambient canvas shines through glass cards.

### 4. GPU & `backdrop-filter` Performance Guardrails
1. **Blur Cap**: Max `24px` (`--glass-blur-lg`). Standard cards use `18px`; small pills use `12px`.
2. **No Nested `backdrop-filter`**: Never place `.glass-pill` or `backdrop-blur-*` inside a `.glass-card`, `.glass-panel`, or `.glass-nav`. Use `.glass-pill-nested` instead.
3. **GPU-Only Motion**: Animate only `transform` and `opacity` (never animate `backdrop-filter` or `filter`).
4. **Z-Index Stacking Contract (EC-04)**:
   - Ambient mesh: `-z-10`
   - Sticky/Floating Navbar & Admin Header: `z-40` / `z-50`
   - Language Dropdown / Popovers: `z-50`
   - Admin Mobile Sidebar Overlay: `z-40`, Drawer: `z-50`
   - Public `HamburgerMenu` Portal & `DeleteModal` / `ImageModal`: `z-[9999]`
5. **Fallback & Reduced Motion (EC-02)**:
   - `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` falls back to `var(--glass-bg-fallback)` (~94% opacity).
   - `@media (prefers-reduced-motion: reduce)` disables ambient orb motion and hover lift transforms.

### 5. CV Print & PDF Export Contract (`/cv`, EC-03 & AC-4.2)
- Wrap non-printable controls (Back button, Download CTA bar) with `.no-print`.
- Add `cv-sheet` to the main CV container and `cv-print-section` to each `<section>` for clean page-break avoidance.
- Add `data-scroll-progress` to `ScrollProgressBar` and `data-scroll-top` to `ScrollToTop` so `@media print` hides them automatically.
- `@media print` strips `backdrop-filter`, shadows, and `.ambient-mesh`, forcing crisp `#ffffff` paper background and `#0f172a` text.

## Parallel Work Split & Code Review Checklist (T-07)
- **Frontend #1 (T-03..T-05)**: `src/app/layout.tsx` (ambient mesh), `src/components/*` (Navbar, HamburgerMenu, Cards, Contact, Skeleton, Scroll bars), and all public pages (`/` through `/login` & `/cv`).
- **Frontend #2 (T-06)**: `src/app/admin/layout.tsx`, `Sidebar.tsx`, `Header.tsx`, `StatsCard.tsx`, `DeleteModal.tsx`, `TagInput.tsx`, `src/app/admin/page.tsx`, and CRUD page wrappers. Do NOT modify `src/app/admin/projects/ghp.css` or API routes.
- **Architect Review Gate (T-07)**:
  - [ ] Zero `!important` dark-mode regressions in `globals.css`.
  - [ ] No nested `backdrop-filter` inside glass containers.
  - [ ] Zero changes to `src/app/api/**`, `src/lib/db/**`, or `database/**`.
  - [ ] All interactive components preserve `LanguageContext`, `ThemeContext`, and `ProfileCard` 3D lanyard physics.
  - [ ] `npm run lint` and `npm run build` pass cleanly.
