import { create, useStore } from 'zustand';
import { persist } from 'zustand/middleware';
import { temporal } from 'zundo';
import {
  BUILT_IN_COLOR_PALETTE_ROLES,
  BUILT_IN_SEMANTIC_TOKEN_KEYS,
  type ColorPaletteRole,
  type ColorSeedConfig,
  type DesignSystemData,
  type DesignSystemState,
  type DesignSystemUIState,
  type InspectorTab,
  type PreviewTemplate,
  type RadiusComponentMap,
  type RadiusConfig,
  type RadiusPreset,
  type RampStep,
  type SemanticTokenKey,
  type SpacingConfig,
  type TypeRoleConfig,
  type TypographyConfig,
} from '@/types/design-system';

export const DEFAULT_DESIGN_SYSTEM_DATA: DesignSystemData = {
  meta: {
    name: 'Fintech Crisp',
  },
  colors: {
    seeds: {
      primary: '#2563EB',
      secondary: '#0F172A',
      accent: '#0891B2',
      neutralTint: 'cool',
      neutralTintStrength: 0.008,
    },
    customPalettes: [],
    paletteOrder: [...BUILT_IN_COLOR_PALETTE_ROLES],
    rampOverrides: {},
    semanticOverrides: {
      light: {},
      dark: {},
    },
    customSemantic: [],
    semanticOrder: [...BUILT_IN_SEMANTIC_TOKEN_KEYS],
  },
  typography: {
    minViewport: 375,
    maxViewport: 1440,
    baseSizeMin: 15,
    baseSizeMax: 17,
    scaleRatioMin: 1.2,
    scaleRatioMax: 1.333,
    customSteps: [],
    roles: {
      h1: {
        fontFamily: 'Bricolage Grotesque',
        weight: 700,
        lineHeight: 1.06,
        letterSpacing: -0.03,
        textTransform: 'none',
        scaleStep: '4xl',
      },
      h2: {
        fontFamily: 'Bricolage Grotesque',
        weight: 600,
        lineHeight: 1.14,
        letterSpacing: -0.025,
        textTransform: 'none',
        scaleStep: '3xl',
      },
      h3: {
        fontFamily: 'Bricolage Grotesque',
        weight: 600,
        lineHeight: 1.22,
        letterSpacing: -0.015,
        textTransform: 'none',
        scaleStep: '2xl',
      },
      h4: {
        fontFamily: 'Bricolage Grotesque',
        weight: 600,
        lineHeight: 1.3,
        letterSpacing: -0.01,
        textTransform: 'none',
        scaleStep: 'xl',
      },
      h5: {
        fontFamily: 'Bricolage Grotesque',
        weight: 600,
        lineHeight: 1.35,
        letterSpacing: -0.005,
        textTransform: 'none',
        scaleStep: 'lg',
      },
      h6: {
        fontFamily: 'Bricolage Grotesque',
        weight: 600,
        lineHeight: 1.4,
        letterSpacing: 0,
        textTransform: 'none',
        scaleStep: 'base',
      },
      subtitle: {
        fontFamily: 'Inter',
        weight: 400,
        lineHeight: 1.5,
        letterSpacing: -0.005,
        textTransform: 'none',
        scaleStep: 'lg',
      },
      body: {
        fontFamily: 'Inter',
        weight: 400,
        lineHeight: 1.6,
        letterSpacing: 0,
        textTransform: 'none',
        scaleStep: 'base',
      },
      eyebrow: {
        fontFamily: 'Inter',
        weight: 600,
        lineHeight: 1.2,
        letterSpacing: 0.08,
        textTransform: 'uppercase',
        scaleStep: 'xs',
      },
      button: {
        fontFamily: 'Inter',
        weight: 500,
        lineHeight: 1.1,
        letterSpacing: -0.005,
        textTransform: 'none',
        scaleStep: 'sm',
      },
      mono: {
        fontFamily: 'JetBrains Mono',
        weight: 500,
        lineHeight: 1.5,
        letterSpacing: 0,
        textTransform: 'none',
        scaleStep: 'sm',
      },
    },
  },
  spacing: {
    baseUnitMin: 4,
    baseUnitMax: 4,
    fluidScaleFactor: 1.25,
    steps: {
      '3xs': 1,
      '2xs': 2,
      xs: 3,
      sm: 4,
      md: 6,
      lg: 8,
      xl: 12,
      '2xl': 16,
      '3xl': 24,
    },
  },
  radius: {
    preset: 'balanced',
    baseRadius: 8,
    componentMap: {
      button: 'md',
      input: 'md',
      card: 'lg',
      badge: 'full',
      modal: 'xl',
    },
  },
};

export const DEFAULT_UI_STATE: DesignSystemUIState = {
  eloraTheme: 'dark',
  previewTheme: 'light',
  activeInspectorTab: 'colors',
  activePreviewTemplate: 'marketing',
  previewWidth: 'fluid',
};

export interface DesignSystemActions {
  // Meta
  setBrandName: (name: string) => void;

  // Colors
  updateColorSeeds: (patch: Partial<ColorSeedConfig>) => void;
  setRampOverride: (role: ColorPaletteRole, step: RampStep, value: string | null) => void;
  setSemanticOverride: (theme: 'light' | 'dark', key: SemanticTokenKey, value: string | null) => void;
  addCustomPalette: (name: string, seed: string) => void;
  updateCustomPaletteSeed: (id: string, seed: string) => void;
  removeCustomPalette: (id: string) => void;
  reorderPalettes: (nextOrder: string[]) => void;
  resetPaletteOrder: () => void;
  addCustomSemanticToken: (key: string, light: string, dark: string) => void;
  updateCustomSemanticToken: (key: string, theme: 'light' | 'dark', value: string) => void;
  removeCustomSemanticToken: (key: string) => void;
  reorderSemanticTokens: (nextOrder: string[]) => void;
  resetSemanticOrder: () => void;
  resetColors: () => void;

  // Typography
  updateTypographyConfig: (patch: Partial<Omit<TypographyConfig, 'roles'>>) => void;
  updateTypeRole: (role: string, patch: Partial<TypeRoleConfig>) => void;
  addTypeRole: (key: string, config?: Partial<TypeRoleConfig>) => void;
  removeTypeRole: (key: string) => void;
  addTypographyScaleStep: (key: string, exponent: number) => void;
  removeTypographyScaleStep: (key: string) => void;
  resetTypography: () => void;

  // Spacing
  updateSpacingConfig: (patch: Partial<Omit<SpacingConfig, 'steps'>>) => void;
  updateSpacingStep: (step: string, multiplier: number) => void;
  addSpacingStep: (key: string, multiplier: number) => void;
  removeSpacingStep: (key: string) => void;
  resetSpacing: () => void;

  // Radius
  setRadiusPreset: (preset: RadiusPreset) => void;
  updateRadiusConfig: (patch: Partial<Omit<RadiusConfig, 'componentMap'>>) => void;
  updateRadiusComponent: <K extends keyof RadiusComponentMap>(
    component: K,
    token: RadiusComponentMap[K],
  ) => void;
  resetRadius: () => void;

  // Presets & Sharing
  loadDesignSystem: (data: DesignSystemData) => void;
  resetAll: () => void;

  // UI (excluded from undo/redo history)
  toggleEloraTheme: () => void;
  setEloraTheme: (theme: 'dark' | 'light') => void;
  togglePreviewTheme: () => void;
  setPreviewTheme: (theme: 'light' | 'dark') => void;
  setActiveInspectorTab: (tab: InspectorTab) => void;
  setActivePreviewTemplate: (template: PreviewTemplate) => void;
  setPreviewWidth: (width: number | 'fluid') => void;
}

export type DesignSystemStore = DesignSystemState & DesignSystemActions;

const RADIUS_PRESET_CONFIGS: Record<
  Exclude<RadiusPreset, 'custom'>,
  { baseRadius: number; componentMap: RadiusComponentMap }
> = {
  sharp: {
    baseRadius: 0,
    componentMap: { button: 'none', input: 'none', card: 'none', badge: 'none', modal: 'none' },
  },
  technical: {
    baseRadius: 4,
    componentMap: { button: 'sm', input: 'sm', card: 'md', badge: 'sm', modal: 'lg' },
  },
  balanced: {
    baseRadius: 8,
    componentMap: { button: 'md', input: 'md', card: 'lg', badge: 'full', modal: 'xl' },
  },
  soft: {
    baseRadius: 14,
    componentMap: { button: 'lg', input: 'md', card: 'xl', badge: 'full', modal: '2xl' },
  },
  pill: {
    baseRadius: 20,
    componentMap: { button: 'full', input: 'full', card: 'xl', badge: 'full', modal: '2xl' },
  },
};

function normalizeTokenSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const extractDesignData = (state: DesignSystemStore): DesignSystemData => ({
  meta: state.meta,
  colors: state.colors,
  typography: state.typography,
  spacing: state.spacing,
  radius: state.radius,
});

export function normalizeLoadedDesignData(data: DesignSystemData): DesignSystemData {
  const defaultRoles = DEFAULT_DESIGN_SYSTEM_DATA.typography.roles;
  const headingFamily = data.typography.roles.h4?.fontFamily ?? data.typography.roles.h1?.fontFamily ?? 'Inter';
  const customPalettes = data.colors.customPalettes ?? [];
  const customSemantic = data.colors.customSemantic ?? [];
  const defaultPaletteOrder = [
    ...BUILT_IN_COLOR_PALETTE_ROLES,
    ...customPalettes.map((p) => p.id),
  ];
  const defaultSemanticOrder = [
    ...BUILT_IN_SEMANTIC_TOKEN_KEYS,
    ...customSemantic.map((t) => t.key),
  ];

  return {
    ...data,
    colors: {
      ...data.colors,
      customPalettes,
      paletteOrder: data.colors.paletteOrder?.length ? data.colors.paletteOrder : defaultPaletteOrder,
      customSemantic,
      semanticOrder: data.colors.semanticOrder?.length ? data.colors.semanticOrder : defaultSemanticOrder,
    },
    typography: {
      ...data.typography,
      customSteps: data.typography.customSteps ?? [],
      roles: {
        ...defaultRoles,
        h5: { ...defaultRoles.h5!, fontFamily: headingFamily },
        h6: { ...defaultRoles.h6!, fontFamily: headingFamily },
        ...data.typography.roles,
      },
    },
  };
}

export const useDesignSystemStore = create<DesignSystemStore>()(
  temporal(
    persist(
      (set) => ({
        ...DEFAULT_DESIGN_SYSTEM_DATA,
        ui: DEFAULT_UI_STATE,

        setBrandName: (name) =>
          set((state) => ({
            meta: { ...state.meta, name },
          })),

        updateColorSeeds: (patch) =>
          set((state) => ({
            colors: {
              ...state.colors,
              seeds: { ...state.colors.seeds, ...patch },
            },
          })),

        setRampOverride: (role, step, value) =>
          set((state) => {
            const currentRole = { ...(state.colors.rampOverrides[role] ?? {}) };
            if (value === null) {
              delete currentRole[step];
            } else {
              currentRole[step] = value;
            }
            const nextRampOverrides = { ...state.colors.rampOverrides };
            if (Object.keys(currentRole).length === 0) {
              delete nextRampOverrides[role];
            } else {
              nextRampOverrides[role] = currentRole;
            }
            return {
              colors: {
                ...state.colors,
                rampOverrides: nextRampOverrides,
              },
            };
          }),

        setSemanticOverride: (theme, key, value) =>
          set((state) => {
            const currentTheme = { ...state.colors.semanticOverrides[theme] };
            if (value === null) {
              delete currentTheme[key];
            } else {
              currentTheme[key] = value;
            }
            return {
              colors: {
                ...state.colors,
                semanticOverrides: {
                  ...state.colors.semanticOverrides,
                  [theme]: currentTheme,
                },
              },
            };
          }),

        addCustomPalette: (name, seed) =>
          set((state) => {
            const id = normalizeTokenSlug(name);
            const builtInSet = new Set<string>(BUILT_IN_COLOR_PALETTE_ROLES);
            const existing = state.colors.customPalettes ?? [];
            if (!id || builtInSet.has(id) || existing.some((p) => p.id === id)) {
              return state;
            }
            const nextPalettes = [
              ...existing,
              { id, label: name.trim() || id, seed: seed.toUpperCase() },
            ];
            const currentOrder = state.colors.paletteOrder ?? [...BUILT_IN_COLOR_PALETTE_ROLES];
            return {
              colors: {
                ...state.colors,
                customPalettes: nextPalettes,
                paletteOrder: currentOrder.includes(id) ? currentOrder : [...currentOrder, id],
              },
            };
          }),

        updateCustomPaletteSeed: (id, seed) =>
          set((state) => ({
            colors: {
              ...state.colors,
              customPalettes: (state.colors.customPalettes ?? []).map((p) =>
                p.id === id ? { ...p, seed: seed.toUpperCase() } : p,
              ),
            },
          })),

        removeCustomPalette: (id) =>
          set((state) => {
            const nextOverrides = { ...state.colors.rampOverrides };
            delete nextOverrides[id];
            return {
              colors: {
                ...state.colors,
                customPalettes: (state.colors.customPalettes ?? []).filter((p) => p.id !== id),
                paletteOrder: (state.colors.paletteOrder ?? [...BUILT_IN_COLOR_PALETTE_ROLES]).filter(
                  (pid) => pid !== id,
                ),
                rampOverrides: nextOverrides,
              },
            };
          }),

        reorderPalettes: (nextOrder) =>
          set((state) => ({
            colors: {
              ...state.colors,
              paletteOrder: nextOrder,
            },
          })),

        resetPaletteOrder: () =>
          set((state) => ({
            colors: {
              ...state.colors,
              paletteOrder: [
                ...BUILT_IN_COLOR_PALETTE_ROLES,
                ...(state.colors.customPalettes ?? []).map((p) => p.id),
              ],
            },
          })),

        addCustomSemanticToken: (rawKey, light, dark) =>
          set((state) => {
            const slug = normalizeTokenSlug(rawKey);
            const builtInSet = new Set<string>(BUILT_IN_SEMANTIC_TOKEN_KEYS);
            const existing = state.colors.customSemantic ?? [];
            if (!slug || builtInSet.has(slug) || existing.some((t) => t.key === slug)) {
              return state;
            }
            const nextCustom = [
              ...existing,
              { key: slug, light: light.toUpperCase(), dark: dark.toUpperCase() },
            ];
            const currentOrder = state.colors.semanticOrder ?? [...BUILT_IN_SEMANTIC_TOKEN_KEYS];
            return {
              colors: {
                ...state.colors,
                customSemantic: nextCustom,
                semanticOrder: currentOrder.includes(slug)
                  ? currentOrder
                  : [...currentOrder, slug],
              },
            };
          }),

        updateCustomSemanticToken: (key, theme, value) =>
          set((state) => ({
            colors: {
              ...state.colors,
              customSemantic: (state.colors.customSemantic ?? []).map((t) =>
                t.key === key ? { ...t, [theme]: value.toUpperCase() } : t,
              ),
            },
          })),

        removeCustomSemanticToken: (key) =>
          set((state) => ({
            colors: {
              ...state.colors,
              customSemantic: (state.colors.customSemantic ?? []).filter((t) => t.key !== key),
              semanticOrder: (
                state.colors.semanticOrder ?? [...BUILT_IN_SEMANTIC_TOKEN_KEYS]
              ).filter((k) => k !== key),
            },
          })),

        reorderSemanticTokens: (nextOrder) =>
          set((state) => ({
            colors: {
              ...state.colors,
              semanticOrder: nextOrder,
            },
          })),

        resetSemanticOrder: () =>
          set((state) => ({
            colors: {
              ...state.colors,
              semanticOrder: [
                ...BUILT_IN_SEMANTIC_TOKEN_KEYS,
                ...(state.colors.customSemantic ?? []).map((t) => t.key),
              ],
            },
          })),

        resetColors: () =>
          set({
            colors: DEFAULT_DESIGN_SYSTEM_DATA.colors,
          }),

        updateTypographyConfig: (patch) =>
          set((state) => ({
            typography: {
              ...state.typography,
              ...patch,
            },
          })),

        updateTypeRole: (role, patch) =>
          set((state) => {
            const existing = state.typography.roles[role] ?? DEFAULT_DESIGN_SYSTEM_DATA.typography.roles.body!;
            return {
              typography: {
                ...state.typography,
                roles: {
                  ...state.typography.roles,
                  [role]: {
                    ...existing,
                    ...patch,
                  },
                },
              },
            };
          }),

        addTypeRole: (key, config) =>
          set((state) => {
            const slug = normalizeTokenSlug(key);
            if (!slug || state.typography.roles[slug]) return state;
            const baseRole = state.typography.roles.body ?? DEFAULT_DESIGN_SYSTEM_DATA.typography.roles.body!;
            return {
              typography: {
                ...state.typography,
                roles: {
                  ...state.typography.roles,
                  [slug]: {
                    fontFamily: config?.fontFamily ?? baseRole.fontFamily,
                    weight: config?.weight ?? 500,
                    lineHeight: config?.lineHeight ?? 1.4,
                    letterSpacing: config?.letterSpacing ?? 0,
                    textTransform: config?.textTransform ?? 'none',
                    scaleStep: config?.scaleStep ?? 'base',
                  },
                },
              },
            };
          }),

        removeTypeRole: (key) =>
          set((state) => {
            if (!state.typography.roles[key]) return state;
            const nextRoles = { ...state.typography.roles };
            delete nextRoles[key];
            return {
              typography: {
                ...state.typography,
                roles: nextRoles,
              },
            };
          }),

        addTypographyScaleStep: (key, exponent) =>
          set((state) => {
            const slug = normalizeTokenSlug(key);
            if (!slug || !Number.isFinite(exponent)) return state;
            const builtInKeys = new Set(['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl']);
            if (builtInKeys.has(slug)) return state;
            const existing = state.typography.customSteps ?? [];
            const filtered = existing.filter((s) => s.key !== slug);
            return {
              typography: {
                ...state.typography,
                customSteps: [...filtered, { key: slug, exponent }],
              },
            };
          }),

        removeTypographyScaleStep: (key) =>
          set((state) => {
            const existing = state.typography.customSteps ?? [];
            const nextCustom = existing.filter((s) => s.key !== key);
            const nextRoles = { ...state.typography.roles };
            for (const [roleKey, roleVal] of Object.entries(nextRoles)) {
              if (roleVal.scaleStep === key) {
                nextRoles[roleKey] = { ...roleVal, scaleStep: 'base' };
              }
            }
            return {
              typography: {
                ...state.typography,
                customSteps: nextCustom,
                roles: nextRoles,
              },
            };
          }),

        resetTypography: () =>
          set({
            typography: DEFAULT_DESIGN_SYSTEM_DATA.typography,
          }),

        updateSpacingConfig: (patch) =>
          set((state) => ({
            spacing: {
              ...state.spacing,
              ...patch,
            },
          })),

        updateSpacingStep: (step, multiplier) =>
          set((state) => ({
            spacing: {
              ...state.spacing,
              steps: {
                ...state.spacing.steps,
                [step]: multiplier,
              },
            },
          })),

        addSpacingStep: (key, multiplier) =>
          set((state) => {
            const slug = normalizeTokenSlug(key);
            if (!slug || !Number.isFinite(multiplier) || multiplier <= 0) return state;
            return {
              spacing: {
                ...state.spacing,
                steps: {
                  ...state.spacing.steps,
                  [slug]: multiplier,
                },
              },
            };
          }),

        removeSpacingStep: (key) =>
          set((state) => {
            const nextSteps = { ...state.spacing.steps };
            delete nextSteps[key];
            return {
              spacing: {
                ...state.spacing,
                steps: nextSteps,
              },
            };
          }),

        resetSpacing: () =>
          set({
            spacing: DEFAULT_DESIGN_SYSTEM_DATA.spacing,
          }),

        setRadiusPreset: (preset) =>
          set((state) => {
            if (preset === 'custom') {
              return { radius: { ...state.radius, preset: 'custom' } };
            }
            const config = RADIUS_PRESET_CONFIGS[preset];
            return {
              radius: {
                preset,
                baseRadius: config.baseRadius,
                componentMap: { ...config.componentMap },
              },
            };
          }),

        updateRadiusConfig: (patch) =>
          set((state) => ({
            radius: {
              ...state.radius,
              ...patch,
            },
          })),

        updateRadiusComponent: (component, token) =>
          set((state) => ({
            radius: {
              ...state.radius,
              preset: 'custom',
              componentMap: {
                ...state.radius.componentMap,
                [component]: token,
              },
            },
          })),

        resetRadius: () =>
          set({
            radius: DEFAULT_DESIGN_SYSTEM_DATA.radius,
          }),

        loadDesignSystem: (data) => {
          const normalized = normalizeLoadedDesignData(data);
          set({
            meta: normalized.meta,
            colors: normalized.colors,
            typography: normalized.typography,
            spacing: normalized.spacing,
            radius: normalized.radius,
          });
        },

        resetAll: () =>
          set({
            ...DEFAULT_DESIGN_SYSTEM_DATA,
          }),

        toggleEloraTheme: () =>
          set((state) => ({
            ui: {
              ...state.ui,
              eloraTheme: state.ui.eloraTheme === 'dark' ? 'light' : 'dark',
            },
          })),

        setEloraTheme: (eloraTheme) =>
          set((state) => ({
            ui: { ...state.ui, eloraTheme },
          })),

        togglePreviewTheme: () =>
          set((state) => ({
            ui: {
              ...state.ui,
              previewTheme: state.ui.previewTheme === 'light' ? 'dark' : 'light',
            },
          })),

        setPreviewTheme: (previewTheme) =>
          set((state) => ({
            ui: { ...state.ui, previewTheme },
          })),

        setActiveInspectorTab: (activeInspectorTab) =>
          set((state) => ({
            ui: { ...state.ui, activeInspectorTab },
          })),

        setActivePreviewTemplate: (activePreviewTemplate) =>
          set((state) => ({
            ui: { ...state.ui, activePreviewTemplate },
          })),

        setPreviewWidth: (previewWidth) =>
          set((state) => ({
            ui: { ...state.ui, previewWidth },
          })),
      }),
      {
        name: 'elora-design-system-v1',
        version: 2,
        migrate: (persistedState) => {
          const typed = persistedState as Partial<DesignSystemState> | undefined;
          if (!typed || !typed.typography) return persistedState;
          const normalized = normalizeLoadedDesignData(typed as DesignSystemData);
          return {
            ...typed,
            typography: normalized.typography,
          };
        },
        partialize: (state): DesignSystemState => ({
          ...extractDesignData(state),
          ui: state.ui,
        }),
      },
    ),
    {
      limit: 60,
      partialize: (state): DesignSystemData => extractDesignData(state),
      equality: (pastState, currentState) =>
        pastState.meta === currentState.meta &&
        pastState.colors === currentState.colors &&
        pastState.typography === currentState.typography &&
        pastState.spacing === currentState.spacing &&
        pastState.radius === currentState.radius,
    },
  ),
);

export const useTemporalDesignStore = <T>(
  selector: (state: ReturnType<typeof useDesignSystemStore.temporal.getState>) => T,
): T => useStore(useDesignSystemStore.temporal, selector);
