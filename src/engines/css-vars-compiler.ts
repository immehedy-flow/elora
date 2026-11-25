import {
  computeColorSystemFromData,
  getCustomSemanticMap,
  getOrderedPaletteIds,
} from '@/engines/color-engine';
import { computeRadiusSystem, RADIUS_SCALE_KEYS } from '@/engines/radius-engine';
import { computeSpacingSystem } from '@/engines/spacing-engine';
import {
  computeTypographyScale,
  formatFontStack,
  getAllTypeScaleSteps,
  getTypographyRoleKeys,
} from '@/engines/typography-engine';
import {
  RAMP_STEPS,
  type DesignSystemData,
  type SemanticColorTokens,
} from '@/types/design-system';

const SEMANTIC_CSS_VAR_MAP: Record<keyof SemanticColorTokens, string> = {
  bgCanvas: '--color-bg-canvas',
  bgSurface: '--color-bg-surface',
  bgSurfaceHover: '--color-bg-surface-hover',
  bgElevated: '--color-bg-elevated',
  borderSubtle: '--color-border-subtle',
  borderStrong: '--color-border-strong',
  textPrimary: '--color-text-primary',
  textSecondary: '--color-text-secondary',
  textMuted: '--color-text-muted',
  accentDefault: '--color-accent-default',
  accentHover: '--color-accent-hover',
  accentSubtle: '--color-accent-subtle',
  accentForeground: '--color-accent-foreground',
  secondaryDefault: '--color-secondary-default',
  secondaryForeground: '--color-secondary-foreground',
  statusSuccess: '--color-status-success',
  statusWarning: '--color-status-warning',
  statusDanger: '--color-status-danger',
  statusInfo: '--color-status-info',
};

export function compilePreviewCssVars(
  data: DesignSystemData,
  previewTheme: 'light' | 'dark',
): Record<string, string> {
  const vars: Record<string, string> = {};

  // 1. Colors
  const colorSystem = computeColorSystemFromData(data);
  const paletteIds = getOrderedPaletteIds(data.colors);

  for (const role of paletteIds) {
    const ramp = colorSystem.ramps[role];
    if (!ramp) continue;
    for (const step of RAMP_STEPS) {
      vars[`--color-${role}-${step}`] = ramp[step];
    }
  }

  const semantic = colorSystem.semantic[previewTheme];
  (Object.keys(SEMANTIC_CSS_VAR_MAP) as Array<keyof SemanticColorTokens>).forEach((key) => {
    vars[SEMANTIC_CSS_VAR_MAP[key]] = semantic[key];
  });

  const customSemanticMap = getCustomSemanticMap(data.colors.customSemantic);
  for (const [key, token] of Object.entries(customSemanticMap)) {
    vars[`--color-${key}`] = token[previewTheme];
  }

  // 2. Fluid Typography (cqw for live container-query resizing)
  const typeSteps = getAllTypeScaleSteps(data.typography);
  const typeScale = computeTypographyScale(data.typography, 'cqw');
  for (const { key } of typeSteps) {
    const stepVal = typeScale[key];
    if (stepVal) {
      vars[`--text-${key}`] = stepVal.clamp;
    }
  }

  vars['--font-heading'] = formatFontStack(data.typography.roles.h1?.fontFamily ?? 'Inter');
  vars['--font-body'] = formatFontStack(data.typography.roles.body?.fontFamily ?? 'Inter');
  vars['--font-mono'] = formatFontStack(data.typography.roles.mono?.fontFamily ?? 'JetBrains Mono');

  for (const roleKey of getTypographyRoleKeys(data.typography.roles)) {
    const role = data.typography.roles[roleKey];
    if (!role) continue;
    const stepVal = typeScale[role.scaleStep] ?? typeScale.base;
    vars[`--font-${roleKey}`] = formatFontStack(role.fontFamily);
    vars[`--text-${roleKey}`] = stepVal?.clamp ?? '1rem';
    vars[`--weight-${roleKey}`] = String(role.weight);
    vars[`--leading-${roleKey}`] = String(role.lineHeight);
    vars[`--tracking-${roleKey}`] = `${role.letterSpacing}em`;
    vars[`--transform-${roleKey}`] = role.textTransform;
  }

  // 3. Fluid Spacing (cqw)
  const spacingSystem = computeSpacingSystem(
    data.spacing,
    data.typography.minViewport,
    data.typography.maxViewport,
    'cqw',
  );
  for (const key of spacingSystem.orderedKeys) {
    const stepVal = spacingSystem.steps[key];
    if (stepVal) {
      vars[`--space-${key}`] = stepVal.clamp;
    }
  }
  vars['--space-s-m'] = spacingSystem.pairs['s-m'].clamp;
  vars['--space-m-l'] = spacingSystem.pairs['m-l'].clamp;
  vars['--space-l-2xl'] = spacingSystem.pairs['l-2xl'].clamp;

  // 4. Radius Scale & Component Mapping
  const radiusSystem = computeRadiusSystem(data.radius);
  for (const key of RADIUS_SCALE_KEYS) {
    vars[`--radius-${key}`] = radiusSystem.scale[key];
  }
  vars['--radius-button'] = radiusSystem.components.button;
  vars['--radius-input'] = radiusSystem.components.input;
  vars['--radius-card'] = radiusSystem.components.card;
  vars['--radius-badge'] = radiusSystem.components.badge;
  vars['--radius-modal'] = radiusSystem.components.modal;

  return vars;
}
