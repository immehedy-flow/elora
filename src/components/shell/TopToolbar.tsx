import {
  Check,
  Command,
  Download,
  Monitor,
  Moon,
  Share2,
  Smartphone,
  StretchHorizontal,
  Sun,
  Tablet,
} from 'lucide-react';
import { useState } from 'react';
import { SegmentedControl, type SegmentedOption } from '@/components/ui/SegmentedControl';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';
import type { PreviewTemplate } from '@/types/design-system';

const TEMPLATE_OPTIONS: readonly SegmentedOption<PreviewTemplate>[] = [
  { value: 'marketing', label: 'Marketing' },
  { value: 'saas', label: 'SaaS UI' },
  { value: 'editorial', label: 'Editorial' },
  { value: 'specimen', label: 'Specimen' },
];

type ViewportPreset = '375' | '768' | '1280' | 'fluid';

const VIEWPORT_PRESETS: ReadonlyArray<{
  id: ViewportPreset;
  label: string;
  width: number | 'fluid';
  icon: typeof Monitor;
}> = [
  { id: '375', label: 'Mobile (375px)', width: 375, icon: Smartphone },
  { id: '768', label: 'Tablet (768px)', width: 768, icon: Tablet },
  { id: '1280', label: 'Desktop (1280px)', width: 1280, icon: Monitor },
  { id: 'fluid', label: 'Fluid (100%)', width: 'fluid', icon: StretchHorizontal },
];

interface TopToolbarProps {
  measuredWidth: number;
  onShareUrl: () => void;
  onOpenExport: () => void;
  onOpenCommandPalette: () => void;
}

export function TopToolbar({
  measuredWidth,
  onShareUrl,
  onOpenExport,
  onOpenCommandPalette,
}: TopToolbarProps) {
  const activeTemplate = useDesignSystemStore((s) => s.ui.activePreviewTemplate);
  const previewWidth = useDesignSystemStore((s) => s.ui.previewWidth);
  const previewTheme = useDesignSystemStore((s) => s.ui.previewTheme);
  const setActiveTemplate = useDesignSystemStore((s) => s.setActivePreviewTemplate);
  const setPreviewWidth = useDesignSystemStore((s) => s.setPreviewWidth);
  const togglePreviewTheme = useDesignSystemStore((s) => s.togglePreviewTheme);

  const [copiedShare, setCopiedShare] = useState(false);

  const handleShare = () => {
    onShareUrl();
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 1600);
  };

  const displayPx =
    previewWidth === 'fluid' ? `${Math.round(measuredWidth)}px · Fluid` : `${previewWidth}px`;

  return (
    <header className="flex h-[48px] shrink-0 items-center justify-between gap-2 border-b border-[var(--elora-border-subtle)] bg-[var(--elora-bg-panel)] px-3">
      {/* Left: Template Switcher */}
      <div className="flex shrink-0 items-center gap-2">
        <SegmentedControl
          ariaLabel="Preview template"
          options={TEMPLATE_OPTIONS}
          value={activeTemplate}
          onChange={setActiveTemplate}
        />
      </div>

      {/* Center: Viewport Presets + Live Pixel Readout */}
      <div className="hidden shrink-0 items-center gap-2 xl:flex">
        <div
          role="group"
          aria-label="Viewport presets"
          className="inline-flex items-center rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] p-0.5"
        >
          {VIEWPORT_PRESETS.map((preset) => {
            const Icon = preset.icon;
            const active = previewWidth === preset.width;
            return (
              <button
                key={preset.id}
                type="button"
                title={preset.label}
                aria-label={preset.label}
                aria-pressed={active}
                onClick={() => setPreviewWidth(preset.width)}
                className={`elora-focus-ring inline-flex h-6 w-7 items-center justify-center rounded-[4px] transition-colors ${
                  active
                    ? 'bg-[var(--elora-bg-active)] text-[var(--elora-text-primary)]'
                    : 'text-[var(--elora-text-secondary)] hover:text-[var(--elora-text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 stroke-[1.75]" />
              </button>
            );
          })}
        </div>
        <span className="elora-mono elora-tabular min-w-[88px] whitespace-nowrap text-center text-[11px] text-[var(--elora-text-secondary)]">
          {displayPx}
        </span>
      </div>

      {/* Right: Brand Preview Theme, Share, Command Palette, Primary Export */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          title="Command Palette (⌘K)"
          className="elora-focus-ring hidden h-7 items-center gap-1 whitespace-nowrap rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] text-[var(--elora-text-secondary)] transition-colors hover:border-[var(--elora-border-strong)] hover:text-[var(--elora-text-primary)] xl:inline-flex"
        >
          <Command className="h-3 w-3" />
          <span className="elora-mono text-[10px]">K</span>
        </button>

        <button
          type="button"
          onClick={togglePreviewTheme}
          title="Toggle Brand Preview Light/Dark"
          className="elora-focus-ring inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2.5 text-[11px] font-medium text-[var(--elora-text-primary)] transition-colors hover:bg-[var(--elora-bg-hover)]"
        >
          {previewTheme === 'light' ? (
            <Sun className="h-3.5 w-3.5 shrink-0 text-[var(--elora-text-secondary)]" />
          ) : (
            <Moon className="h-3.5 w-3.5 shrink-0 text-[var(--elora-text-secondary)]" />
          )}
          <span className="hidden 2xl:inline">
            {previewTheme === 'light' ? 'Preview: Light' : 'Preview: Dark'}
          </span>
          <span className="2xl:hidden">
            {previewTheme === 'light' ? 'Light' : 'Dark'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          title="Copy shareable URL"
          className="elora-focus-ring inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2.5 text-[11px] font-medium text-[var(--elora-text-primary)] transition-colors hover:bg-[var(--elora-bg-hover)]"
        >
          {copiedShare ? (
            <Check className="h-3.5 w-3.5 shrink-0 text-[var(--elora-text-primary)]" />
          ) : (
            <Share2 className="h-3.5 w-3.5 shrink-0 text-[var(--elora-text-secondary)]" />
          )}
          <span>{copiedShare ? 'Copied' : 'Share'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="elora-focus-ring inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-[6px] bg-[var(--elora-btn-primary-bg)] px-3 text-[11px] font-semibold text-[var(--elora-btn-primary-fg)] transition-opacity hover:opacity-90"
        >
          <Download className="h-3.5 w-3.5 shrink-0" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
