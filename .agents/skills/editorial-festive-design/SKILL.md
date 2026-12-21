---
name: editorial-festive-design
description: >-
  Design system and look-and-feel guidelines for La Correspondencia de Santa using
  a red, blue, and gold festive editorial palette. Use this skill when updating
  UI components, styling, postcards, or layout in this project.
---

# Editorial Festive Design Skill (Red, Blue & Gold)

Apply this design system when building or refining the visual appearance of **La Correspondencia de Santa** so the interface feels like an authentic, high-craft North Pole postal experience.

## 1. Color Palette & Contrast Rules

- **Deep Midnight Blue (Structure, Headers, Active Tabs)**:
  - Primary Navy: `#0f2342`
  - Secondary Royal Blue: `#183561`
  - Pair with `#fbf7ef` or `#f5d78e` text on dark backgrounds.
- **Festive Crimson Red (Primary Actions, Stamps, Airmail Accents)**:
  - Primary Red: `#991b1b` (hover: `#7f1d1d`)
  - Soft Red Tint: `#fef2f2` with `#991b1b` text for high contrast.
- **Antique Gold (Borders, Badges, Highlights)**:
  - Gold Accent: `#c89b3c` / `#d4af37`
  - Dark Gold Text (on light surfaces): `#7c580f`
  - Light Champagne Gold (on `#0f2342` dark blue): `#f5d78e`
- **Warm Letter-Paper Surfaces & Ink**:
  - Page Background: `#f4ede0` (warm vintage stationery paper with subtle radial depth)
  - Card / Postcard Surface: `#fffdf8` and `#fbf7ef`
  - Primary Ink: `#172030` (WCAG AAA contrast on ivory/cream)
  - Secondary Ink: `#3d4756`

## 2. Typography & Hierarchy

- Use `font-serif` (`Lora`) for main titles, postcard headers, and Santa's letter body.
- Use `font-sans` (`Plus Jakarta Sans`) for form labels, inputs, chips, tabs, and metadata.
- Keep line-height generous (`leading-relaxed`) on letter text and postcard copy.

## 3. Postcard & Component Craft

- **Airmail Border (`.postal-borde`)**: Use alternating diagonal stripes in red (`#991b1b`), blue (`#0f2342`), gold (`#c89b3c`), and warm ivory (`#fbf7ef`).
- **Cards & Containers**: Rounded `rounded-2xl`, subtle gold/warm borders (`border-[#d6c29d]`), soft elevation (`shadow-lg` / `shadow-md`), and clear visual separation between the form panel and the mailbox panel.
- **Interactive States**: Distinct hover states, accessible `focus:ring-2` in gold/blue, and clear loading feedback (`"Los elfos están entregando tu carta..."`).

## 4. Verification

After any UI or CSS update:
1. Run `npx tsc --noEmit`, `npm run lint`, and `npm run build` to confirm zero errors.
2. Check that all text on `#0f2342`, `#991b1b`, `#fffdf8`, and `#f4ede0` maintains strong contrast.
