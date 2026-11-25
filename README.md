# Elora — Design System Studio

Elora is a Linear-inspired design system token generator and visual design studio built with React 19, TypeScript, Tailwind CSS v4, Zustand, `culori`, and `apca-w3`.

## Features

- **Achromatic Studio Chrome (`--elora-*`)**: Strictly neutral `chroma: 0` Light & Dark modes so the UI never distorts brand color evaluation.
- **OKLCH Color Engine**: 50–950 perceptually uniform color ramps, parabolic chroma tapering, sRGB gamut clamping, neutral tint modes (`pure`, `warm`, `cool`, `brand`), custom color ramps & semantic tokens with drag-to-reorder, and live WCAG 2.1 / APCA contrast auditing.
- **Fluid Typography, Spacing & Radius**: `clamp()` scales (`cqw` in live preview, `vw` in exports), Google Fonts loader, `H1`–`H6` + custom type roles, and extensible scale & spacing steps.
- **Container-Responsive Live Preview**: Resizable preview stage (`375px`, `768px`, `1280px`, `Fluid`, plus drag handles) with Marketing, SaaS UI, Editorial, and Token Specimen templates.
- **Production Exports & Sharing**: CSS Variables (`tokens.css`), Tailwind CSS v4 (`theme.css`), W3C DTCG 2025.10 (`tokens.json`), SCSS (`_tokens.scss`), `.zip` archive download, and `lz-string` shareable `#s=` URLs.

## Scripts

```bash
npm install
npm run dev      # Start Vite dev server
npm test         # Run Vitest unit tests
npm run build    # Type-check and build dist/
```
