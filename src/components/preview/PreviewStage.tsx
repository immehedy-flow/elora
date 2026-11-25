import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { EditorialTemplate } from '@/components/preview/templates/EditorialTemplate';
import { MarketingTemplate } from '@/components/preview/templates/MarketingTemplate';
import { SaasTemplate } from '@/components/preview/templates/SaasTemplate';
import { SpecimenTemplate } from '@/components/preview/templates/SpecimenTemplate';
import { compilePreviewCssVars } from '@/engines/css-vars-compiler';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';

interface PreviewStageProps {
  onMeasuredWidthChange: (width: number) => void;
}

export function PreviewStage({ onMeasuredWidthChange }: PreviewStageProps) {
  const { meta, colors, typography, spacing, radius, previewTheme, activeTemplate, previewWidth } =
    useDesignSystemStore(
      useShallow((s) => ({
        meta: s.meta,
        colors: s.colors,
        typography: s.typography,
        spacing: s.spacing,
        radius: s.radius,
        previewTheme: s.ui.previewTheme,
        activeTemplate: s.ui.activePreviewTemplate,
        previewWidth: s.ui.previewWidth,
      })),
    );
  const setPreviewWidth = useDesignSystemStore((s) => s.setPreviewWidth);

  const stageRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const compiledVars = useMemo(
    () =>
      compilePreviewCssVars(
        { meta, colors, typography, spacing, radius },
        previewTheme,
      ),
    [meta, colors, typography, spacing, radius, previewTheme],
  );

  // Stream live pixel width back to TopToolbar
  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        onMeasuredWidthChange(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [onMeasuredWidthChange]);

  const startResize = (edge: 'left' | 'right', event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    const frame = frameRef.current;
    const stage = stageRef.current;
    if (!frame || !stage) return;

    const startX = event.clientX;
    const startWidth = frame.getBoundingClientRect().width;
    const maxAllowed = Math.max(360, stage.getBoundingClientRect().width - 64);

    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);

    const handleMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startX;
      // Centered frame grows/shrinks symmetrically by 2x pointer movement
      const signedDelta = edge === 'right' ? deltaX * 2 : -deltaX * 2;
      const nextWidth = Math.round(Math.min(maxAllowed, Math.max(320, startWidth + signedDelta)));
      setPreviewWidth(nextWidth);
    };

    const handleUp = () => {
      setIsDragging(false);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  return (
    <main
      ref={stageRef}
      className="elora-scroll relative flex flex-1 items-start justify-center overflow-auto bg-[var(--elora-bg-canvas)] p-6"
    >
      <div
        className={`relative flex max-w-full items-stretch justify-center ${
          previewWidth === 'fluid' ? 'w-full' : ''
        }`}
        style={{
          width: previewWidth === 'fluid' ? '100%' : `${previewWidth}px`,
        }}
      >
        {/* Left Drag Handle */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize preview frame from left edge"
          onPointerDown={(e) => startResize('left', e)}
          className="group absolute -left-3.5 top-0 bottom-0 z-10 flex w-3 cursor-ew-resize items-center justify-center select-none touch-none"
        >
          <span
            className={`h-10 w-1 rounded-full transition-colors ${
              isDragging
                ? 'bg-[var(--elora-text-primary)]'
                : 'bg-[var(--elora-border-strong)] opacity-60 group-hover:opacity-100'
            }`}
          />
        </div>

        {/* Isolated Preview Container */}
        <div
          ref={frameRef}
          data-elora-preview
          data-theme={previewTheme}
          style={
            {
              ...compiledVars,
              width: previewWidth === 'fluid' ? '100%' : `${previewWidth}px`,
            } as CSSProperties
          }
          className={`min-h-[560px] w-full max-w-full rounded-[8px] border border-[var(--elora-border-subtle)] ${
            isDragging ? 'transition-none select-none' : 'transition-[width] duration-150'
          }`}
        >
          {activeTemplate === 'marketing' ? (
            <MarketingTemplate />
          ) : activeTemplate === 'saas' ? (
            <SaasTemplate />
          ) : activeTemplate === 'editorial' ? (
            <EditorialTemplate />
          ) : (
            <SpecimenTemplate />
          )}
        </div>

        {/* Right Drag Handle */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize preview frame from right edge"
          onPointerDown={(e) => startResize('right', e)}
          className="group absolute -right-3.5 top-0 bottom-0 z-10 flex w-3 cursor-ew-resize items-center justify-center select-none touch-none"
        >
          <span
            className={`h-10 w-1 rounded-full transition-colors ${
              isDragging
                ? 'bg-[var(--elora-text-primary)]'
                : 'bg-[var(--elora-border-strong)] opacity-60 group-hover:opacity-100'
            }`}
          />
        </div>
      </div>
    </main>
  );
}
