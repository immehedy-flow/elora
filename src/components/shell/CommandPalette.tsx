import * as Dialog from '@radix-ui/react-dialog';
import {
  Download,
  Layers,
  Maximize2,
  Monitor,
  Moon,
  Palette,
  Redo2,
  Search,
  Share2,
  Square,
  Sun,
  Type,
  Undo2,
} from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { BRAND_PRESETS } from '@/data/presets';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';

interface CommandItem {
  id: string;
  label: string;
  group: string;
  shortcut?: string;
  icon: ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenExport: () => void;
  onShareUrl: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  onOpenExport,
  onShareUrl,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  const setActiveInspectorTab = useDesignSystemStore((s) => s.setActiveInspectorTab);
  const setActivePreviewTemplate = useDesignSystemStore((s) => s.setActivePreviewTemplate);
  const setPreviewWidth = useDesignSystemStore((s) => s.setPreviewWidth);
  const toggleEloraTheme = useDesignSystemStore((s) => s.toggleEloraTheme);
  const togglePreviewTheme = useDesignSystemStore((s) => s.togglePreviewTheme);
  const loadDesignSystem = useDesignSystemStore((s) => s.loadDesignSystem);

  const commands = useMemo<CommandItem[]>(() => {
    const base: CommandItem[] = [
      {
        id: 'tab-colors',
        group: 'Navigate',
        label: 'Inspector: Colors',
        shortcut: '1',
        icon: <Palette className="h-3.5 w-3.5" />,
        run: () => setActiveInspectorTab('colors'),
      },
      {
        id: 'tab-type',
        group: 'Navigate',
        label: 'Inspector: Typography',
        shortcut: '2',
        icon: <Type className="h-3.5 w-3.5" />,
        run: () => setActiveInspectorTab('typography'),
      },
      {
        id: 'tab-spacing',
        group: 'Navigate',
        label: 'Inspector: Spacing',
        shortcut: '3',
        icon: <Maximize2 className="h-3.5 w-3.5" />,
        run: () => setActiveInspectorTab('spacing'),
      },
      {
        id: 'tab-radius',
        group: 'Navigate',
        label: 'Inspector: Radius',
        shortcut: '4',
        icon: <Square className="h-3.5 w-3.5" />,
        run: () => setActiveInspectorTab('radius'),
      },
      {
        id: 'tab-presets',
        group: 'Navigate',
        label: 'Inspector: Presets',
        shortcut: '5',
        icon: <Layers className="h-3.5 w-3.5" />,
        run: () => setActiveInspectorTab('presets'),
      },
      {
        id: 'tpl-marketing',
        group: 'Preview Template',
        label: 'Preview: Marketing Landing',
        icon: <Monitor className="h-3.5 w-3.5" />,
        run: () => setActivePreviewTemplate('marketing'),
      },
      {
        id: 'tpl-saas',
        group: 'Preview Template',
        label: 'Preview: SaaS Dashboard UI',
        icon: <Monitor className="h-3.5 w-3.5" />,
        run: () => setActivePreviewTemplate('saas'),
      },
      {
        id: 'tpl-editorial',
        group: 'Preview Template',
        label: 'Preview: Editorial Monograph',
        icon: <Monitor className="h-3.5 w-3.5" />,
        run: () => setActivePreviewTemplate('editorial'),
      },
      {
        id: 'tpl-specimen',
        group: 'Preview Template',
        label: 'Preview: Token Specimen',
        icon: <Monitor className="h-3.5 w-3.5" />,
        run: () => setActivePreviewTemplate('specimen'),
      },
      {
        id: 'vp-mobile',
        group: 'Viewport',
        label: 'Viewport: Mobile (375px)',
        icon: <Monitor className="h-3.5 w-3.5" />,
        run: () => setPreviewWidth(375),
      },
      {
        id: 'vp-tablet',
        group: 'Viewport',
        label: 'Viewport: Tablet (768px)',
        icon: <Monitor className="h-3.5 w-3.5" />,
        run: () => setPreviewWidth(768),
      },
      {
        id: 'vp-desktop',
        group: 'Viewport',
        label: 'Viewport: Desktop (1280px)',
        icon: <Monitor className="h-3.5 w-3.5" />,
        run: () => setPreviewWidth(1280),
      },
      {
        id: 'vp-fluid',
        group: 'Viewport',
        label: 'Viewport: Fluid (100%)',
        icon: <Monitor className="h-3.5 w-3.5" />,
        run: () => setPreviewWidth('fluid'),
      },
      {
        id: 'toggle-preview-theme',
        group: 'Actions',
        label: 'Toggle Brand Preview Light / Dark',
        icon: <Sun className="h-3.5 w-3.5" />,
        run: () => togglePreviewTheme(),
      },
      {
        id: 'toggle-studio-theme',
        group: 'Actions',
        label: 'Toggle Elora Studio Light / Dark',
        icon: <Moon className="h-3.5 w-3.5" />,
        run: () => toggleEloraTheme(),
      },
      {
        id: 'undo',
        group: 'Actions',
        label: 'Undo Last Token Change',
        shortcut: '⌘Z',
        icon: <Undo2 className="h-3.5 w-3.5" />,
        run: () => useDesignSystemStore.temporal.getState().undo(),
      },
      {
        id: 'redo',
        group: 'Actions',
        label: 'Redo Token Change',
        shortcut: '⌘⇧Z',
        icon: <Redo2 className="h-3.5 w-3.5" />,
        run: () => useDesignSystemStore.temporal.getState().redo(),
      },
      {
        id: 'share',
        group: 'Actions',
        label: 'Copy Shareable URL',
        icon: <Share2 className="h-3.5 w-3.5" />,
        run: onShareUrl,
      },
      {
        id: 'export',
        group: 'Actions',
        label: 'Open Export Tokens Modal',
        shortcut: '⌘E',
        icon: <Download className="h-3.5 w-3.5" />,
        run: onOpenExport,
      },
    ];

    const presetItems: CommandItem[] = BRAND_PRESETS.map((preset) => ({
      id: `preset-${preset.id}`,
      group: 'Load Preset',
      label: `Apply Preset: ${preset.name}`,
      icon: <Layers className="h-3.5 w-3.5" />,
      run: () => loadDesignSystem(structuredClone(preset.data)),
    }));

    return [...base, ...presetItems];
  }, [
    loadDesignSystem,
    onOpenExport,
    onShareUrl,
    setActiveInspectorTab,
    setActivePreviewTemplate,
    setPreviewWidth,
    toggleEloraTheme,
    togglePreviewTheme,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q),
    );
  }, [commands, query]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) setQuery('');
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed top-[18%] left-1/2 z-50 flex w-[92vw] max-w-[520px] -translate-x-1/2 flex-col overflow-hidden rounded-[8px] border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)] text-[var(--elora-text-primary)] outline-none">
          <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
          <Dialog.Description className="sr-only">
            Search and execute Elora studio actions
          </Dialog.Description>

          <div className="flex items-center gap-2 border-b border-[var(--elora-border-subtle)] px-3.5 py-2.5">
            <Search className="h-4 w-4 text-[var(--elora-text-muted)]" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filtered[0]) {
                  filtered[0].run();
                  onOpenChange(false);
                }
              }}
              placeholder="Type a command, template, or preset..."
              className="w-full bg-transparent text-[13px] text-[var(--elora-text-primary)] outline-none placeholder:text-[var(--elora-text-muted)]"
            />
            <kbd className="elora-mono rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--elora-text-muted)]">
              ESC
            </kbd>
          </div>

          <div className="elora-scroll max-h-[340px] overflow-y-auto p-1.5">
            {filtered.length === 0 ? (
              <p className="py-6 text-center text-[12px] text-[var(--elora-text-muted)]">
                No matching commands
              </p>
            ) : (
              filtered.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => {
                    cmd.run();
                    onOpenChange(false);
                  }}
                  className="elora-focus-ring flex w-full items-center justify-between gap-3 rounded-[6px] px-2.5 py-2 text-left text-[12px] text-[var(--elora-text-primary)] hover:bg-[var(--elora-bg-hover)]"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-[var(--elora-text-secondary)]">{cmd.icon}</span>
                    <span>{cmd.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[var(--elora-text-muted)]">
                      {cmd.group}
                    </span>
                    {cmd.shortcut ? (
                      <kbd className="elora-mono rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--elora-text-secondary)]">
                        {cmd.shortcut}
                      </kbd>
                    ) : null}
                  </div>
                </button>
              ))
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
