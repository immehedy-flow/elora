# Elora — Design System Studio

![Elora Design System Studio](docs/elora-studio.png)

**Elora** is a Linear-inspired design system token generator and visual design studio built with React 19, TypeScript, Tailwind CSS v4, Zustand, `culori`, and `apca-w3`.

## Highlights

- **Achromatic Studio Chrome (`--elora-*`)**: Strictly neutral `chroma: 0` Light & Dark modes so the app UI never distorts brand color evaluation.
- **OKLCH Color Engine**: 50–950 perceptually uniform color ramps, parabolic chroma tapering, sRGB gamut clamping, neutral tint modes (`pure`, `warm`, `cool`, `brand`), custom color ramps & semantic tokens with drag-to-reorder, and live WCAG 2.1 / APCA contrast auditing.
- **Fluid Typography, Spacing & Radius**: `clamp()` scales (`cqw` in live preview, `vw` in exports), dynamic Google Fonts loader, `H1`–`H6` + custom type roles, extensible scale & spacing steps, and 11 curated starter presets.
- **Container-Responsive Live Preview**: Resizable preview canvas (`375px`, `768px`, `1280px`, `Fluid`, plus drag handles) with Marketing, SaaS UI, Editorial, and Token Specimen templates.
- **Production Exports & Sharing**: CSS Variables (`tokens.css`), Tailwind CSS v4 (`theme.css`), W3C DTCG 2025.10 (`tokens.json`), SCSS (`_tokens.scss`), `.zip` archive download, and `lz-string` shareable `#s=` URLs.

## Getting Started

```bash
npm install
npm run dev      # Start Vite dev server
npm test         # Run Vitest unit tests
npm run build    # Type-check and build dist/
```

## Tech Stack

- **Core:** React 19, TypeScript, Vite
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **State & History:** Zustand v5, `zundo` (undo/redo)
- **Color & Contrast:** `culori`, `apca-w3`
- **UI Primitives & Export:** Radix UI, Lucide Icons, Shiki, JSZip, `lz-string`

## License

[MIT](LICENSE)
