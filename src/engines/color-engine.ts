import { APCAcontrast, sRGBtoY } from 'apca-w3';
import {
  clampChroma,
  converter,
  formatHex,
  inGamut,
  wcagContrast,
  type Oklch,
  type Rgb,
} from 'culori';
import {
  BUILT_IN_COLOR_PALETTE_ROLES,
  BUILT_IN_SEMANTIC_TOKEN_KEYS,
  RAMP_STEPS,
  type ColorPaletteRole,
  type ColorRamp,
  type ColorSeedConfig,
  type CustomColorPalette,
  type CustomSemanticToken,
  type DesignSystemData,
  type NeutralTintMode,
  type RampStep,
  type SemanticColorTokens,
} from '@/types/design-system';

const toOklchConverter = converter('oklch');
const toRgbConverter = converter('rgb');
const isInSrgb = inGamut('rgb');

export interface ContrastReport {
  wcagRatio: number;
  wcagGrade: 'AAA' | 'AA' | 'AA Large' | 'Fail';
  apcaLc: number;
}

export interface ComputedColorSystem {
  ramps: Record<string, ColorRamp> & {
    primary: ColorRamp;
    secondary: ColorRamp;
    accent: ColorRamp;
    neutral: ColorRamp;
  };
  autoRamps: Record<string, ColorRamp> & {
    primary: ColorRamp;
    secondary: ColorRamp;
    accent: ColorRamp;
    neutral: ColorRamp;
  };
  semantic: {
    light: SemanticColorTokens;
    dark: SemanticColorTokens;
  };
  autoSemantic: {
    light: SemanticColorTokens;
    dark: SemanticColorTokens;
  };
}

const CHROMATIC_STEP_LIGHTNESS: Record<RampStep, number> = {
  50: 0.975,
  100: 0.942,
  200: 0.875,
  300: 0.785,
  400: 0.692,
  500: 0.6,
  600: 0.515,
  700: 0.432,
  800: 0.345,
  900: 0.258,
  950: 0.16,
};

const NEUTRAL_STEP_LIGHTNESS: Record<RampStep, number> = {
  50: 0.985,
  100: 0.955,
  200: 0.902,
  300: 0.835,
  400: 0.705,
  500: 0.555,
  600: 0.445,
  700: 0.345,
  800: 0.242,
  900: 0.165,
  950: 0.108,
};

const NEUTRAL_TINT_HUES: Record<Exclude<NeutralTintMode, 'pure' | 'brand'>, number> = {
  warm: 75,
  cool: 250,
};

function roundPrecision(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function normalizeHex(input: string, fallback = '#2563EB'): string {
  const parsed = toRgbConverter(input.trim());
  if (!parsed) return fallback;
  const clamped = clampChroma(parsed, 'rgb', 'rgb');
  return formatHex(clamped ?? parsed).toUpperCase();
}

export function parseToOklch(color: string): Oklch {
  const parsed = toOklchConverter(color);
  if (!parsed) {
    return { mode: 'oklch', l: 0.6, c: 0, h: 0 };
  }
  return {
    mode: 'oklch',
    l: Number.isFinite(parsed.l) ? parsed.l : 0,
    c: Number.isFinite(parsed.c) ? parsed.c : 0,
    h: Number.isFinite(parsed.h) ? parsed.h : 0,
  };
}

export function formatOklchString(color: string): string {
  const oklch = parseToOklch(color);
  const clamped = clampToSrgbOklch(oklch);
  const l = roundPrecision(clamped.l, 3);
  const c = roundPrecision(clamped.c, 3);
  const h = c === 0 ? 0 : roundPrecision(clamped.h ?? 0, 2);
  return `oklch(${l} ${c} ${h})`;
}

export function formatHexString(color: string): string {
  const parsed = toOklchConverter(color);
  if (!parsed) return '#000000';
  const clamped = clampChroma(parsed, 'oklch', 'rgb');
  return formatHex(clamped ?? parsed).toUpperCase();
}

function clampToSrgbOklch(color: Oklch): Oklch {
  const clamped = clampChroma(color, 'oklch', 'rgb');
  const resolved = toOklchConverter(clamped ?? color);
  if (!resolved) {
    return { mode: 'oklch', l: color.l, c: 0, h: color.h ?? 0 };
  }
  return {
    mode: 'oklch',
    l: Math.min(1, Math.max(0, resolved.l)),
    c: Math.max(0, resolved.c),
    h: resolved.h ?? color.h ?? 0,
  };
}

export function isValidSrgbColor(color: string): boolean {
  const parsed = toRgbConverter(color);
  if (!parsed) return false;
  return isInSrgb(parsed);
}

/**
 * Generates an 11-step (50-950) perceptually uniform OKLCH ramp from a seed color,
 * tapering chroma parabolically toward the light/dark extremes and clamping to sRGB.
 */
export function generateOklchRamp(seedColor: string): {
  ramp: ColorRamp;
  anchorStep: RampStep;
} {
  const seed = parseToOklch(seedColor);
  const seedL = Math.min(0.97, Math.max(0.14, seed.l));
  const seedC = Math.max(0, seed.c);
  const seedH = seed.h ?? 0;

  // Find closest target step to anchor the user's exact seed color
  let anchorStep: RampStep = 500;
  let minDist = Infinity;
  for (const step of RAMP_STEPS) {
    const dist = Math.abs(CHROMATIC_STEP_LIGHTNESS[step] - seedL);
    if (dist < minDist) {
      minDist = dist;
      anchorStep = step;
    }
  }

  const ramp = {} as ColorRamp;
  // Parabolic peak around L = 0.56 so mid-tones preserve chroma while 50 & 950 taper smoothly
  const seedEnvelope = Math.max(0.2, 1 - Math.pow((seedL - 0.56) / 0.48, 2));

  for (const step of RAMP_STEPS) {
    if (step === anchorStep) {
      ramp[step] = formatHexString(seedColor);
      continue;
    }

    const targetL = CHROMATIC_STEP_LIGHTNESS[step];
    const stepEnvelope = Math.max(0.08, 1 - Math.pow((targetL - 0.56) / 0.48, 2));
    const scaledChroma = seedC * (stepEnvelope / seedEnvelope);
    // Prevent pastel blow-out or muddy darks while keeping vibrancy in mid-range
    const targetC = Math.min(0.32, Math.max(0, scaledChroma));

    const clamped = clampToSrgbOklch({
      mode: 'oklch',
      l: targetL,
      c: targetC,
      h: seedH,
    });
    ramp[step] = formatHex(clamped).toUpperCase();
  }

  return { ramp, anchorStep };
}

/**
 * Generates an 11-step neutral ramp supporting pure (C=0), warm, cool, or brand-tinted hues.
 */
export function generateNeutralRamp(
  mode: NeutralTintMode,
  strength: number,
  primarySeedHex: string,
): ColorRamp {
  const clampedStrength = Math.min(0.025, Math.max(0, strength));
  let hue = 0;
  let effectiveChroma = 0;

  if (mode === 'warm' || mode === 'cool') {
    hue = NEUTRAL_TINT_HUES[mode];
    effectiveChroma = clampedStrength;
  } else if (mode === 'brand') {
    const primary = parseToOklch(primarySeedHex);
    hue = primary.h ?? 0;
    effectiveChroma = primary.c > 0.002 ? clampedStrength : 0;
  }

  const ramp = {} as ColorRamp;
  for (const step of RAMP_STEPS) {
    const targetL = NEUTRAL_STEP_LIGHTNESS[step];
    // Taper tint slightly at very bright (50) and very dark (950) ends
    const edgeTaper = step === 50 || step === 950 ? 0.55 : step === 100 || step === 900 ? 0.8 : 1;
    const clamped = clampToSrgbOklch({
      mode: 'oklch',
      l: targetL,
      c: effectiveChroma * edgeTaper,
      h: hue,
    });
    ramp[step] = formatHex(clamped).toUpperCase();
  }

  return ramp;
}

function toRgb255(color: string): [number, number, number] {
  const rgb: Rgb | undefined = toRgbConverter(color);
  if (!rgb) return [0, 0, 0];
  return [
    Math.min(255, Math.max(0, Math.round((rgb.r ?? 0) * 255))),
    Math.min(255, Math.max(0, Math.round((rgb.g ?? 0) * 255))),
    Math.min(255, Math.max(0, Math.round((rgb.b ?? 0) * 255))),
  ];
}

export function getContrastReport(fg: string, bg: string): ContrastReport {
  const ratio = roundPrecision(wcagContrast(fg, bg) ?? 1, 2);
  let wcagGrade: ContrastReport['wcagGrade'] = 'Fail';
  if (ratio >= 7) {
    wcagGrade = 'AAA';
  } else if (ratio >= 4.5) {
    wcagGrade = 'AA';
  } else if (ratio >= 3) {
    wcagGrade = 'AA Large';
  }

  const fgRgb = toRgb255(fg);
  const bgRgb = toRgb255(bg);
  const rawLc = APCAcontrast(sRGBtoY(fgRgb), sRGBtoY(bgRgb));
  const apcaLc = roundPrecision(rawLc, 1);

  return {
    wcagRatio: ratio,
    wcagGrade,
    apcaLc,
  };
}

export function pickReadableForeground(
  background: string,
  lightCandidate: string,
  darkCandidate: string,
): string {
  const lightLc = Math.abs(getContrastReport(lightCandidate, background).apcaLc);
  const darkLc = Math.abs(getContrastReport(darkCandidate, background).apcaLc);
  if (Math.abs(lightLc - darkLc) < 1) {
    const lightWcag = wcagContrast(lightCandidate, background) ?? 1;
    const darkWcag = wcagContrast(darkCandidate, background) ?? 1;
    return lightWcag >= darkWcag ? lightCandidate : darkCandidate;
  }
  return lightLc >= darkLc ? lightCandidate : darkCandidate;
}

function buildStatusColor(hue: number, isDark: boolean): string {
  const targetL = isDark ? 0.72 : 0.54;
  const targetC = isDark ? 0.16 : 0.17;
  const clamped = clampToSrgbOklch({
    mode: 'oklch',
    l: targetL,
    c: targetC,
    h: hue,
  });
  return formatHex(clamped).toUpperCase();
}

function pickBestAccentStep(anchorStep: RampStep, isDark: boolean): RampStep {
  if (isDark) {
    return anchorStep >= 600 ? 400 : anchorStep <= 300 ? 400 : 500;
  }
  return anchorStep <= 400 ? 600 : anchorStep >= 800 ? 600 : anchorStep;
}

function stepDown(step: RampStep, delta: number): RampStep {
  const idx = RAMP_STEPS.indexOf(step);
  const nextIdx = Math.min(RAMP_STEPS.length - 1, Math.max(0, idx + delta));
  return RAMP_STEPS[nextIdx] ?? step;
}

export function deriveSemanticTokens(
  ramps: {
    primary: ColorRamp;
    secondary: ColorRamp;
    accent: ColorRamp;
    neutral: ColorRamp;
  },
  anchors: {
    primary: RampStep;
    secondary: RampStep;
  },
  theme: 'light' | 'dark',
): SemanticColorTokens {
  const isDark = theme === 'dark';
  const lightInk = ramps.neutral[50];
  const darkInk = ramps.neutral[950];

  const accentStep = pickBestAccentStep(anchors.primary, isDark);
  const accentDefault = ramps.primary[accentStep];
  const accentHover = isDark
    ? ramps.primary[stepDown(accentStep, -1)]
    : ramps.primary[stepDown(accentStep, 1)];
  const accentSubtle = isDark ? ramps.primary[950] : ramps.primary[100];
  const accentForeground = pickReadableForeground(accentDefault, '#FFFFFF', darkInk);

  const secondaryStep: RampStep = isDark
    ? anchors.secondary >= 700
      ? 400
      : 500
    : anchors.secondary >= 800
      ? 800
      : 600;
  const secondaryDefault = ramps.secondary[secondaryStep];
  const secondaryForeground = pickReadableForeground(secondaryDefault, '#FFFFFF', darkInk);

  if (isDark) {
    return {
      bgCanvas: ramps.neutral[950],
      bgSurface: ramps.neutral[900],
      bgSurfaceHover: ramps.neutral[800],
      bgElevated: ramps.neutral[900],
      borderSubtle: ramps.neutral[800],
      borderStrong: ramps.neutral[700],
      textPrimary: lightInk,
      textSecondary: ramps.neutral[300],
      textMuted: ramps.neutral[400],
      accentDefault,
      accentHover,
      accentSubtle,
      accentForeground,
      secondaryDefault,
      secondaryForeground,
      statusSuccess: buildStatusColor(148, true),
      statusWarning: buildStatusColor(78, true),
      statusDanger: buildStatusColor(26, true),
      statusInfo: buildStatusColor(245, true),
    };
  }

  return {
    bgCanvas: '#FFFFFF',
    bgSurface: ramps.neutral[50],
    bgSurfaceHover: ramps.neutral[100],
    bgElevated: '#FFFFFF',
    borderSubtle: ramps.neutral[200],
    borderStrong: ramps.neutral[300],
    textPrimary: darkInk,
    textSecondary: ramps.neutral[600],
    textMuted: ramps.neutral[500],
    accentDefault,
    accentHover,
    accentSubtle,
    accentForeground,
    secondaryDefault,
    secondaryForeground,
    statusSuccess: buildStatusColor(148, false),
    statusWarning: buildStatusColor(75, false),
    statusDanger: buildStatusColor(26, false),
    statusInfo: buildStatusColor(245, false),
  };
}

function mergeRampOverrides(
  base: ColorRamp,
  overrides?: Partial<ColorRamp>,
): ColorRamp {
  if (!overrides) return base;
  const merged = { ...base };
  for (const step of RAMP_STEPS) {
    const val = overrides[step];
    if (val) {
      merged[step] = formatHexString(val);
    }
  }
  return merged;
}

export function getOrderedPaletteIds(colors: DesignSystemData['colors']): string[] {
  const customIds = (colors.customPalettes ?? []).map((p) => p.id);
  const validSet = new Set<string>([...BUILT_IN_COLOR_PALETTE_ROLES, ...customIds]);
  const order = colors.paletteOrder ?? [];
  const ordered = order.filter((id) => validSet.has(id));
  for (const id of [...BUILT_IN_COLOR_PALETTE_ROLES, ...customIds]) {
    if (!ordered.includes(id)) ordered.push(id);
  }
  return ordered;
}

export function getOrderedSemanticKeys(colors: DesignSystemData['colors']): string[] {
  const customKeys = (colors.customSemantic ?? []).map((t) => t.key);
  const validSet = new Set<string>([...BUILT_IN_SEMANTIC_TOKEN_KEYS, ...customKeys]);
  const order = colors.semanticOrder ?? [];
  const ordered = order.filter((k) => validSet.has(k));
  for (const key of [...BUILT_IN_SEMANTIC_TOKEN_KEYS, ...customKeys]) {
    if (!ordered.includes(key)) ordered.push(key);
  }
  return ordered;
}

export function getCustomSemanticMap(
  customSemantic: CustomSemanticToken[] = [],
): Record<string, CustomSemanticToken> {
  const map: Record<string, CustomSemanticToken> = {};
  for (const token of customSemantic) {
    map[token.key] = token;
  }
  return map;
}

export function computeColorSystem(
  seeds: ColorSeedConfig,
  rampOverrides: Partial<Record<ColorPaletteRole, Partial<ColorRamp>>> = {},
  semanticOverrides: {
    light: Partial<SemanticColorTokens>;
    dark: Partial<SemanticColorTokens>;
  } = { light: {}, dark: {} },
  customPalettes: CustomColorPalette[] = [],
): ComputedColorSystem {
  const primaryResult = generateOklchRamp(seeds.primary);
  const secondaryResult = generateOklchRamp(seeds.secondary);
  const accentResult = generateOklchRamp(seeds.accent ?? seeds.primary);
  const neutralAuto = generateNeutralRamp(
    seeds.neutralTint,
    seeds.neutralTintStrength,
    seeds.primary,
  );

  const autoRamps: ComputedColorSystem['autoRamps'] = {
    primary: primaryResult.ramp,
    secondary: secondaryResult.ramp,
    accent: accentResult.ramp,
    neutral: neutralAuto,
  };

  const ramps: ComputedColorSystem['ramps'] = {
    primary: mergeRampOverrides(autoRamps.primary, rampOverrides.primary),
    secondary: mergeRampOverrides(autoRamps.secondary, rampOverrides.secondary),
    accent: mergeRampOverrides(autoRamps.accent, rampOverrides.accent),
    neutral: mergeRampOverrides(autoRamps.neutral, rampOverrides.neutral),
  };

  for (const custom of customPalettes) {
    const customRamp = generateOklchRamp(custom.seed).ramp;
    autoRamps[custom.id] = customRamp;
    ramps[custom.id] = mergeRampOverrides(customRamp, rampOverrides[custom.id]);
  }

  const autoLight = deriveSemanticTokens(
    ramps,
    { primary: primaryResult.anchorStep, secondary: secondaryResult.anchorStep },
    'light',
  );
  const autoDark = deriveSemanticTokens(
    ramps,
    { primary: primaryResult.anchorStep, secondary: secondaryResult.anchorStep },
    'dark',
  );

  return {
    ramps,
    autoRamps,
    autoSemantic: {
      light: autoLight,
      dark: autoDark,
    },
    semantic: {
      light: { ...autoLight, ...semanticOverrides.light },
      dark: { ...autoDark, ...semanticOverrides.dark },
    },
  };
}

export function computeColorSystemFromData(data: DesignSystemData): ComputedColorSystem {
  return computeColorSystem(
    data.colors.seeds,
    data.colors.rampOverrides,
    data.colors.semanticOverrides,
    data.colors.customPalettes ?? [],
  );
}
