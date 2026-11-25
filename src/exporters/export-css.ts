import {
  computeColorSystemFromData,
  formatHexString,
  formatOklchString,
  getCustomSemanticMap,
  getOrderedPaletteIds,
  getOrderedSemanticKeys,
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

export type ExportColorFormat = 'oklch' | 'hex';

export interface ExportOptions {
  colorFormat?: ExportColorFormat;
}

const SEMANTIC_VAR_NAMES: ReadonlyArray<{ key: keyof SemanticColorTokens; cssName: string }> = [
  { key: 'bgCanvas', cssName: '--color-bg-canvas' },
  { key: 'bgSurface', cssName: '--color-bg-surface' },
  { key: 'bgSurfaceHover', cssName: '--color-bg-surface-hover' },
  { key: 'bgElevated', cssName: '--color-bg-elevated' },
  { key: 'borderSubtle', cssName: '--color-border-subtle' },
  { key: 'borderStrong', cssName: '--color-border-strong' },
  { key: 'textPrimary', cssName: '--color-text-primary' },
  { key: 'textSecondary', cssName: '--color-text-secondary' },
  { key: 'textMuted', cssName: '--color-text-muted' },
  { key: 'accentDefault', cssName: '--color-accent-default' },
  { key: 'accentHover', cssName: '--color-accent-hover' },
  { key: 'accentSubtle', cssName: '--color-accent-subtle' },
  { key: 'accentForeground', cssName: '--color-accent-foreground' },
  { key: 'secondaryDefault', cssName: '--color-secondary-default' },
  { key: 'secondaryForeground', cssName: '--color-secondary-foreground' },
  { key: 'statusSuccess', cssName: '--color-status-success' },
  { key: 'statusWarning', cssName: '--color-status-warning' },
  { key: 'statusDanger', cssName: '--color-status-danger' },
  { key: 'statusInfo', cssName: '--color-status-info' },
];

function formatColorValue(value: string, format: ExportColorFormat): string {
  return format === 'hex' ? formatHexString(value) : formatOklchString(value);
}

export function exportCssVariables(
  data: DesignSystemData,
  options: ExportOptions = {},
): string {
  const colorFormat = options.colorFormat ?? 'oklch';
  const colorSystem = computeColorSystemFromData(data);
  const paletteIds = getOrderedPaletteIds(data.colors);
  const semanticKeys = getOrderedSemanticKeys(data.colors);
  const customSemanticMap = getCustomSemanticMap(data.colors.customSemantic);
  const semanticCssByKey: Record<string, string> = Object.fromEntries(
    SEMANTIC_VAR_NAMES.map((entry) => [entry.key, entry.cssName]),
  );
  const typeSteps = getAllTypeScaleSteps(data.typography);
  const typeScale = computeTypographyScale(data.typography, 'vw');
  const spacingSystem = computeSpacingSystem(
    data.spacing,
    data.typography.minViewport,
    data.typography.maxViewport,
    'vw',
  );
  const radiusSystem = computeRadiusSystem(data.radius);

  const lines: string[] = [
    `/* ${data.meta.name || 'Elora Design System'} — Design Tokens (${colorFormat.toUpperCase()}) */`,
    ':root {',
    '  /* Color Primitives */',
  ];

  for (const role of paletteIds) {
    const ramp = colorSystem.ramps[role];
    if (!ramp) continue;
    for (const step of RAMP_STEPS) {
      lines.push(`  --color-${role}-${step}: ${formatColorValue(ramp[step], colorFormat)};`);
    }
  }

  lines.push('', '  /* Semantic Colors (Light) */');
  for (const key of semanticKeys) {
    const cssName = semanticCssByKey[key] ?? `--color-${key}`;
    const rawVal =
      key in colorSystem.semantic.light
        ? colorSystem.semantic.light[key as keyof SemanticColorTokens]
        : customSemanticMap[key]?.light;
    if (!rawVal) continue;
    lines.push(`  ${cssName}: ${formatColorValue(rawVal, colorFormat)};`);
  }

  lines.push('', '  /* Typography */');
  lines.push(`  --font-heading: ${formatFontStack(data.typography.roles.h1?.fontFamily ?? 'Inter')};`);
  lines.push(`  --font-body: ${formatFontStack(data.typography.roles.body?.fontFamily ?? 'Inter')};`);
  lines.push(`  --font-mono: ${formatFontStack(data.typography.roles.mono?.fontFamily ?? 'JetBrains Mono')};`);

  for (const { key } of typeSteps) {
    const stepVal = typeScale[key];
    if (stepVal) {
      lines.push(`  --text-${key}: ${stepVal.clamp};`);
    }
  }

  for (const roleKey of getTypographyRoleKeys(data.typography.roles)) {
    const role = data.typography.roles[roleKey];
    if (!role) continue;
    lines.push(`  --font-${roleKey}: ${formatFontStack(role.fontFamily)};`);
    lines.push(`  --text-${roleKey}: var(--text-${role.scaleStep});`);
    lines.push(`  --weight-${roleKey}: ${role.weight};`);
    lines.push(`  --leading-${roleKey}: ${role.lineHeight};`);
    lines.push(`  --tracking-${roleKey}: ${role.letterSpacing}em;`);
  }

  lines.push('', '  /* Fluid Spacing */');
  for (const key of spacingSystem.orderedKeys) {
    const stepVal = spacingSystem.steps[key];
    if (stepVal) {
      lines.push(`  --space-${key}: ${stepVal.clamp};`);
    }
  }
  lines.push(`  --space-s-m: ${spacingSystem.pairs['s-m'].clamp};`);
  lines.push(`  --space-m-l: ${spacingSystem.pairs['m-l'].clamp};`);
  lines.push(`  --space-l-2xl: ${spacingSystem.pairs['l-2xl'].clamp};`);

  lines.push('', '  /* Border Radius */');
  for (const key of RADIUS_SCALE_KEYS) {
    lines.push(`  --radius-${key}: ${radiusSystem.scale[key]};`);
  }
  lines.push(`  --radius-button: var(--radius-${data.radius.componentMap.button});`);
  lines.push(`  --radius-input: var(--radius-${data.radius.componentMap.input});`);
  lines.push(`  --radius-card: var(--radius-${data.radius.componentMap.card});`);
  lines.push(`  --radius-badge: var(--radius-${data.radius.componentMap.badge});`);
  lines.push(`  --radius-modal: var(--radius-${data.radius.componentMap.modal});`);
  lines.push('}');

  lines.push('', '[data-theme="dark"] {', '  /* Semantic Colors (Dark) */');
  for (const key of semanticKeys) {
    const cssName = semanticCssByKey[key] ?? `--color-${key}`;
    const rawVal =
      key in colorSystem.semantic.dark
        ? colorSystem.semantic.dark[key as keyof SemanticColorTokens]
        : customSemanticMap[key]?.dark;
    if (!rawVal) continue;
    lines.push(`  ${cssName}: ${formatColorValue(rawVal, colorFormat)};`);
  }
  lines.push('}', '');

  return lines.join('\n');
}
