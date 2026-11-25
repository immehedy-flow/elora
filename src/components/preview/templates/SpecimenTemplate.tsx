import { useMemo, type CSSProperties } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  computeColorSystem,
  getContrastReport,
  getOrderedPaletteIds,
} from '@/engines/color-engine';
import { computeRadiusSystem, RADIUS_SCALE_KEYS } from '@/engines/radius-engine';
import { computeSpacingSystem } from '@/engines/spacing-engine';
import { computeTypographyScale, getAllTypeScaleSteps } from '@/engines/typography-engine';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';
import { RAMP_STEPS } from '@/types/design-system';

const monoStyle: CSSProperties = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.78em',
};

export function SpecimenTemplate() {
  const { meta, colors, typography, spacing, radius, previewTheme } = useDesignSystemStore(
    useShallow((s) => ({
      meta: s.meta,
      colors: s.colors,
      typography: s.typography,
      spacing: s.spacing,
      radius: s.radius,
      previewTheme: s.ui.previewTheme,
    })),
  );

  const colorSys = useMemo(
    () =>
      computeColorSystem(
        colors.seeds,
        colors.rampOverrides,
        colors.semanticOverrides,
        colors.customPalettes ?? [],
      ),
    [colors],
  );
  const rampRoles = useMemo(() => getOrderedPaletteIds(colors), [colors]);
  const allTypeSteps = useMemo(() => getAllTypeScaleSteps(typography), [typography]);
  const typeScale = useMemo(() => computeTypographyScale(typography, 'vw'), [typography]);
  const spacingSys = useMemo(
    () =>
      computeSpacingSystem(
        spacing,
        typography.minViewport,
        typography.maxViewport,
        'vw',
      ),
    [spacing, typography.minViewport, typography.maxViewport],
  );
  const radiusSys = useMemo(() => computeRadiusSystem(radius), [radius]);

  const semantic = colorSys.semantic[previewTheme];

  const pairs = [
    { name: 'text.primary / bg.canvas', fg: semantic.textPrimary, bg: semantic.bgCanvas },
    { name: 'text.secondary / bg.canvas', fg: semantic.textSecondary, bg: semantic.bgCanvas },
    { name: 'accent.fg / accent.default', fg: semantic.accentForeground, bg: semantic.accentDefault },
    { name: 'secondary.fg / secondary', fg: semantic.secondaryForeground, bg: semantic.secondaryDefault },
  ];

  return (
    <div style={{ padding: 'var(--space-lg)', gap: 'var(--space-xl)' }} className="flex flex-col">
      {/* Header */}
      <header
        style={{
          borderBottom: '1px solid var(--color-border-subtle)',
          paddingBottom: 'var(--space-md)',
        }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <span
            style={{
              fontFamily: 'var(--font-eyebrow)',
              fontSize: 'var(--text-eyebrow)',
              letterSpacing: 'var(--tracking-eyebrow)',
              textTransform: 'var(--transform-eyebrow)' as CSSProperties['textTransform'],
              color: 'var(--color-accent-default)',
            }}
          >
            Token Specimen · {previewTheme}
          </span>
          <h1
            style={{
              fontFamily: 'var(--font-h1)',
              fontSize: 'var(--text-h2)',
              fontWeight: 'var(--weight-h1)' as unknown as number,
              lineHeight: 'var(--leading-h1)',
              color: 'var(--color-text-primary)',
            }}
          >
            {meta.name || 'Untitled System'}
          </h1>
        </div>
        <span style={{ ...monoStyle, color: 'var(--color-text-muted)' }}>
          {typography.minViewport}px → {typography.maxViewport}px fluid spec
        </span>
      </header>

      {/* Color Ramps */}
      <section style={{ gap: 'var(--space-sm)' }} className="flex flex-col">
        <h2
          style={{
            fontFamily: 'var(--font-h3)',
            fontSize: 'var(--text-h3)',
            fontWeight: 'var(--weight-h3)' as unknown as number,
          }}
        >
          Color Ramps (50–950)
        </h2>
        <div style={{ gap: 'var(--space-md)' }} className="flex flex-col">
          {rampRoles.map((role) => (
            <div key={role} style={{ gap: 'var(--space-2xs)' }} className="flex flex-col">
              <span
                style={{
                  ...monoStyle,
                  color: 'var(--color-text-secondary)',
                  textTransform: 'uppercase',
                }}
              >
                {role}
              </span>
              <div className="grid grid-cols-11 gap-1">
                {RAMP_STEPS.map((step) => {
                  const hex = colorSys.ramps[role][step];
                  return (
                    <div key={step} className="flex flex-col gap-1">
                      <div
                        style={{
                          backgroundColor: hex,
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--color-border-subtle)',
                          height: '36px',
                        }}
                      />
                      <span style={{ ...monoStyle, color: 'var(--color-text-muted)', fontSize: '0.68em' }}>
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Semantic Contrast Pairs */}
      <section style={{ gap: 'var(--space-sm)' }} className="flex flex-col">
        <h2
          style={{
            fontFamily: 'var(--font-h3)',
            fontSize: 'var(--text-h3)',
            fontWeight: 'var(--weight-h3)' as unknown as number,
          }}
        >
          Semantic Contrast Pairs
        </h2>
        <div style={{ gap: 'var(--space-sm)' }} className="elora-cq-grid-2">
          {pairs.map((p) => {
            const report = getContrastReport(p.fg, p.bg);
            return (
              <div
                key={p.name}
                style={{
                  backgroundColor: p.bg,
                  color: p.fg,
                  border: '1px solid var(--color-border-strong)',
                  borderRadius: 'var(--radius-card)',
                  padding: 'var(--space-md)',
                }}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex flex-col">
                  <span style={{ fontWeight: 600 }}>Sample Aa</span>
                  <span style={{ ...monoStyle, opacity: 0.85 }}>{p.name}</span>
                </div>
                <span style={monoStyle}>
                  {report.wcagRatio}:1 ({report.wcagGrade}) · Lc {Math.abs(report.apcaLc)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Fluid Type Scale Ladder */}
      <section style={{ gap: 'var(--space-sm)' }} className="flex flex-col">
        <h2
          style={{
            fontFamily: 'var(--font-h3)',
            fontSize: 'var(--text-h3)',
            fontWeight: 'var(--weight-h3)' as unknown as number,
          }}
        >
          Fluid Type Scale
        </h2>
        <div
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            border: '1px solid var(--color-border-subtle)',
            borderRadius: 'var(--radius-card)',
            padding: 'var(--space-md)',
            gap: 'var(--space-sm)',
          }}
          className="flex flex-col"
        >
          {allTypeSteps
            .slice()
            .reverse()
            .map(({ key }) => {
              const step = typeScale[key];
              if (!step) return null;
              return (
                <div
                  key={key}
                  style={{
                    borderBottom: '1px solid var(--color-border-subtle)',
                    paddingBottom: 'var(--space-2xs)',
                  }}
                  className="flex flex-wrap items-baseline justify-between gap-2"
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: `var(--text-${key})`,
                      fontWeight: 600,
                      lineHeight: 1.15,
                    }}
                  >
                    text-{key} · The quick brown fox
                  </span>
                  <span style={{ ...monoStyle, color: 'var(--color-text-muted)' }}>
                    {step.minPx}px → {step.maxPx}px
                  </span>
                </div>
              );
            })}
        </div>
      </section>

      {/* Spacing & Radius */}
      <section style={{ gap: 'var(--space-md)' }} className="elora-cq-grid-2">
        <div
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            border: '1px solid var(--color-border-subtle)',
            borderRadius: 'var(--radius-card)',
            padding: 'var(--space-md)',
            gap: 'var(--space-xs)',
          }}
          className="flex flex-col"
        >
          <h3 style={{ fontFamily: 'var(--font-h4)', fontSize: 'var(--text-h4)' }}>
            Spacing Scale
          </h3>
          {spacingSys.orderedKeys.map((key) => {
            const step = spacingSys.steps[key];
            if (!step) return null;
            return (
              <div key={key} className="flex items-center gap-3">
                <span style={{ ...monoStyle, width: '56px', color: 'var(--color-text-muted)' }}>
                  {key}
                </span>
                <div
                  style={{
                    width: `var(--space-${key})`,
                    height: '12px',
                    backgroundColor: 'var(--color-accent-default)',
                    borderRadius: 'var(--radius-xs)',
                  }}
                />
                <span style={{ ...monoStyle, color: 'var(--color-text-secondary)' }}>
                  {step.minPx}–{step.maxPx}px
                </span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            border: '1px solid var(--color-border-subtle)',
            borderRadius: 'var(--radius-card)',
            padding: 'var(--space-md)',
            gap: 'var(--space-sm)',
          }}
          className="flex flex-col"
        >
          <h3 style={{ fontFamily: 'var(--font-h4)', fontSize: 'var(--text-h4)' }}>
            Border Radius Scale
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {RADIUS_SCALE_KEYS.map((key) => (
              <div key={key} className="flex flex-col items-center gap-1">
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: radiusSys.scale[key],
                    border: '2px solid var(--color-accent-default)',
                    backgroundColor: 'var(--color-accent-subtle)',
                  }}
                />
                <span style={{ ...monoStyle, color: 'var(--color-text-muted)' }}>
                  {key} ({radiusSys.scale[key]})
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
