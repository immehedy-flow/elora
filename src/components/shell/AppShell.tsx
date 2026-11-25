import * as Tooltip from '@radix-ui/react-tooltip';
import { useCallback, useEffect, useState } from 'react';
import { ExportModal } from '@/components/export/ExportModal';
import { PreviewStage } from '@/components/preview/PreviewStage';
import { CommandPalette } from '@/components/shell/CommandPalette';
import { InspectorPanel } from '@/components/shell/InspectorPanel';
import { LeftRail } from '@/components/shell/LeftRail';
import { TopToolbar } from '@/components/shell/TopToolbar';
import { syncGoogleFontsLink } from '@/engines/typography-engine';
import { buildShareUrl, decodeDesignSystemHash } from '@/store/share-url';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';
import type { InspectorTab } from '@/types/design-system';

const TAB_BY_DIGIT: Record<string, InspectorTab> = {
  '1': 'colors',
  '2': 'typography',
  '3': 'spacing',
  '4': 'radius',
  '5': 'presets',
};

export function AppShell() {
  const eloraTheme = useDesignSystemStore((s) => s.ui.eloraTheme);
  const typeRoles = useDesignSystemStore((s) => s.typography.roles);
  const setActiveInspectorTab = useDesignSystemStore((s) => s.setActiveInspectorTab);
  const loadDesignSystem = useDesignSystemStore((s) => s.loadDesignSystem);

  const [measuredWidth, setMeasuredWidth] = useState(1280);
  const [exportOpen, setExportOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2000);
  }, []);

  // Hydrate shared state from #s=... URL hash on initial mount
  useEffect(() => {
    const hydrateFromHash = () => {
      const decoded = decodeDesignSystemHash(window.location.hash);
      if (decoded) {
        loadDesignSystem(decoded);
        useDesignSystemStore.temporal.getState().clear();
        showNotice(`Loaded shared system: ${decoded.meta.name}`);
      }
    };

    hydrateFromHash();
    window.addEventListener('hashchange', hydrateFromHash);
    return () => window.removeEventListener('hashchange', hydrateFromHash);
  }, [loadDesignSystem, showNotice]);

  // Sync Elora chrome theme attribute onto <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-elora-theme', eloraTheme);
  }, [eloraTheme]);

  // Dynamically load active Google Fonts into document.head
  useEffect(() => {
    syncGoogleFontsLink(typeRoles);
  }, [typeRoles]);

  // Global keyboard shortcuts: ⌘K, ⌘E, ⌘Z / ⌘⇧Z, Tabs 1-5
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInput =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();

      if (mod && key === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }

      if (mod && key === 'e') {
        event.preventDefault();
        setExportOpen((prev) => !prev);
        return;
      }

      if (mod && key === 'z') {
        if (isInput) return;
        event.preventDefault();
        const temporal = useDesignSystemStore.temporal.getState();
        if (event.shiftKey) {
          temporal.redo();
        } else {
          temporal.undo();
        }
        return;
      }

      if (mod && key === 'y') {
        if (isInput) return;
        event.preventDefault();
        useDesignSystemStore.temporal.getState().redo();
        return;
      }

      if (!mod && !event.altKey && !isInput && event.key in TAB_BY_DIGIT) {
        const nextTab = TAB_BY_DIGIT[event.key];
        if (nextTab) {
          setActiveInspectorTab(nextTab);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActiveInspectorTab]);

  const handleShareUrl = useCallback(async () => {
    const state = useDesignSystemStore.getState();
    const url = buildShareUrl({
      meta: state.meta,
      colors: state.colors,
      typography: state.typography,
      spacing: state.spacing,
      radius: state.radius,
    });
    window.history.replaceState(null, '', url);
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
    }
    showNotice('Shareable URL copied to clipboard');
  }, [showNotice]);

  return (
    <Tooltip.Provider delayDuration={250}>
      <div className="flex h-screen w-screen overflow-hidden bg-[var(--elora-bg-canvas)] text-[var(--elora-text-primary)]">
        <LeftRail onOpenExport={() => setExportOpen(true)} />
        <InspectorPanel />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopToolbar
            measuredWidth={measuredWidth}
            onShareUrl={() => void handleShareUrl()}
            onOpenExport={() => setExportOpen(true)}
            onOpenCommandPalette={() => setCommandOpen(true)}
          />
          <PreviewStage onMeasuredWidthChange={setMeasuredWidth} />
        </div>

        <ExportModal open={exportOpen} onOpenChange={setExportOpen} />
        <CommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          onOpenExport={() => setExportOpen(true)}
          onShareUrl={() => void handleShareUrl()}
        />

        {notice ? (
          <div
            role="status"
            className="fixed bottom-4 right-4 z-50 rounded-[6px] border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)] px-3 py-1.5 text-[12px] text-[var(--elora-text-primary)]"
          >
            {notice}
          </div>
        ) : null}
      </div>
    </Tooltip.Provider>
  );
}
