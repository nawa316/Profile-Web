import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read_text(rel_path: str) -> str:
    return (ROOT / rel_path).read_text(encoding="utf-8")


class TestLiquidGlassFoundation(unittest.TestCase):
    """US-01 & EC-01/EC-02: Design tokens, zero legacy !important, fallbacks."""

    def setUp(self):
        self.globals_css = read_text("src/app/globals.css")
        self.tailwind_cfg = read_text("tailwind.config.ts")
        self.root_layout = read_text("src/app/layout.tsx")

    def test_ac_1_1_tokens_and_glass_primitives_defined(self):
        for token in [
            "--bg-canvas",
            "--text-primary",
            "--glass-bg",
            "--glass-bg-elevated",
            "--glass-border",
            "--glass-specular",
            "--glass-shadow",
            "--glass-blur-md",
            "--glass-saturate",
        ]:
            self.assertIn(token, self.globals_css, f"Missing CSS token {token}")

        for cls in [
            ".glass-panel",
            ".glass-elevated",
            ".glass-card",
            ".glass-card-interactive",
            ".glass-nav",
            ".glass-pill",
            ".glass-pill-nested",
            ".glass-input",
            ".glass-button",
            ".glass-button-primary",
            ".glass-sidebar",
            ".glass-header",
            ".hamburger-overlay",
            ".glass-prose",
        ]:
            self.assertIn(cls, self.globals_css, f"Missing glass utility class {cls}")

        self.assertIn('darkMode: "class"', self.tailwind_cfg)

    def test_ac_1_2_ambient_mesh_in_root_layout(self):
        self.assertIn('className="ambient-mesh"', self.root_layout)
        self.assertIn('aria-hidden="true"', self.root_layout)
        self.assertIn("pointer-events: none;", self.globals_css)
        self.assertIn("z-index: -10;", self.globals_css)

    def test_ac_1_3_and_ec_01_no_legacy_dark_important_overrides(self):
        # Strip @media print and @media (prefers-reduced-motion) blocks where !important is intentional
        css_before_reduced_motion = self.globals_css.split("@media (prefers-reduced-motion")[0]
        self.assertNotIn(
            "!important",
            css_before_reduced_motion,
            "Found legacy !important override outside reduced-motion/print blocks",
        )
        self.assertIn(":where(.dark)", self.globals_css)
        self.assertIn(':not([class*="glass-"])', self.globals_css)
        self.assertIn(":not(.ghp-root)", self.globals_css)

    def test_ec_02_backdrop_fallback_and_reduced_motion(self):
        self.assertIn("@supports not ((backdrop-filter: blur(1px))", self.globals_css)
        self.assertIn("var(--glass-bg-fallback)", self.globals_css)
        self.assertIn("@media (prefers-reduced-motion: reduce)", self.globals_css)


class TestNavigationAndEdgeCases(unittest.TestCase):
    """US-02 & EC-04: Floating navbar, mobile portal, z-index & overflow guards."""

    def test_ec_04_mobile_overflow_and_z_index_stacking(self):
        globals_css = read_text("src/app/globals.css")
        navbar = read_text("src/components/Navbar.tsx")
        hamburger = read_text("src/components/HamburgerMenu.tsx")
        delete_modal = read_text("src/app/admin/components/DeleteModal.tsx")
        image_modal = read_text("src/components/ImageModal.tsx")

        self.assertIn("overflow-x: clip;", globals_css)
        self.assertIn("contain: strict;", globals_css)
        self.assertIn("z-50", navbar)
        self.assertIn("createPortal(", hamburger)
        self.assertIn("zIndex: 9999", hamburger)
        self.assertIn("z-[90]", delete_modal)
        self.assertIn("z-[9999]", image_modal)

    def test_ac_2_3_scroll_helpers_have_print_hooks(self):
        progress = read_text("src/components/ScrollProgressBar.tsx")
        scroll_top = read_text("src/components/ScrollToTop.tsx")
        self.assertIn("data-scroll-progress", progress)
        self.assertIn("data-scroll-top", scroll_top)


class TestCVPrintAndTailwindV3Compatibility(unittest.TestCase):
    """US-04 / EC-03 & Tailwind CSS 3.4 utility compatibility checks."""

    def test_ac_4_2_ec_03_cv_print_header_clears_gradient_background(self):
        cv_page = read_text("src/app/cv/page.tsx")
        self.assertIn("cv-sheet", cv_page)
        self.assertIn("cv-print-section", cv_page)
        self.assertIn("no-print", cv_page)

        # BUG-01 regression check: bg-gradient-to-r sets background-image,
        # so print:bg-white alone leaves the gradient painted behind dark print text.
        header_gradient_match = re.search(
            r'className="[^"]*bg-gradient-to-r[^"]*print:bg-white[^"]*"', cv_page
        )
        self.assertIsNotNone(header_gradient_match, "Expected CV header gradient block")
        self.assertIn(
            "print:bg-none",
            header_gradient_match.group(0),
            "BUG-01: CV header uses bg-gradient-to-r with print:bg-white but lacks print:bg-none, "
            "leaving the blue gradient background visible behind dark text when printed.",
        )

    def test_tailwind_v3_valid_opacity_modifiers(self):
        # Tailwind CSS 3.4 default opacity scale is multiples of 5 (0, 5, 10, ..., 95, 100).
        # Non-standard shorthands like /12 or /92 require arbitrary /[0.12] or /[0.92] in v3.
        files_to_check = [
            "src/components/Contact.tsx",
            "src/app/login/page.tsx",
            "src/app/cv/page.tsx",
            "src/app/page.tsx",
        ]
        invalid_pattern = re.compile(r"(?:bg|from|to|via|border|text)-[a-z0-9#\[\]-]+/(?:12|92)\b")
        violations = []
        for rel in files_to_check:
            content = read_text(rel)
            for match in invalid_pattern.finditer(content):
                violations.append(f"{rel}: {match.group(0)}")
        self.assertEqual(
            violations,
            [],
            f"BUG-02: Invalid Tailwind v3.4 opacity shorthands found (use /[0.12] or /10, /90): {violations}",
        )


class TestNonRegression(unittest.TestCase):
    """US-03 / US-05: SSR PortfolioPage & ProfileCard 3D lanyard preserved."""

    def test_portfolio_page_remains_server_component(self):
        portfolio_page = read_text("src/app/portofolio/page.tsx")
        self.assertNotIn("'use client'", portfolio_page)
        self.assertNotIn('"use client"', portfolio_page)
        self.assertIn("PortfolioModel.findAll()", portfolio_page)

    def test_profile_card_preserves_3d_lanyard(self):
        profile_card = read_text("src/components/ProfileCard.tsx")
        self.assertIn("buildRopePath", profile_card)
        self.assertIn('transformStyle: "preserve-3d"', profile_card)
        self.assertIn("glass-elevated", profile_card)


if __name__ == "__main__":
    unittest.main()
