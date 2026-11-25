import { RotateCcw } from 'lucide-react';
import { ColorInspector } from '@/components/inspector/ColorInspector';
import { PresetsPanel } from '@/components/inspector/PresetsPanel';
import { RadiusInspector } from '@/components/inspector/RadiusInspector';
import { SpacingInspector } from '@/components/inspector/SpacingInspector';
import { TypographyInspector } from '@/components/inspector/TypographyInspector';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';
import type { InspectorTab } from '@/types/design-system';

const TAB_META: Record<
  InspectorTab,
  { title: string; subtitle: string; resetLabel: string }
> = {
  colors: {
    title: 'Colors',
    subtitle: 'OKLCH ramps, neutral tint & semantic contrast',
    resetLabel: 'Reset Colors',
  },
  typography: {
    title: 'Typography',
    subtitle: 'Fluid clamp() scale & role assignments',
    resetLabel: 'Reset Type',
  },
  spacing: {
    title: 'Spacing',
    subtitle: 'Proportional fluid rhythm & layout pairs',
    resetLabel: 'Reset Spacing',
  },
  radius: {
    title: 'Radius',
    subtitle: 'Global corner scale & component mapping',
    resetLabel: 'Reset Radius',
  },
  presets: {
    title: 'Presets',
    subtitle: 'Curated starter brand systems',
    resetLabel: 'Reset All',
  },
};

export function InspectorPanel() {
  const activeTab = useDesignSystemStore((s) => s.ui.activeInspectorTab);
  const brandName = useDesignSystemStore((s) => s.meta.name);
  const setBrandName = useDesignSystemStore((s) => s.setBrandName);
  const resetColors = useDesignSystemStore((s) => s.resetColors);
  const resetTypography = useDesignSystemStore((s) => s.resetTypography);
  const resetSpacing = useDesignSystemStore((s) => s.resetSpacing);
  const resetRadius = useDesignSystemStore((s) => s.resetRadius);
  const resetAll = useDesignSystemStore((s) => s.resetAll);

  const meta = TAB_META[activeTab];

  const handleReset = () => {
    switch (activeTab) {
      case 'colors':
        resetColors();
        break;
      case 'typography':
        resetTypography();
        break;
      case 'spacing':
        resetSpacing();
        break;
      case 'radius':
        resetRadius();
        break;
      case 'presets':
        resetAll();
        break;
    }
  };

  return (
    <aside
      aria-label="Token inspector"
      className="flex h-full w-[320px] shrink-0 flex-col border-r border-[var(--elora-border-subtle)] bg-[var(--elora-bg-panel)]"
    >
      {/* Sticky Inspector Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-[var(--elora-border-subtle)] bg-[var(--elora-bg-panel)] px-3.5 py-2.5">
        <div className="min-w-0">
          <h2 className="text-[13px] font-semibold tracking-tight text-[var(--elora-text-primary)]">
            {meta.title}
          </h2>
          <p className="truncate text-[11px] text-[var(--elora-text-secondary)]">
            {meta.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          title={meta.resetLabel}
          className="elora-focus-ring inline-flex h-6 shrink-0 items-center gap-1 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] font-medium text-[var(--elora-text-secondary)] transition-colors hover:border-[var(--elora-border-strong)] hover:text-[var(--elora-text-primary)]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="elora-scroll flex-1 overflow-y-auto">
        {/* Brand System Name Control */}
        <div className="border-b border-[var(--elora-border-subtle)] px-3.5 py-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
              System Name
            </span>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Acme Design System"
              className="elora-focus-ring h-7 w-full rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2.5 text-[12px] font-medium text-[var(--elora-text-primary)] transition-colors placeholder:text-[var(--elora-text-muted)] focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)]"
            />
          </label>
        </div>

        {/* Active Tab Inspector */}
        {activeTab === 'colors' ? (
          <ColorInspector />
        ) : activeTab === 'typography' ? (
          <TypographyInspector />
        ) : activeTab === 'spacing' ? (
          <SpacingInspector />
        ) : activeTab === 'radius' ? (
          <RadiusInspector />
        ) : (
          <PresetsPanel />
        )}
      </div>
    </aside>
  );
}
