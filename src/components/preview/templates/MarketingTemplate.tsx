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

const FEATURES = [
  {
    tag: '01',
    title: 'Perceptual OKLCH Ramps',
    desc: 'Equal lightness steps across every hue so interactive states, surfaces, and borders stay calibrated in light and dark themes.',
  },
  {
    tag: '02',
    title: 'Fluid Clamp Scales',
    desc: 'Typography and spatial rhythm interpolate smoothly across every container width without brittle breakpoint jumps.',
  },
  {
    tag: '03',
    title: 'Zero-Drift Exports',
    desc: 'Emit production CSS variables, Tailwind v4 @theme blocks, SCSS mixins, and W3C DTCG 2025.10 JSON in one pass.',
  },
];

const IMPACT_STATS = [
  { metric: '98%', label: 'Contrast checks verified automatically' },
  { metric: '4.2ms', label: 'Runtime variable compilation overhead' },
  { metric: '4 targets', label: 'CSS, Tailwind v4, DTCG & SCSS' },
];

const FAQ_ITEMS = [
  {
    q: 'How does container-driven fluid scaling work?',
    a: 'Every scale token interpolates linearly between your minimum and maximum viewport bounds using clamp(), keeping proportions intact from 375px to 1440px.',
  },
  {
    q: 'Are light and dark semantic roles derived automatically?',
    a: 'Yes. Foreground ink pairs are evaluated against both APCA Lc and WCAG 2.1 ratios so primary buttons and badges stay legible on any brand hue.',
  },
  {
    q: 'Can we customize individual scale steps before export?',
    a: 'Every 50–950 ramp step and semantic role supports non-destructive manual overrides with one-click reset back to algorithmic values.',
  },
  {
    q: 'What does the W3C DTCG 2025.10 export include?',
    a: 'Structured OKLCH color objects, rem/px dimension tokens, fluid clamp metadata extensions, and Light/Dark semantic groups.',
  },
];

export function MarketingTemplate() {
  const brandName = useDesignSystemStore((s) => s.meta.name) || 'Acme Studio';

  return (
    <div style={{ padding: 'var(--space-lg)', gap: 'var(--space-2xl)' }} className="flex flex-col">
      {/* Top Navbar */}
      <nav
        style={{
          paddingBottom: 'var(--space-md)',
          borderBottom: '1px solid var(--color-border-subtle)',
        }}
        className="flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-2.5">
          <span
            style={{
              backgroundColor: 'var(--color-accent-default)',
              color: 'var(--color-accent-foreground)',
              borderRadius: 'var(--radius-sm)',
              width: '28px',
              height: '28px',
              ...roleStyle('button'),
            }}
            className="inline-flex items-center justify-center font-bold"
          >
            {brandName.slice(0, 1).toUpperCase()}
          </span>
          <span style={{ ...roleStyle('h5'), color: 'var(--color-text-primary)' }}>
            {brandName}
          </span>
        </div>

        <div
          style={{ gap: 'var(--space-md)', color: 'var(--color-text-secondary)' }}
          className="elora-cq-hide-sm items-center text-[0.92em]"
        >
          <span>Architecture</span>
          <span>Tokens</span>
          <span>Pricing</span>
          <span>FAQ</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            style={{
              color: 'var(--color-text-secondary)',
              borderRadius: 'var(--radius-button)',
              padding: 'var(--space-2xs) var(--space-xs)',
              ...roleStyle('button'),
            }}
            className="elora-cq-hide-sm"
          >
            Sign in
          </button>
          <button
            type="button"
            style={{
              backgroundColor: 'var(--color-accent-default)',
              color: 'var(--color-accent-foreground)',
              borderRadius: 'var(--radius-button)',
              padding: 'var(--space-2xs) var(--space-sm)',
              ...roleStyle('button'),
            }}
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Editorial Split Hero + Live System Preview Card */}
      <section
        style={{ gap: 'var(--space-xl)', alignItems: 'center' }}
        className="elora-cq-grid-2"
      >
        <div style={{ gap: 'var(--space-md)' }} className="flex flex-col items-start">
          <span
            style={{
              backgroundColor: 'var(--color-accent-subtle)',
              color: 'var(--color-accent-default)',
              borderRadius: 'var(--radius-badge)',
              padding: 'var(--space-3xs) var(--space-xs)',
              ...roleStyle('eyebrow'),
            }}
          >
            Release 2.4 · Design Infrastructure
          </span>

          <h1
            style={{
              ...roleStyle('h1'),
              color: 'var(--color-text-primary)',
              maxWidth: '15ch',
            }}
          >
            Ship cohesive systems at any scale.
          </h1>

          <p
            style={{
              ...roleStyle('subtitle'),
              color: 'var(--color-text-secondary)',
              maxWidth: '46ch',
            }}
          >
            {brandName} unifies perceptually accurate OKLCH color ramps, fluid type equations,
            and token-driven UI primitives into one predictable pipeline.
          </p>

          <div style={{ gap: 'var(--space-xs)', paddingTop: 'var(--space-2xs)' }} className="flex flex-wrap">
            <button
              type="button"
              style={{
                backgroundColor: 'var(--color-accent-default)',
                color: 'var(--color-accent-foreground)',
                borderRadius: 'var(--radius-button)',
                padding: 'var(--space-xs) var(--space-md)',
                ...roleStyle('button'),
              }}
            >
              Start Building Free
            </button>
            <button
              type="button"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-border-strong)',
                borderRadius: 'var(--radius-button)',
                padding: 'var(--space-xs) var(--space-md)',
                ...roleStyle('button'),
              }}
            >
              Explore Tokens
            </button>
          </div>

          <div
            style={{
              gap: 'var(--space-md)',
              paddingTop: 'var(--space-xs)',
              color: 'var(--color-text-muted)',
              ...roleStyle('mono'),
            }}
            className="flex flex-wrap items-center"
          >
            <span>99.98% Uptime</span>
            <span>·</span>
            <span>WCAG & APCA Verified</span>
            <span>·</span>
            <span>Zero Runtime Deps</span>
          </div>
        </div>

        {/* Hero Visual Telemetry / Token Card */}
        <div
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            border: '1px solid var(--color-border-strong)',
            borderRadius: 'var(--radius-card)',
            padding: 'var(--space-lg)',
            gap: 'var(--space-md)',
          }}
          className="flex flex-col"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col">
              <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-text-muted)' }}>
                Active Token Graph
              </span>
              <span style={{ ...roleStyle('h4'), color: 'var(--color-text-primary)' }}>
                {brandName} Core
              </span>
            </div>
            <span
              style={{
                ...roleStyle('mono'),
                color: 'var(--color-status-success)',
                border: '1px solid var(--color-status-success)',
                borderRadius: 'var(--radius-badge)',
                padding: '2px var(--space-xs)',
              }}
            >
              Synced
            </span>
          </div>

          {/* Mini Ramp Strip */}
          <div className="grid grid-cols-6 gap-1.5">
            {([100, 300, 500, 600, 700, 900] as const).map((step) => (
              <div key={step} className="flex flex-col gap-1">
                <div
                  style={{
                    backgroundColor: `var(--color-primary-${step})`,
                    borderRadius: 'var(--radius-sm)',
                    height: '32px',
                  }}
                />
                <span
                  style={{
                    ...roleStyle('mono'),
                    color: 'var(--color-text-muted)',
                    fontSize: '0.72em',
                  }}
                >
                  {step}
                </span>
              </div>
            ))}
          </div>

          {/* Sparkline / Velocity Card */}
          <div
            style={{
              backgroundColor: 'var(--color-bg-canvas)',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: 'var(--space-sm)',
              gap: 'var(--space-xs)',
            }}
            className="flex flex-col"
          >
            <div className="flex items-baseline justify-between">
              <span style={{ ...roleStyle('mono'), color: 'var(--color-text-secondary)' }}>
                Adoption Velocity
              </span>
              <span style={{ ...roleStyle('h4'), color: 'var(--color-accent-default)' }}>
                +42.8%
              </span>
            </div>
            <svg
              viewBox="0 0 260 56"
              fill="none"
              className="h-12 w-full"
              aria-hidden="true"
            >
              <path
                d="M4 46 C 36 44, 52 28, 84 32 C 114 36, 134 16, 168 20 C 198 24, 224 8, 256 6"
                stroke="var(--color-accent-default)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="256" cy="6" r="4" fill="var(--color-accent-default)" />
            </svg>
          </div>
        </div>
      </section>

      {/* Partner Logo Strip */}
      <section
        style={{
          borderTop: '1px solid var(--color-border-subtle)',
          borderBottom: '1px solid var(--color-border-subtle)',
          paddingTop: 'var(--space-md)',
          paddingBottom: 'var(--space-md)',
          gap: 'var(--space-md)',
        }}
        className="flex flex-wrap items-center justify-between"
      >
        <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-text-muted)' }}>
          Adopted by product teams at
        </span>
        <div
          style={{ gap: 'var(--space-lg)', color: 'var(--color-text-secondary)' }}
          className="flex flex-wrap items-center"
        >
          {['NORTHSTAR', 'KESTREL', 'VESPERA', 'HELIOS'].map((logo) => (
            <span
              key={logo}
              style={{ ...roleStyle('mono'), letterSpacing: '0.12em', fontWeight: 600 }}
            >
              {logo}
            </span>
          ))}
        </div>
      </section>

      {/* 3-Column Feature Grid */}
      <section style={{ gap: 'var(--space-md)' }} className="flex flex-col">
        <div style={{ gap: 'var(--space-2xs)' }} className="flex flex-col">
          <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-accent-default)' }}>
            Core Architecture
          </span>
          <h2 style={{ ...roleStyle('h2'), color: 'var(--color-text-primary)' }}>
            Every visual primitive, mathematically linked.
          </h2>
        </div>

        <div style={{ gap: 'var(--space-m-l)' }} className="elora-cq-grid-3">
          {FEATURES.map((feat) => (
            <article
              key={feat.tag}
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                border: '1px solid var(--color-border-subtle)',
                borderRadius: 'var(--radius-card)',
                padding: 'var(--space-md)',
                gap: 'var(--space-xs)',
              }}
              className="flex flex-col"
            >
              <div className="flex items-center justify-between">
                <span style={{ ...roleStyle('mono'), color: 'var(--color-accent-default)' }}>
                  {feat.tag}
                </span>
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: 'var(--radius-badge)',
                    backgroundColor: 'var(--color-accent-default)',
                  }}
                />
              </div>
              <h3 style={{ ...roleStyle('h3'), color: 'var(--color-text-primary)' }}>
                {feat.title}
              </h3>
              <p style={{ ...roleStyle('body'), color: 'var(--color-text-secondary)' }}>
                {feat.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Impact Metrics Strip */}
      <section
        style={{
          backgroundColor: 'var(--color-secondary-default)',
          color: 'var(--color-secondary-foreground)',
          borderRadius: 'var(--radius-card)',
          padding: 'var(--space-xl)',
          gap: 'var(--space-lg)',
        }}
        className="elora-cq-grid-3"
      >
        {IMPACT_STATS.map((item) => (
          <div key={item.metric} style={{ gap: 'var(--space-3xs)' }} className="flex flex-col">
            <span style={roleStyle('h2')}>{item.metric}</span>
            <span className="opacity-85">{item.label}</span>
          </div>
        ))}
      </section>

      {/* Alternating Workflow Spotlight + Testimonial */}
      <section style={{ gap: 'var(--space-m-l)' }} className="elora-cq-grid-2">
        <div
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            border: '1px solid var(--color-border-subtle)',
            borderRadius: 'var(--radius-card)',
            padding: 'var(--space-lg)',
            gap: 'var(--space-sm)',
          }}
          className="flex flex-col justify-between"
        >
          <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-accent-default)' }}>
            Multi-Brand Pipeline
          </span>
          <h3 style={{ ...roleStyle('h3'), color: 'var(--color-text-primary)' }}>
            One semantic contract across web, product UI, and editorial surfaces.
          </h3>
          <ul style={{ gap: 'var(--space-2xs)', color: 'var(--color-text-secondary)' }} className="flex flex-col">
            <li>• Automatic Light/Dark polarity inversion with APCA checks</li>
            <li>• Container-responsive fluid spacing pairs (s-m, m-l, l-2xl)</li>
            <li>• Shareable compressed URLs for instant stakeholder sign-off</li>
          </ul>
        </div>

        <blockquote
          style={{
            backgroundColor: 'var(--color-accent-subtle)',
            borderLeft: '4px solid var(--color-accent-default)',
            borderRadius: 'var(--radius-card)',
            padding: 'var(--space-lg)',
            gap: 'var(--space-md)',
          }}
          className="flex flex-col justify-between"
        >
          <p style={{ ...roleStyle('h4'), color: 'var(--color-text-primary)' }}>
            “We replaced three spreadsheets and four Tailwind theme plugins with a single token
            export. Dark mode contrast regressions dropped to zero.”
          </p>
          <div className="flex items-center gap-3">
            <div
              style={{
                backgroundColor: 'var(--color-accent-default)',
                color: 'var(--color-accent-foreground)',
                borderRadius: 'var(--radius-badge)',
                width: '32px',
                height: '32px',
                ...roleStyle('mono'),
              }}
              className="inline-flex items-center justify-center font-semibold"
            >
              MK
            </div>
            <div className="flex flex-col">
              <span style={{ color: 'var(--color-text-primary)', fontWeight: 600 }}>
                Maya Kapoor
              </span>
              <span style={{ ...roleStyle('mono'), color: 'var(--color-text-secondary)', fontSize: '0.82em' }}>
                Principal Design Engineer, Northstar
              </span>
            </div>
          </div>
        </blockquote>
      </section>

      {/* 3-Tier Pricing Comparison */}
      <section style={{ gap: 'var(--space-md)' }} className="flex flex-col">
        <div style={{ gap: 'var(--space-2xs)' }} className="flex flex-col">
          <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-accent-default)' }}>
            Transparent Plans
          </span>
          <h2 style={{ ...roleStyle('h2'), color: 'var(--color-text-primary)' }}>
            Start free, scale across every product team.
          </h2>
        </div>

        <div style={{ gap: 'var(--space-m-l)' }} className="elora-cq-grid-3">
          <div
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: 'var(--radius-card)',
              padding: 'var(--space-lg)',
              gap: 'var(--space-sm)',
            }}
            className="flex flex-col justify-between"
          >
            <div style={{ gap: 'var(--space-2xs)' }} className="flex flex-col">
              <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-text-muted)' }}>
                Starter
              </span>
              <h3 style={{ ...roleStyle('h2'), color: 'var(--color-text-primary)' }}>
                $0 <span style={{ ...roleStyle('body'), color: 'var(--color-text-muted)' }}>/ mo</span>
              </h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                Unlimited OKLCH palettes, fluid scales, and CSS/Tailwind token exports.
              </p>
            </div>
            <button
              type="button"
              style={{
                backgroundColor: 'var(--color-bg-elevated)',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-border-strong)',
                borderRadius: 'var(--radius-button)',
                padding: 'var(--space-xs) var(--space-md)',
                ...roleStyle('button'),
              }}
            >
              Use Community
            </button>
          </div>

          <div
            style={{
              backgroundColor: 'var(--color-bg-elevated)',
              border: '2px solid var(--color-accent-default)',
              borderRadius: 'var(--radius-card)',
              padding: 'var(--space-lg)',
              gap: 'var(--space-sm)',
            }}
            className="flex flex-col justify-between"
          >
            <div style={{ gap: 'var(--space-2xs)' }} className="flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-accent-default)' }}>
                  Team Studio
                </span>
                <span
                  style={{
                    backgroundColor: 'var(--color-accent-subtle)',
                    color: 'var(--color-accent-default)',
                    borderRadius: 'var(--radius-badge)',
                    padding: '2px var(--space-xs)',
                    ...roleStyle('mono'),
                  }}
                >
                  Popular
                </span>
              </div>
              <h3 style={{ ...roleStyle('h2'), color: 'var(--color-text-primary)' }}>
                $24 <span style={{ ...roleStyle('body'), color: 'var(--color-text-muted)' }}>/ seat</span>
              </h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                Multi-brand presets, automated DTCG sync, and shared team token libraries.
              </p>
            </div>
            <button
              type="button"
              style={{
                backgroundColor: 'var(--color-accent-default)',
                color: 'var(--color-accent-foreground)',
                borderRadius: 'var(--radius-button)',
                padding: 'var(--space-xs) var(--space-md)',
                ...roleStyle('button'),
              }}
            >
              Start 14-Day Trial
            </button>
          </div>

          <div
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: 'var(--radius-card)',
              padding: 'var(--space-lg)',
              gap: 'var(--space-sm)',
            }}
            className="flex flex-col justify-between"
          >
            <div style={{ gap: 'var(--space-2xs)' }} className="flex flex-col">
              <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-text-muted)' }}>
                Enterprise
              </span>
              <h3 style={{ ...roleStyle('h2'), color: 'var(--color-text-primary)' }}>
                Custom
              </h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                SSO, GitHub PR automation, custom compliance gates, and dedicated support.
              </p>
            </div>
            <button
              type="button"
              style={{
                backgroundColor: 'var(--color-bg-elevated)',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-border-strong)',
                borderRadius: 'var(--radius-button)',
                padding: 'var(--space-xs) var(--space-md)',
                ...roleStyle('button'),
              }}
            >
              Talk to Sales
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Grid */}
      <section style={{ gap: 'var(--space-md)' }} className="flex flex-col">
        <h2 style={{ ...roleStyle('h3'), color: 'var(--color-text-primary)' }}>
          Frequently Asked Questions
        </h2>
        <div style={{ gap: 'var(--space-sm)' }} className="elora-cq-grid-2">
          {FAQ_ITEMS.map((item) => (
            <div
              key={item.q}
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                border: '1px solid var(--color-border-subtle)',
                borderRadius: 'var(--radius-card)',
                padding: 'var(--space-md)',
                gap: 'var(--space-2xs)',
              }}
              className="flex flex-col"
            >
              <h4 style={{ ...roleStyle('h5'), color: 'var(--color-text-primary)' }}>
                {item.q}
              </h4>
              <p style={{ ...roleStyle('body'), color: 'var(--color-text-secondary)' }}>
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section
        style={{
          backgroundColor: 'var(--color-secondary-default)',
          color: 'var(--color-secondary-foreground)',
          borderRadius: 'var(--radius-card)',
          padding: 'var(--space-xl)',
          gap: 'var(--space-md)',
        }}
        className="flex flex-wrap items-center justify-between"
      >
        <div style={{ gap: 'var(--space-2xs)' }} className="flex flex-col">
          <h2 style={roleStyle('h3')}>Ready to standardize your design tokens?</h2>
          <p className="opacity-85">
            Export production-ready CSS, Tailwind v4, SCSS, and W3C DTCG JSON in one click.
          </p>
        </div>
        <button
          type="button"
          style={{
            backgroundColor: 'var(--color-accent-default)',
            color: 'var(--color-accent-foreground)',
            borderRadius: 'var(--radius-button)',
            padding: 'var(--space-xs) var(--space-md)',
            ...roleStyle('button'),
          }}
        >
          Export System
        </button>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--color-border-subtle)',
          paddingTop: 'var(--space-lg)',
          gap: 'var(--space-lg)',
          color: 'var(--color-text-secondary)',
        }}
        className="elora-cq-grid-4"
      >
        <div style={{ gap: 'var(--space-2xs)' }} className="flex flex-col">
          <span style={{ ...roleStyle('h5'), color: 'var(--color-text-primary)' }}>
            {brandName}
          </span>
          <span style={{ fontSize: '0.88em', color: 'var(--color-text-muted)' }}>
            Perceptual design token engineering for modern product teams.
          </span>
        </div>
        <div style={{ gap: 'var(--space-3xs)' }} className="flex flex-col text-[0.9em]">
          <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-text-primary)' }}>
            Product
          </span>
          <span>Color Engine</span>
          <span>Fluid Scales</span>
          <span>Token Exports</span>
        </div>
        <div style={{ gap: 'var(--space-3xs)' }} className="flex flex-col text-[0.9em]">
          <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-text-primary)' }}>
            Developers
          </span>
          <span>W3C DTCG 2025.10</span>
          <span>Tailwind CSS v4</span>
          <span>CLI & API</span>
        </div>
        <div style={{ gap: 'var(--space-3xs)' }} className="flex flex-col text-[0.9em]">
          <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-text-primary)' }}>
            Company
          </span>
          <span>Changelog</span>
          <span>Security</span>
          <span>Contact</span>
        </div>
      </footer>
    </div>
  );
}
