import * as Dialog from '@radix-ui/react-dialog';
import * as Tabs from '@radix-ui/react-tabs';
import { Check, Copy, Download, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { exportCssVariables, type ExportColorFormat } from '@/exporters/export-css';
import { exportDtcgJson } from '@/exporters/export-dtcg';
import { exportScssTokens } from '@/exporters/export-scss';
import { exportTailwindTheme } from '@/exporters/export-tailwind';
import { exportTokensZip } from '@/exporters/export-zip';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';

type ExportTab = 'css' | 'tailwind' | 'dtcg' | 'scss';

const TAB_CONFIG: ReadonlyArray<{
  id: ExportTab;
  label: string;
  filename: string;
  lang: 'css' | 'json' | 'scss';
}> = [
  { id: 'css', label: 'CSS Variables', filename: 'tokens.css', lang: 'css' },
  { id: 'tailwind', label: 'Tailwind v4', filename: 'theme.css', lang: 'css' },
  { id: 'dtcg', label: 'W3C DTCG 2025.10', filename: 'tokens.json', lang: 'json' },
  { id: 'scss', label: 'SCSS', filename: '_tokens.scss', lang: 'scss' },
];

interface ExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExportModal({ open, onOpenChange }: ExportModalProps) {
  const { meta, colors, typography, spacing, radius, eloraTheme } = useDesignSystemStore(
    useShallow((s) => ({
      meta: s.meta,
      colors: s.colors,
      typography: s.typography,
      spacing: s.spacing,
      radius: s.radius,
      eloraTheme: s.ui.eloraTheme,
    })),
  );

  const [activeTab, setActiveTab] = useState<ExportTab>('css');
  const [colorFormat, setColorFormat] = useState<ExportColorFormat>('oklch');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [highlightedHtml, setHighlightedHtml] = useState<string | null>(null);

  const designData = useMemo(
    () => ({ meta, colors, typography, spacing, radius }),
    [meta, colors, typography, spacing, radius],
  );

  const currentTabMeta = TAB_CONFIG.find((t) => t.id === activeTab) ?? TAB_CONFIG[0];

  const code = useMemo(() => {
    const opts = { colorFormat };
    switch (activeTab) {
      case 'css':
        return exportCssVariables(designData, opts);
      case 'tailwind':
        return exportTailwindTheme(designData, opts);
      case 'dtcg':
        return exportDtcgJson(designData, opts);
      case 'scss':
        return exportScssTokens(designData, opts);
    }
  }, [activeTab, colorFormat, designData]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const runHighlight = async () => {
      try {
        const [
          { createHighlighterCore },
          { createJavaScriptRegexEngine },
          cssLang,
          jsonLang,
          scssLang,
          minDark,
          minLight,
        ] = await Promise.all([
          import('shiki/core'),
          import('shiki/engine/javascript'),
          import('shiki/langs/css.mjs'),
          import('shiki/langs/json.mjs'),
          import('shiki/langs/scss.mjs'),
          import('shiki/themes/min-dark.mjs'),
          import('shiki/themes/min-light.mjs'),
        ]);

        const highlighter = await createHighlighterCore({
          themes: [minDark.default, minLight.default],
          langs: [cssLang.default, jsonLang.default, scssLang.default],
          engine: createJavaScriptRegexEngine(),
        });

        const html = highlighter.codeToHtml(code, {
          lang: currentTabMeta.lang,
          theme: eloraTheme === 'dark' ? 'min-dark' : 'min-light',
        });
        highlighter.dispose();

        if (!cancelled) {
          setHighlightedHtml(html);
        }
      } catch {
        if (!cancelled) {
          setHighlightedHtml(null);
        }
      }
    };

    void runHighlight();
    return () => {
      cancelled = true;
    };
  }, [open, code, currentTabMeta.lang, eloraTheme]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleZipDownload = async () => {
    setDownloading(true);
    try {
      await exportTokensZip(designData, { colorFormat });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 flex h-[80vh] max-h-[680px] w-[92vw] max-w-[820px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[8px] border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)] text-[var(--elora-text-primary)] outline-none">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--elora-border-subtle)] px-4 py-3">
            <div>
              <Dialog.Title className="text-[14px] font-semibold tracking-tight">
                Export Design Tokens
              </Dialog.Title>
              <Dialog.Description className="text-[11px] text-[var(--elora-text-secondary)]">
                Production-ready outputs for {meta.name || 'Elora Design System'}
              </Dialog.Description>
            </div>

            <div className="flex items-center gap-2">
              <SegmentedControl
                ariaLabel="Color output format"
                value={colorFormat}
                onChange={setColorFormat}
                options={[
                  { value: 'oklch', label: 'OKLCH' },
                  { value: 'hex', label: 'HEX' },
                ]}
              />

              <button
                type="button"
                onClick={handleZipDownload}
                disabled={downloading}
                className="elora-focus-ring inline-flex h-7 items-center gap-1.5 rounded-[6px] bg-[var(--elora-btn-primary-bg)] px-3 text-[11px] font-semibold text-[var(--elora-btn-primary-fg)] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{downloading ? 'Bundling...' : 'Download .zip'}</span>
              </button>

              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close export modal"
                  className="elora-focus-ring inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] text-[var(--elora-text-secondary)] hover:text-[var(--elora-text-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </Dialog.Close>
            </div>
          </div>

          {/* Format Tabs & Code View */}
          <Tabs.Root
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as ExportTab)}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex items-center justify-between border-b border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-4 py-2">
              <Tabs.List className="flex items-center gap-1">
                {TAB_CONFIG.map((tab) => (
                  <Tabs.Trigger
                    key={tab.id}
                    value={tab.id}
                    className="elora-focus-ring rounded-[5px] px-2.5 py-1 text-[11px] font-medium text-[var(--elora-text-secondary)] transition-colors hover:text-[var(--elora-text-primary)] data-[state=active]:bg-[var(--elora-bg-active)] data-[state=active]:text-[var(--elora-text-primary)]"
                  >
                    {tab.label}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>

              <div className="flex items-center gap-2">
                <span className="elora-mono text-[11px] text-[var(--elora-text-muted)]">
                  {currentTabMeta.filename}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="elora-focus-ring inline-flex h-6 items-center gap-1 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-panel)] px-2 text-[11px] font-medium text-[var(--elora-text-primary)] hover:border-[var(--elora-border-strong)]"
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="elora-scroll min-h-0 flex-1 overflow-auto bg-[var(--elora-bg-canvas)] p-4">
              {highlightedHtml ? (
                <div
                  className="elora-mono grayscale text-[12px] leading-relaxed [&>pre]:!bg-transparent [&>pre]:!m-0 [&>pre]:!p-0"
                  dangerouslySetInnerHTML={{ __html: highlightedHtml }}
                />
              ) : (
                <pre className="elora-mono m-0 text-[12px] leading-relaxed text-[var(--elora-text-primary)]">
                  <code>{code}</code>
                </pre>
              )}
            </div>
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
