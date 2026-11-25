export type RampStep = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;

export const RAMP_STEPS: readonly RampStep[] = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
] as const;

export type ColorRamp = Record<RampStep, string>;

export type NeutralTintMode = 'pure' | 'warm' | 'cool' | 'brand';

export const BUILT_IN_COLOR_PALETTE_ROLES = [
  'primary',
  'secondary',
  'accent',
  'neutral',
] as const;

export type BuiltInColorPaletteRole = (typeof BUILT_IN_COLOR_PALETTE_ROLES)[number];
export type ColorPaletteRole = BuiltInColorPaletteRole | (string & {});

export interface CustomColorPalette {
  id: string;
  label: string;
  seed: string;
}

export interface CustomSemanticToken {
  key: string;
  light: string;
  dark: string;
}

export interface ColorSeedConfig {
  primary: string;
  secondary: string;
  accent?: string;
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

export const BUILT_IN_SEMANTIC_TOKEN_KEYS: readonly (keyof SemanticColorTokens)[] = [
  'bgCanvas',
  'bgSurface',
  'bgSurfaceHover',
  'bgElevated',
  'borderSubtle',
  'borderStrong',
  'textPrimary',
  'textSecondary',
  'textMuted',
  'accentDefault',
  'accentHover',
  'accentSubtle',
  'accentForeground',
  'secondaryDefault',
  'secondaryForeground',
  'statusSuccess',
  'statusWarning',
  'statusDanger',
  'statusInfo',
] as const;

export type SemanticTokenKey = keyof SemanticColorTokens;

export const BUILT_IN_TYPE_ROLE_KEYS = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'subtitle',
  'body',
  'eyebrow',
  'button',
  'mono',
] as const;

export type BuiltInTypeRoleKey = (typeof BUILT_IN_TYPE_ROLE_KEYS)[number];
export type TypeRoleKey = BuiltInTypeRoleKey | (string & {});

export type BuiltInTypeScaleStepKey = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
export type TypeScaleStepKey = BuiltInTypeScaleStepKey | (string & {});

export interface TypeScaleStepDef {
  key: string;
  exponent: number;
}

export interface TypeRoleConfig {
  fontFamily: string;
  weight: number;
  lineHeight: number;
  letterSpacing: number; // in em
  textTransform: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  scaleStep: TypeScaleStepKey;
}

export interface TypographyConfig {
  minViewport: number;
  maxViewport: number;
  baseSizeMin: number;
  baseSizeMax: number;
  scaleRatioMin: number;
  scaleRatioMax: number;
  customSteps?: TypeScaleStepDef[];
  roles: Record<string, TypeRoleConfig>;
}

export const BUILT_IN_SPACING_STEP_KEYS = [
  '3xs',
  '2xs',
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
] as const;

export type BuiltInSpacingStepKey = (typeof BUILT_IN_SPACING_STEP_KEYS)[number];
export type SpacingStepKey = BuiltInSpacingStepKey | (string & {});

export interface SpacingConfig {
  baseUnitMin: number;
  baseUnitMax: number;
  fluidScaleFactor: number;
  steps: Record<string, number>;
}

export type RadiusPreset = 'sharp' | 'technical' | 'balanced' | 'soft' | 'pill' | 'custom';

export type RadiusScaleKey = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

export interface RadiusComponentMap {
  button: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'full';
  input: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'full';
  card: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  badge: 'none' | 'xs' | 'sm' | 'md' | 'full';
  modal: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export interface RadiusConfig {
  preset: RadiusPreset;
  baseRadius: number;
  componentMap: RadiusComponentMap;
}

export type InspectorTab = 'colors' | 'typography' | 'spacing' | 'radius' | 'presets';
export type PreviewTemplate = 'marketing' | 'saas' | 'editorial' | 'specimen';

export interface DesignSystemData {
  meta: {
    name: string;
  };
  colors: {
    seeds: ColorSeedConfig;
    customPalettes?: CustomColorPalette[];
    paletteOrder?: string[];
    rampOverrides: Partial<Record<ColorPaletteRole, Partial<ColorRamp>>>;
    semanticOverrides: {
      light: Partial<SemanticColorTokens>;
      dark: Partial<SemanticColorTokens>;
    };
    customSemantic?: CustomSemanticToken[];
    semanticOrder?: string[];
  };
  typography: TypographyConfig;
  spacing: SpacingConfig;
  radius: RadiusConfig;
}

export interface DesignSystemUIState {
  eloraTheme: 'dark' | 'light';
  previewTheme: 'light' | 'dark';
  activeInspectorTab: InspectorTab;
  activePreviewTemplate: PreviewTemplate;
  previewWidth: number | 'fluid';
}

export interface DesignSystemState extends DesignSystemData {
  ui: DesignSystemUIState;
}
