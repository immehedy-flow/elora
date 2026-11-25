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
} from '@/engines/typography-engine';
import type { ExportOptions } from '@/exporters/export-css';
import {
  RAMP_STEPS,
  type DesignSystemData,
  type SemanticColorTokens,
} from '@/types/design-system';

const SEMANTIC_TW_MAP: ReadonlyArray<{ key: keyof SemanticColorTokens; token: string }> = [
  { key: 'bgCanvas', token: 'bg-canvas' },
  { key: 'bgSurface', token: 'bg-surface' },
  { key: 'bgSurfaceHover', token: 'bg-surface-hover' },
  { key: 'bgElevated', token: 'bg-elevated' },
  { key: 'borderSubtle', token: 'border-subtle' },
  { key: 'borderStrong', token: 'border-strong' },
  { key: 'textPrimary', token: 'text-primary' },
  { key: 'textSecondary', token: 'text-secondary' },
  { key: 'textMuted', token: 'text-muted' },
  { key: 'accentDefault', token: 'accent-default' },
  { key: 'accentHover', token: 'accent-hover' },
  { key: 'accentSubtle', token: 'accent-subtle' },
  { key: 'accentForeground', token: 'accent-foreground' },
  { key: 'secondaryDefault', token: 'secondary-default' },
  { key: 'secondaryForeground', token: 'secondary-foreground' },
  { key: 'statusSuccess', token: 'status-success' },
  { key: 'statusWarning', token: 'status-warning' },
  { key: 'statusDanger', token: 'status-danger' },
  { key: 'statusInfo', token: 'status-info' },
];

export function exportTailwindTheme(
  data: DesignSystemData,
  options: ExportOptions = {},
): string {
  const colorFormat = options.colorFormat ?? 'oklch';
  const fmtColor = (c: string) =>
    colorFormat === 'hex' ? formatHexString(c) : formatOklchString(c);

  const colorSystem = computeColorSystemFromData(data);
  const paletteIds = getOrderedPaletteIds(data.colors);
  const semanticKeys = getOrderedSemanticKeys(data.colors);
  const customSemanticMap = getCustomSemanticMap(data.colors.customSemantic);
  const tokenNameByKey: Record<string, string> = Object.fromEntries(
    SEMANTIC_TW_MAP.map((entry) => [entry.key, entry.token]),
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
    `/* ${data.meta.name || 'Elora Design System'} — Tailwind CSS v4 Theme */`,
    '@import "tailwindcss";',
    '',
    ':root {',
  ];

  for (const key of semanticKeys) {
    const token = tokenNameByKey[key] ?? key;
    const rawVal =
      key in colorSystem.semantic.light
        ? colorSystem.semantic.light[key as keyof SemanticColorTokens]
        : customSemanticMap[key]?.light;
    if (!rawVal) continue;
    lines.push(`  --semantic-${token}: ${fmtColor(rawVal)};`);
  }
  lines.push('}', '');

  lines.push('[data-theme="dark"] {');
  for (const key of semanticKeys) {
    const token = tokenNameByKey[key] ?? key;
    const rawVal =
      key in colorSystem.semantic.dark
        ? colorSystem.semantic.dark[key as keyof SemanticColorTokens]
        : customSemanticMap[key]?.dark;
    if (!rawVal) continue;
    lines.push(`  --semantic-${token}: ${fmtColor(rawVal)};`);
  }
  lines.push('}', '');

  lines.push('@theme inline {');
  lines.push('  /* Semantic Color Utilities (e.g. bg-accent-default, text-text-primary) */');
  for (const key of semanticKeys) {
    const token = tokenNameByKey[key] ?? key;
    lines.push(`  --color-${token}: var(--semantic-${token});`);
  }
  lines.push('}', '');

  lines.push('@theme {');
  lines.push('  /* Color Ramps */');
  for (const role of paletteIds) {
    const ramp = colorSystem.ramps[role];
    if (!ramp) continue;
    for (const step of RAMP_STEPS) {
      lines.push(`  --color-${role}-${step}: ${fmtColor(ramp[step])};`);
    }
  }

  lines.push('', '  /* Font Families */');
  lines.push(`  --font-heading: ${formatFontStack(data.typography.roles.h1?.fontFamily ?? 'Inter')};`);
  lines.push(`  --font-body: ${formatFontStack(data.typography.roles.body?.fontFamily ?? 'Inter')};`);
  lines.push(`  --font-mono: ${formatFontStack(data.typography.roles.mono?.fontFamily ?? 'JetBrains Mono')};`);

  lines.push('', '  /* Fluid Font Sizes */');
  for (const { key } of typeSteps) {
    const stepVal = typeScale[key];
    if (stepVal) {
      lines.push(`  --text-${key}: ${stepVal.clamp};`);
    }
  }

  lines.push('', '  /* Fluid Spacing */');
  for (const key of spacingSystem.orderedKeys) {
    const stepVal = spacingSystem.steps[key];
    if (stepVal) {
      lines.push(`  --spacing-${key}: ${stepVal.clamp};`);
    }
  }
  lines.push(`  --spacing-s-m: ${spacingSystem.pairs['s-m'].clamp};`);
  lines.push(`  --spacing-m-l: ${spacingSystem.pairs['m-l'].clamp};`);
  lines.push(`  --spacing-l-2xl: ${spacingSystem.pairs['l-2xl'].clamp};`);

  lines.push('', '  /* Border Radius */');
  for (const key of RADIUS_SCALE_KEYS) {
    lines.push(`  --radius-${key}: ${radiusSystem.scale[key]};`);
  }
  lines.push(`  --radius-button: ${radiusSystem.components.button};`);
  lines.push(`  --radius-input: ${radiusSystem.components.input};`);
  lines.push(`  --radius-card: ${radiusSystem.components.card};`);
  lines.push(`  --radius-badge: ${radiusSystem.components.badge};`);
  lines.push(`  --radius-modal: ${radiusSystem.components.modal};`);
  lines.push('}', '');

  return lines.join('\n');
}
