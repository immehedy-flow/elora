# Elora — Technical Specification & Agent Blueprint

> **Purpose of this document:** This specification is the single source of truth for building **Elora** using an AI coding agent (Antigravity). Follow the architecture, visual constraints, math specifications, and phased roadmap strictly. Complete one phase at a time and verify all acceptance criteria before moving to the next.

---

## 1. Product Vision & Scope

**Elora** is a focused, Linear-inspired design system token generator and visual design studio built for small-to-medium brands and product teams.

### Core Goals
1. **Zero-clutter UX:** Fast, dense, keyboard-friendly workspace inspired by Linear (`linear.app`).
2. **Perceptually accurate tokens:** OKLCH-powered color ramps, mathematically fluid typography and spacing (`clamp()`), and cohesive global border radii.
3. **Honest visual evaluation:** Elora’s own UI uses a **strictly achromatic (0% saturation)** black/white/gray palette in both Dark and Light modes so the app chrome never distorts the user’s brand colors.
4. **Live, real-time preview:** Every token change updates an isolated preview canvas with multiple real-world content templates and live viewport resizing.
5. **Production-ready exports:** One-click copy, `.zip` export, and shareable URLs supporting CSS Variables, Tailwind CSS v4, W3C DTCG JSON (2025.10), and SCSS.

---

## 2. Agent Guardrails & Engineering Rules

Antigravity must adhere to these non-negotiable rules throughout every phase:
- **Zero Color Hue in App Chrome:** Never use Tailwind’s `slate`, `zinc`, `gray` (which has blue tint), or any colored accent (blue, purple, green) in Elora’s own UI chrome. Use **only** the `--elora-*` pure neutral grayscale CSS variables defined in Section 3.
  - *Exception:* Status contrast badges (`AAA`/`AA`/`Fail`) may use minimal muted indicators or monochromatic pill styles, and the user’s generated brand swatches/preview canvas render their actual brand colors.
- **Strict CSS Isolation:** All Elora UI styles must use `--elora-*` variables. All generated brand tokens must be scoped exclusively as inline CSS custom properties on `<div data-elora-preview>` so zero styles leak between the app and the preview.
- **Pure Math Engines:** Keep all color math, fluid `clamp()` math, radius derivation, and code exporters as pure TypeScript functions under `src/engines/` and `src/exporters/` with zero React dependencies.
- **Performance:** Dragging sliders or color pickers must stay at 60fps. Use fine-grained Zustand selectors so inspector edits do not re-render unrelated panels.
- **TypeScript Strictness:** No `any` types. All state, token structures, and exporter outputs must be strongly typed.

---

## 3. Art Direction & Elora UI Theme (`--elora-*`)

Elora supports **Dark Mode** (default) and **Light Mode** for its own UI chrome, toggled independently from the Brand Preview’s Light/Dark mode.

### 3.1 Strictly Achromatic Color Palette (`chroma: 0`)

| Token | Dark Mode | Light Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--elora-bg-canvas` | `#0A0A0A` | `#FAFAFA` | Outer workspace & canvas backdrop |
| `--elora-bg-panel` | `#111111` | `#FFFFFF` | Left rail, inspector panel, top toolbar |
| `--elora-bg-surface` | `#171717` | `#F4F4F4` | Inputs, cards, segmented control tracks |
| `--elora-bg-hover` | `#1F1F1F` | `#EAEAEA` | Hover states on rows, buttons, icon rail |
| `--elora-bg-active` | `#262626` | `#E0E0E0` | Active tabs, selected list items |
| `--elora-border-subtle` | `#222222` | `#E6E6E6` | 1px hairline dividers between panes |
| `--elora-border-strong` | `#363636` | `#CCCCCC` | Focused inputs, active control borders |
| `--elora-text-primary` | `#F5F5F5` | `#111111` | Headings, active labels, primary values |
| `--elora-text-secondary` | `#8F8F8F` | `#666666` | Section labels, helper text, inactive icons |
| `--elora-text-muted` | `#5C5C5C` | `#999999` | Placeholders, disabled controls, shortcuts |
| `--elora-btn-primary-bg` | `#F5F5F5` | `#111111` | Primary action buttons (e.g., Export) |
| `--elora-btn-primary-fg` | `#0A0A0A` | `#FAFAFA` | Text inside primary action buttons |

### 3.2 Elora UI Typography & Micro-Details
- **UI Font:** `Inter` or `Geist` (loaded for Elora chrome only).
- **Mono Font:** `JetBrains Mono` for hex/OKLCH codes, `clamp()` strings, token names, and numeric inputs.
- **Numeric Stability:** Apply `font-variant-numeric: tabular-nums` to all numeric readouts and slider values.
- **Borders & Radii:** Crisp `1px solid var(--elora-border-subtle)` borders, compact UI radii (`6px` for controls, `8px` for panels/popovers), minimal or zero drop shadows in dark mode.

### 3.3 Workspace Layout (3-Zone Linear Shell)
1. **Left Navigation Rail (`52px` fixed width):**
   - Minimal monochrome icons with tooltips:
     - **Colors**
     - **Typography**
     - **Spacing**
     - **Radius**
     - **Presets**
   - Bottom utility icons: Undo/Redo, Elora UI Light/Dark toggle, Export drawer trigger.
2. **Inspector Panel (`320px` fixed width, scrollable):**
   - Sticky section header with title and quick reset button.
   - Collapsible or cleanly divided 1px-bordered control groups.
   - Compact scrubbers/sliders, segmented controls, and inline editable numeric fields.
3. **Live Preview Canvas (Fluid `1fr`):**
   - **Top Toolbar (`48px` height):**
     - Left: Template switcher (`Marketing`, `SaaS UI`, `Editorial`, `Specimen`).
     - Center: Viewport presets (`Mobile 375px`, `Tablet 768px`, `Desktop 1280px`, `Fluid 100%`) + live pixel width readout.
     - Right: **Brand Theme Toggle** (Preview Light / Preview Dark), Share Link button, and primary **Export** button.
   - **Canvas Stage:** Centered, resizable preview frame with subtle drag handles on the left/right edges so users can smoothly scrub viewport width and watch fluid typography/spacing scale live.

---

## 4. Tech Stack & Project Architecture

### 4.1 Dependencies
- **Build & Core:** `vite`, `react` (v19), `react-dom`, `typescript`
- **Styling:** `tailwindcss` (v4 via `@tailwindcss/vite`)
- **State & History:** `zustand`, `zundo` (undo/redo middleware)
- **Color & Contrast Math:** `culori`, `apca-w3`
- **Accessible UI Primitives:** `@radix-ui/react-slider`, `@radix-ui/react-popover`, `@radix-ui/react-tabs`, `@radix-ui/react-dialog`, `@radix-ui/react-tooltip`, `@radix-ui/react-select`
- **Icons & Code Highlighting:** `lucide-react`, `shiki`
- **Export & Sharing:** `jszip`, `lz-string`

### 4.2 Directory Structure
```text
src/
├── main.tsx
├── App.tsx
├── styles/
│   ├── elora-theme.css        # Strict achromatic --elora-* tokens & base styles
│   └── preview-reset.css      # Scoped reset for [data-elora-preview]
├── types/
│   └── design-system.ts       # Master TypeScript interfaces
├── data/
│   ├── google-fonts.json      # Curated/cached Google Fonts metadata (top ~200 fonts)
│   └── presets.ts             # Starter brand presets
├── engines/
│   ├── color-engine.ts        # OKLCH ramp generation, gamut clamping, semantic mapping, contrast
│   ├── typography-engine.ts   # Fluid clamp() math (cqw & vw), scale ratios, Google Font loader
│   ├── spacing-engine.ts      # Fluid spacing scale & fluid pairs
│   ├── radius-engine.ts       # Global radius derivation & component mapping
│   └── css-vars-compiler.ts   # Compiles full DesignSystemState -> CSS custom properties map
├── exporters/
│   ├── export-css.ts          # tokens.css (:root + [data-theme="dark"])
│   ├── export-tailwind.ts     # Tailwind v4 @theme / @theme inline
│   ├── export-dtcg.ts         # W3C DTCG 2025.10 JSON
│   ├── export-scss.ts         # _tokens.scss
│   └── export-zip.ts          # Bundled .zip archive generator
├── store/
│   └── useDesignSystemStore.ts # Zustand + zundo + localStorage + URL hash sync
└── components/
    ├── shell/                 # AppShell, LeftRail, TopToolbar, CommandPalette (⌘K)
    ├── inspector/             # ColorInspector, TypographyInspector, SpacingInspector, RadiusInspector, PresetsPanel
    ├── preview/               # PreviewStage, MarketingTemplate, SaasTemplate, EditorialTemplate, SpecimenTemplate
    ├── export/                # ExportModal / Drawer with shiki preview & copy/download
    └── ui/                    # Reusable achromatic primitives (Slider, ColorSwatch, SegmentedControl, NumberInput)
```

---

## 5. Master State Schema (`src/types/design-system.ts`)

```ts
export type RampStep = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;
export type ColorRamp = Record<RampStep, string>; // Stored as OKLCH or Hex strings

export type NeutralTintMode = 'pure' | 'warm' | 'cool' | 'brand';

export interface ColorSeedConfig {
  primary: string;          // Hex input, e.g. "#2563EB"
  secondary: string;        // Hex input
  accent?: string;          // Optional third accent
  neutralTint: NeutralTintMode;
  neutralTintStrength: number; // 0 to 0.025 OKLCH chroma
}

export interface SemanticColorTokens {
  bgCanvas: string;
  bgSurface: string;
  bgSurfaceHover: string;
  bgElevated: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentDefault: string;
  accentHover: string;
  accentSubtle: string;
  accentForeground: string;
  secondaryDefault: string;
  secondaryForeground: string;
  statusSuccess: string;
  statusWarning: string;
  statusDanger: string;
  statusInfo: string;
}

export type TypeRoleKey = 'h1' | 'h2' | 'h3' | 'h4' | 'subtitle' | 'body' | 'eyebrow' | 'button' | 'mono';

export interface TypeRoleConfig {
  fontFamily: string;       // Google Font family name
  weight: number;           // 100..900
  lineHeight: number;       // Unitless multiplier, e.g. 1.15
  letterSpacing: number;    // in em, e.g. -0.02
  textTransform: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  scaleStep: string;        // Maps to generated fluid step (e.g., '4xl', 'base', 'xs')
}

export interface TypographyConfig {
  minViewport: number;      // Default: 375 (px)
  maxViewport: number;      // Default: 1440 (px)
  baseSizeMin: number;      // Default: 15 (px)
  baseSizeMax: number;      // Default: 17 (px)
  scaleRatioMin: number;    // Default: 1.2 (Minor Third)
  scaleRatioMax: number;    // Default: 1.333 (Perfect Fourth)
  roles: Record<TypeRoleKey, TypeRoleConfig>;
}

export interface SpacingConfig {
  baseUnitMin: number;      // Default: 4 (px)
  baseUnitMax: number;      // Default: 4 (px)
  fluidScaleFactor: number; // Controls growth from minViewport to maxViewport (e.g., 1.0 to 1.5)
  steps: Record<'3xs' | '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl', number>; // Multipliers
}

export type RadiusPreset = 'sharp' | 'technical' | 'balanced' | 'soft' | 'pill' | 'custom';

export interface RadiusConfig {
  preset: RadiusPreset;
  baseRadius: number;       // px (0 to 24)
  componentMap: {
    button: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'full';
    input: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'full';
    card: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
    badge: 'none' | 'xs' | 'sm' | 'md' | 'full';
    modal: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  };
}

export interface DesignSystemState {
  meta: {
    name: string;           // Brand/System name, e.g. "Acme Brand"
  };
  colors: {
    seeds: ColorSeedConfig;
    // Manual overrides on top of auto-generated ramps & semantics
    rampOverrides: Partial<Record<'primary' | 'secondary' | 'accent' | 'neutral', Partial<ColorRamp>>>;
    semanticOverrides: {
      light: Partial<SemanticColorTokens>;
      dark: Partial<SemanticColorTokens>;
    };
  };
  typography: TypographyConfig;
  spacing: SpacingConfig;
  radius: RadiusConfig;
  ui: {
    eloraTheme: 'dark' | 'light';
    previewTheme: 'light' | 'dark';
    activeInspectorTab: 'colors' | 'typography' | 'spacing' | 'radius' | 'presets';
    activePreviewTemplate: 'marketing' | 'saas' | 'editorial' | 'specimen';
    previewWidth: number | 'fluid';
  };
}
```

---

## 6. Core Engine Specifications

### 6.1 OKLCH Color Engine (`src/engines/color-engine.ts`)
- **Library:** Use `culori` (`converter('oklch')`, `formatHex`, `formatCss`, `clampChroma`).
- **Ramp Generation (50–950):**
  - Convert seed hex to OKLCH $(L_s, C_s, H_s)$.
  - Map the 11 steps (`50` to `950`) across a perceptually smooth target lightness curve (e.g., `50` $\approx 0.975$, `500` $\approx 0.60$, `950` $\approx 0.16$).
  - Taper chroma smoothly toward the extremes (`50` and `950`) using a parabolic curve so light tints and dark shades never clip harshly, then run `clampChroma(..., 'oklch', 'rgb')` to guarantee valid sRGB display.
  - Anchor the user’s exact seed color at the closest matching step (typically `500` or `600`) so the brand color is preserved faithfully.
- **Neutral Ramp Generation:**
  - `pure`: $C = 0$.
  - `warm`: $H \approx 75^\circ$, $C = \text{neutralTintStrength}$ (default `0.008`).
  - `cool`: $H \approx 250^\circ$, $C = \text{neutralTintStrength}$ (default `0.008`).
  - `brand`: $H = H_{\text{primary}}$, $C = \text{neutralTintStrength}$ (default `0.010`).
- **Semantic Auto-Mapping:**
  - Automatically derive complete `light` and `dark` `SemanticColorTokens` from the generated ramps.
  - Auto-select `accentForeground` (light vs. dark text on top of `accentDefault`) by computing **APCA** (`calcAPCA`) or **WCAG 2.1** contrast and choosing the higher-contrast option.
- **Overrides & Contrast Auditing:**
  - Merge `rampOverrides` and `semanticOverrides` cleanly on top of computed values, with a "Reset to Auto" button on every overridden token.
  - Expose a helper `getContrastReport(fg, bg)` returning `{ wcagRatio, wcagGrade: 'AAA' | 'AA' | 'AA Large' | 'Fail', apcaLc }`.

### 6.2 Fluid Typography Engine (`src/engines/typography-engine.ts`)
Generate fluid CSS `clamp()` values scaling smoothly between $V_{\min}$ (`minViewport`) and $V_{\max}$ (`maxViewport`).

For any step with minimum size $S_{\min}$ (px) and maximum size $S_{\max}$ (px):
$$m = \frac{S_{\max} - S_{\min}}{V_{\max} - V_{\min}}$$
$$b = S_{\min} - m \cdot V_{\min}$$

Convert $S_{\min}$, $S_{\max}$, and $b$ to `rem` (dividing by `16`), and express the slope as $100m$:
- **Export Output (`vw`):** `clamp(${sMinRem}rem, ${bRem}rem + ${slopeVw}vw, ${sMaxRem}rem)`
- **Live Preview Output (`cqw`):** `clamp(${sMinRem}rem, ${bRem}rem + ${slopeVw}cqw, ${sMaxRem}rem)`

> **Why `cqw` in Preview?** Using `container-type: inline-size` on `[data-elora-preview]` and `cqw` inside the preview CSS variables allows dragging the preview frame from `375px` to `1440px` to demonstrate genuine fluid typography and spacing without resizing the browser window.

- **Scale Steps:** Compute steps `xs` ($-1$), `sm` ($-0.5$), `base` ($0$), `lg` ($1$), `xl` ($2$), `2xl` ($3$), `3xl` ($4$), `4xl` ($5$) using:
  $$S_{\min}(n) = \text{baseSizeMin} \times (\text{scaleRatioMin})^n$$
  $$S_{\max}(n) = \text{baseSizeMax} \times (\text{scaleRatioMax})^n$$
- **Google Fonts Loader:**
  - Bundle a curated `src/data/google-fonts.json` (~150–200 popular sans, serif, display, and mono fonts with category and available weights) for instant zero-latency search and filtering.
  - Dynamically inject/update a single `<link id="elora-google-fonts" rel="stylesheet">` in `document.head` containing only the currently active families and weights.

### 6.3 Fluid Spacing Engine (`src/engines/spacing-engine.ts`)
- Generate 9 proportional fluid spacing steps (`3xs`, `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`) using the same `clamp()` formula (`cqw` for preview, `vw` for export).
- Also generate 3 ergonomic **fluid pairs** for layout rhythm:
  - `--space-s-m`: scales from `sm` (at $V_{\min}$) to `md` (at $V_{\max}$)
  - `--space-m-l`: scales from `md` (at $V_{\min}$) to `lg` (at $V_{\max}$)
  - `--space-l-2xl`: scales from `lg` (at $V_{\min}$) to `2xl` (at $V_{\max}$)

### 6.4 Global Border Radius Engine (`src/engines/radius-engine.ts`)
- Presets:
  - **Sharp:** `baseRadius = 0`
  - **Technical:** `baseRadius = 4`
  - **Balanced:** `baseRadius = 8`
  - **Soft:** `baseRadius = 14`
  - **Pill:** `baseRadius = 20` (with buttons/inputs/badges mapped to `full`)
- Scale derivation from `baseRadius` ($r$):
  - `none`: `0px`
  - `xs`: $\max(0, \text{round}(r \times 0.25))\text{px}$
  - `sm`: $\max(0, \text{round}(r \times 0.5))\text{px}$
  - `md`: `${r}px`
  - `lg`: $\text{round}(r \times 1.5)\text{px}$
  - `xl`: $\text{round}(r \times 2)\text{px}$
  - `2xl`: $\text{round}(r \times 3)\text{px}$
  - `full`: `9999px`

---

## 7. Live Preview Panel (`src/components/preview/`)

- Wrap the preview content in `<div data-elora-preview style={compiledPreviewVars}>` with `container-type: inline-size`.
- Every preview component **must only consume generated CSS variables** (`var(--color-bg-canvas)`, `var(--font-heading)`, `var(--text-4xl)`, `var(--space-lg)`, `var(--radius-card)`, etc.).
- **4 Curated Preview Templates:**
  1. **Marketing Landing:** Top nav bar, Hero (Eyebrow, H1, Subtitle, Primary & Secondary CTA buttons), 3-column Feature Grid, Pricing Card comparison, and CTA banner.
  2. **SaaS Dashboard UI:** Sidebar/header snippet, KPI stat cards, form controls (text inputs, selects, checkboxes, buttons), status badges/alerts (`success`, `warning`, `danger`, `info`), and a clean data table.
  3. **Editorial / Content:** Long-form article layout showcasing H1–H4 hierarchy, eyebrow category tag, subtitle lead, readable body paragraphs, blockquote, inline code (`mono`), and vertical rhythm.
  4. **Token Specimen:** Clean visual documentation grid displaying all 50–950 color ramps, semantic role pairs with live contrast ratios, fluid type scale ladder, spacing visual bars, and border radius samples.

---

## 8. Export Formats & Sharing (`src/exporters/`)

Provide an Export Drawer/Modal with syntax-highlighted code previews (`shiki` using a neutral monochrome theme), one-click **Copy**, and **Download All (.zip)**.

1. **CSS Variables (`tokens.css`):**
   - `:root` containing primitives, fluid type/spacing (`vw`), radii, and Light semantic tokens.
   - `[data-theme="dark"]` overriding semantic tokens for Dark mode.
   - Toggle option: Output colors in `oklch(...)` (default) or `HEX` fallback.
2. **Tailwind CSS v4 (`theme.css`):**
   - `@import "tailwindcss";`
   - `@theme` block mapping `--color-*`, `--font-*`, `--text-*`, `--spacing-*`, `--radius-*` so users can immediately use utilities like `bg-accent-default`, `text-primary`, `rounded-card`.
3. **W3C DTCG JSON (`tokens.json`):**
   - Compliant with the **W3C Design Tokens Format 2025.10** (`$type`, `$value`, `$description`) organized into `primitive`, `semantic.light`, `semantic.dark`, `typography`, `spacing`, and `radius`.
4. **SCSS (`_tokens.scss`):**
   - Clean `$token-name` variables and CSS variable bridge mixins.
5. **Shareable URL:**
   - Serialize `DesignSystemState` (excluding ephemeral `ui` state) using `lz-string` (`compressToEncodedURIComponent`) into `#s=<hash>` so users can share or bookmark any design system with zero backend.

---

## 9. Phased Implementation Plan for Antigravity

Execute these phases sequentially. Do not skip ahead until the current phase builds cleanly (`npm run build`) with zero TypeScript errors.

### Phase 1: Project Scaffold, Achromatic Shell & Master State
- [ ] Initialize Vite + React 19 + TypeScript + Tailwind CSS v4.
- [ ] Implement `src/styles/elora-theme.css` with all `--elora-*` pure grayscale Dark & Light tokens.
- [ ] Build the 3-zone Linear-style shell (`LeftRail`, `InspectorPanel`, `TopToolbar`, `PreviewStage`) with Elora Dark/Light theme switching.
- [ ] Create `src/types/design-system.ts` and `src/store/useDesignSystemStore.ts` with Zustand, `zundo` (Undo/Redo wired to `⌘Z` / `⌘⇧Z`), and `localStorage` persistence.
- **Definition of Done:** App loads in a crisp achromatic Dark/Light shell, tabs switch cleanly, Undo/Redo works, and zero colored accents exist in Elora’s chrome.

### Phase 2: OKLCH Color Engine & Color Inspector
- [ ] Implement `src/engines/color-engine.ts` (`culori` + `apca-w3`): 50–950 ramp generator, sRGB gamut clamping, neutral tint modes, Light/Dark semantic auto-mapper, and contrast auditing.
- [ ] Implement `src/engines/css-vars-compiler.ts` to inject live tokens onto `[data-elora-preview]`.
- [ ] Build `ColorInspector`: seed color pickers, neutral tint selector + strength slider, clickable 50–950 swatches with manual override popover, and semantic token list with live WCAG/APCA contrast badges.
- **Definition of Done:** Changing a seed color updates all ramps, Light/Dark semantic tokens, contrast badges, and a placeholder preview instantaneously at 60fps.

### Phase 3: Fluid Typography, Spacing & Radius Engines
- [ ] Implement `src/engines/typography-engine.ts` (`clamp()` with `cqw` preview / `vw` export) + `src/data/google-fonts.json` + dynamic Google Fonts `<link>` injector.
- [ ] Build `TypographyInspector`: viewport bounds, base size, modular scale ratio presets, and role-based selectors (`h1`–`h4`, `subtitle`, `body`, `eyebrow`, `button`, `mono`) for font family, weight, line-height, letter-spacing, and transform.
- [ ] Implement `src/engines/spacing-engine.ts` & `SpacingInspector`.
- [ ] Implement `src/engines/radius-engine.ts` & `RadiusInspector` (presets + base slider + component radius mapping).
- **Definition of Done:** Selecting Google Fonts loads them dynamically; fluid `clamp()` values compute accurately; all typography, spacing, and radius variables update live in the preview container.

### Phase 4: Resizable Live Preview Canvas & 4 Templates
- [ ] Upgrade `PreviewStage` with `container-type: inline-size`, viewport preset buttons (`375px`, `768px`, `1280px`, `Fluid`), smooth drag-to-resize handles, and independent Brand Light/Dark toggle.
- [ ] Build all 4 token-driven preview templates: `MarketingTemplate`, `SaasTemplate`, `EditorialTemplate`, and `SpecimenTemplate`.
- **Definition of Done:** Dragging the preview width handle visibly scales fluid typography and spacing in real time; toggling Brand Light/Dark updates only the preview canvas; all 4 templates reflect every token change accurately.

### Phase 5: Exporters, Presets, Sharing & Polish
- [ ] Implement all 4 exporters (`export-css.ts`, `export-tailwind.ts`, `export-dtcg.ts`, `export-scss.ts`) + `export-zip.ts`.
- [ ] Build `ExportModal` with `shiki` monochrome syntax highlighting, OKLCH/HEX toggle, Copy button, and Download `.zip` button.
- [ ] Add 5 curated starter brand presets in `src/data/presets.ts` (e.g., *Linear Mono*, *Swiss Editorial*, *Fintech Crisp*, *Warm Studio*, *Neo Brutal*).
- [ ] Implement `lz-string` URL hash sharing (`#s=...`) and a `⌘K` Command Palette for rapid navigation/actions.
- **Definition of Done:** All exported files are syntactically valid and ready to drop into real projects; shared URLs restore full state; production build (`npm run build`) passes cleanly for Cloudflare Pages deployment.