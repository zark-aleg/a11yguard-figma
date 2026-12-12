# A11yGuard — WCAG 2.2 & ADA Accessibility Auditor for Figma

Lightweight, privacy-first Figma plugin + free WCAG 2.2 contrast web tool.

- **Live Free Contrast Checker:** https://zark-aleg.github.io/a11yguard-figma/
- **A11yGuard Pro ($29 one-time, no subscription):** https://edisonlight744.gumroad.com/l/omiuh

## Features
- **WCAG 2.2 AA & AAA Contrast:** Accurate sRGB luminance with alpha compositing over inherited parent backgrounds, normal vs. large text (24px+ or 18.66px+ bold), and 3:1 UI non-text contrast (SC 1.4.11).
- **Touch Target Checks (SC 2.5.8):** Flags interactive elements below `24x24px` (critical) and `44x44px` (mobile warning).
- **Hue-Preserving 1-Click Auto-Fix:** Binary-searches lightness along the original HSL hue/saturation to keep brand identity intact.
- **Pro Features ($29 one-time via Gumroad License API):** Full-page audits, Batch Fix All, Canvas Audit Badges, and Client-Ready HTML/PDF & CSV Compliance Reports.

## Load in Figma Desktop
1. Open **Figma Desktop** → **Plugins** → **Development** → **Import plugin from manifest...**
2. Select `plugin/manifest.json`.
3. Select any frame and run **A11yGuard**.
