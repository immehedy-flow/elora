import * as Tooltip from '@radix-ui/react-tooltip';
import {
  Download,
  Layers,
  Maximize2,
  Moon,
  Palette,
  Redo2,
  Square,
  Sun,
  Type,
  Undo2,
} from 'lucide-react';
import type { ReactNode } from 'react';
import {
  useDesignSystemStore,
  useTemporalDesignStore,
} from '@/store/useDesignSystemStore';
import type { InspectorTab } from '@/types/design-system';

interface RailButtonProps {
  label: string;
  shortcut?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}

function RailButton({
  label,
  shortcut,
  active = false,
  disabled = false,
  onClick,
  children,
}: RailButtonProps) {
  return (
    <Tooltip.Root delayDuration={250}>
      <Tooltip.Trigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={label}
          aria-pressed={active}
          onClick={onClick}
          className={`elora-focus-ring flex h-8 w-8 items-center justify-center rounded-[6px] transition-colors ${
            disabled
              ? 'cursor-not-allowed text-[var(--elora-text-muted)] opacity-50'
              : active
                ? 'bg-[var(--elora-bg-active)] text-[var(--elora-text-primary)]'
                : 'text-[var(--elora-text-secondary)] hover:bg-[var(--elora-bg-hover)] hover:text-[var(--elora-text-primary)]'
          }`}
        >
          {children}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="right"
          sideOffset={8}
          className="z-50 flex items-center gap-2 rounded-[6px] border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)] px-2.5 py-1 text-[11px] font-medium text-[var(--elora-text-primary)]"
        >
          <span>{label}</span>
          {shortcut ? (
            <kbd className="elora-mono rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-1 py-0.5 text-[10px] text-[var(--elora-text-secondary)]">
              {shortcut}
            </kbd>
          ) : null}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

const NAV_TABS: ReadonlyArray<{
  id: InspectorTab;
  label: string;
  shortcut: string;
  icon: typeof Palette;
}> = [
  { id: 'colors', label: 'Colors', shortcut: '1', icon: Palette },
  { id: 'typography', label: 'Typography', shortcut: '2', icon: Type },
  { id: 'spacing', label: 'Spacing', shortcut: '3', icon: Maximize2 },
  { id: 'radius', label: 'Radius', shortcut: '4', icon: Square },
  { id: 'presets', label: 'Presets', shortcut: '5', icon: Layers },
];

interface LeftRailProps {
  onOpenExport: () => void;
}

export function LeftRail({ onOpenExport }: LeftRailProps) {
  const activeTab = useDesignSystemStore((s) => s.ui.activeInspectorTab);
  const eloraTheme = useDesignSystemStore((s) => s.ui.eloraTheme);
  const setActiveTab = useDesignSystemStore((s) => s.setActiveInspectorTab);
  const toggleEloraTheme = useDesignSystemStore((s) => s.toggleEloraTheme);

  const canUndo = useTemporalDesignStore((s) => s.pastStates.length > 0);
  const canRedo = useTemporalDesignStore((s) => s.futureStates.length > 0);
  const undo = useTemporalDesignStore((s) => s.undo);
  const redo = useTemporalDesignStore((s) => s.redo);

  return (
    <aside
      aria-label="Primary navigation"
      className="flex h-full w-[52px] shrink-0 flex-col items-center justify-between border-r border-[var(--elora-border-subtle)] bg-[var(--elora-bg-panel)] py-2.5"
    >
      <div className="flex flex-col items-center gap-3">
        {/* Monochrome Elora Studio Mark */}
        <div
          title="Elora Design System Studio"
          className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-[var(--elora-border-strong)] bg-[var(--elora-bg-surface)]"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="text-[var(--elora-text-primary)]"
          >
            <rect x="2" y="2" width="12" height="2.2" rx="1" fill="currentColor" />
            <rect x="2" y="6.9" width="8.5" height="2.2" rx="1" fill="currentColor" />
            <rect x="2" y="11.8" width="12" height="2.2" rx="1" fill="currentColor" />
          </svg>
        </div>

        <div className="h-px w-6 bg-[var(--elora-border-subtle)]" />

        <nav className="flex flex-col items-center gap-1" aria-label="Token categories">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <RailButton
                key={tab.id}
                label={tab.label}
                shortcut={tab.shortcut}
                active={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon className="h-4 w-4 stroke-[1.75]" />
              </RailButton>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col items-center gap-1">
        <RailButton
          label="Undo"
          shortcut="⌘Z"
          disabled={!canUndo}
          onClick={() => undo()}
        >
          <Undo2 className="h-4 w-4 stroke-[1.75]" />
        </RailButton>
        <RailButton
          label="Redo"
          shortcut="⌘⇧Z"
          disabled={!canRedo}
          onClick={() => redo()}
        >
          <Redo2 className="h-4 w-4 stroke-[1.75]" />
        </RailButton>

        <div className="my-1 h-px w-6 bg-[var(--elora-border-subtle)]" />

        <RailButton
          label={eloraTheme === 'dark' ? 'Switch Studio to Light' : 'Switch Studio to Dark'}
          onClick={toggleEloraTheme}
        >
          {eloraTheme === 'dark' ? (
            <Sun className="h-4 w-4 stroke-[1.75]" />
          ) : (
            <Moon className="h-4 w-4 stroke-[1.75]" />
          )}
        </RailButton>

        <RailButton label="Export Tokens" shortcut="⌘E" onClick={onOpenExport}>
          <Download className="h-4 w-4 stroke-[1.75]" />
        </RailButton>
      </div>
    </aside>
  );
}
