import type { CSSProperties } from 'react';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';

const roleStyle = (
  role: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'subtitle' | 'body' | 'eyebrow' | 'button' | 'mono',
): CSSProperties => ({
  fontFamily: `var(--font-${role})`,
  fontSize: `var(--text-${role})`,
  fontWeight: `var(--weight-${role})` as unknown as number,
  lineHeight: `var(--leading-${role})`,
  letterSpacing: `var(--tracking-${role})`,
  textTransform: `var(--transform-${role})` as CSSProperties['textTransform'],
});

export function EditorialTemplate() {
  const brandName = useDesignSystemStore((s) => s.meta.name) || 'Elora Journal';

  return (
    <article
      style={{
        padding: 'var(--space-2xl) var(--space-lg)',
        maxWidth: '72ch',
        margin: '0 auto',
        gap: 'var(--space-md)',
      }}
      className="flex flex-col"
    >
      <div style={{ gap: 'var(--space-xs)' }} className="flex flex-col">
        <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-accent-default)' }}>
          {brandName} · Monograph 04
        </span>
        <h1 style={{ ...roleStyle('h1'), color: 'var(--color-text-primary)' }}>
          Designing Perceptual Color & Fluid Scale Systems
        </h1>
        <p style={{ ...roleStyle('subtitle'), color: 'var(--color-text-secondary)' }}>
          Why cylindrical OKLCH uniformity and container-relative clamp equations eliminate
          fragile breakpoint overrides across modern digital products.
        </p>
        <div
          style={{
            ...roleStyle('mono'),
            color: 'var(--color-text-muted)',
            borderBottom: '1px solid var(--color-border-subtle)',
            paddingBottom: 'var(--space-sm)',
          }}
        >
          Nov 2026 · 6 min read · Typography & Color Theory
        </div>
      </div>

      <p style={{ ...roleStyle('body'), color: 'var(--color-text-primary)' }}>
        Traditional color pickers treat saturation and lightness as independent geometric axes,
        even though human vision perceives yellow at 50% HSL lightness as dramatically brighter
        than cobalt blue at the exact same numeric coordinate. Moving into{' '}
        <code
          style={{
            ...roleStyle('mono'),
            backgroundColor: 'var(--color-bg-surface)',
            border: '1px solid var(--color-border-subtle)',
            borderRadius: 'var(--radius-xs)',
            padding: '1px 5px',
          }}
        >
          oklch(L C H)
        </code>{' '}
        restores predictable contrast across entire 50–950 scales.
      </p>

      <h2
        style={{
          ...roleStyle('h2'),
          color: 'var(--color-text-primary)',
          marginTop: 'var(--space-md)',
        }}
      >
        1. Eliminating Breakpoint Jumps
      </h2>
      <p style={{ ...roleStyle('body'), color: 'var(--color-text-secondary)' }}>
        Instead of snapping headings abruptly at arbitrary pixel thresholds, linear interpolation
        between minimum and maximum viewport bounds keeps hierarchy proportional at every width.
      </p>

      <blockquote
        style={{
          borderLeft: '3px solid var(--color-accent-default)',
          backgroundColor: 'var(--color-bg-surface)',
          borderRadius: '0 var(--radius-card) var(--radius-card) 0',
          padding: 'var(--space-md)',
          color: 'var(--color-text-primary)',
        }}
      >
        “Good design systems feel inevitable: every margin, corner radius, and contrast pair
        reads as the consequence of one coherent mathematical model.”
      </blockquote>

      <h3
        style={{
          ...roleStyle('h3'),
          color: 'var(--color-text-primary)',
          marginTop: 'var(--space-sm)',
        }}
      >
        2. Container-Aware Token Binding
      </h3>
      <p style={{ ...roleStyle('body'), color: 'var(--color-text-secondary)' }}>
        When components consume semantic CSS custom properties such as{' '}
        <code
          style={{
            ...roleStyle('mono'),
            backgroundColor: 'var(--color-bg-surface)',
            borderRadius: 'var(--radius-xs)',
            padding: '1px 5px',
          }}
        >
          var(--space-m-l)
        </code>{' '}
        and{' '}
        <code
          style={{
            ...roleStyle('mono'),
            backgroundColor: 'var(--color-bg-surface)',
            borderRadius: 'var(--radius-xs)',
            padding: '1px 5px',
          }}
        >
          var(--radius-card)
        </code>
        , dark mode and responsive density shifts require zero component rewrites.
      </p>

      <h4 style={{ ...roleStyle('h4'), color: 'var(--color-text-primary)' }}>
        Summary Formula (H4)
      </h4>
      <pre
        style={{
          ...roleStyle('mono'),
          backgroundColor: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border-subtle)',
          borderRadius: 'var(--radius-card)',
          padding: 'var(--space-md)',
          overflowX: 'auto',
          color: 'var(--color-text-primary)',
        }}
      >
        {`font-size: var(--text-h1); /* fluid clamp() */\npadding: var(--space-s-m) var(--space-m-l);\nborder-radius: var(--radius-card);`}
      </pre>

      <h5 style={{ ...roleStyle('h5'), color: 'var(--color-text-primary)' }}>
        Implementation Notes (H5)
      </h5>
      <h6 style={{ ...roleStyle('h6'), color: 'var(--color-text-secondary)' }}>
        Figure 1.1 · Token hierarchy mapping (H6)
      </h6>
    </article>
  );
}
