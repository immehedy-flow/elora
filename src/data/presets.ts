import { DEFAULT_DESIGN_SYSTEM_DATA } from '@/store/useDesignSystemStore';
import type { DesignSystemData } from '@/types/design-system';

export interface BrandPreset {
  id: string;
  name: string;
  tagline: string;
  data: DesignSystemData;
}

const cloneBase = (): DesignSystemData =>
  structuredClone(DEFAULT_DESIGN_SYSTEM_DATA);

function setHeadingFont(
  data: DesignSystemData,
  family: string,
  overrides: {
    weight?: number;
    lineHeight?: number;
    headingLineHeights?: Partial<Record<'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6', number>>;
    letterSpacing?: number;
  } = {},
) {
  for (const key of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const) {
    const role = data.typography.roles[key];
    if (!role) continue;
    role.fontFamily = family;
    if (key === 'h1' && overrides.weight !== undefined) role.weight = overrides.weight;
    if (overrides.headingLineHeights?.[key] !== undefined) {
      role.lineHeight = overrides.headingLineHeights[key]!;
    } else if (key === 'h1' && overrides.lineHeight !== undefined) {
      role.lineHeight = overrides.lineHeight;
    }
    if (key === 'h1' && overrides.letterSpacing !== undefined) {
      role.letterSpacing = overrides.letterSpacing;
    }
  }
}

function setBodyFont(data: DesignSystemData, family: string) {
  for (const key of ['subtitle', 'body', 'button'] as const) {
    const role = data.typography.roles[key];
    if (role) role.fontFamily = family;
  }
}

function setMonoAndEyebrowFont(data: DesignSystemData, family: string) {
  if (data.typography.roles.eyebrow) data.typography.roles.eyebrow.fontFamily = family;
  if (data.typography.roles.mono) data.typography.roles.mono.fontFamily = family;
}

export const BRAND_PRESETS: readonly BrandPreset[] = [
  {
    id: 'fintech-crisp',
    name: 'Fintech Crisp',
    tagline: 'Cobalt trust, cool slate neutrals, Bricolage Grotesque + Inter, 8px radius',
    data: cloneBase(),
  },
  {
    id: 'linear-mono',
    name: 'Linear Mono',
    tagline: 'Obsidian monochrome, crisp 4px technical corners, Geist + JetBrains Mono',
    data: (() => {
      const d = cloneBase();
      d.meta.name = 'Linear Mono';
      d.colors.seeds = {
        primary: '#5E6AD2',
        secondary: '#18181B',
        accent: '#7C86FF',
        neutralTint: 'pure',
        neutralTintStrength: 0,
      };
      setHeadingFont(d, 'Geist', { weight: 600, letterSpacing: -0.03 });
      setBodyFont(d, 'Geist');
      setMonoAndEyebrowFont(d, 'JetBrains Mono');
      d.radius = {
        preset: 'technical',
        baseRadius: 4,
        componentMap: {
          button: 'sm',
          input: 'sm',
          card: 'md',
          badge: 'sm',
          modal: 'lg',
        },
      };
      return d;
    })(),
  },
  {
    id: 'neo-brutal',
    name: 'Neo Brutal',
    tagline: 'Electric violet, stark pure neutrals, Funnel Display + Funnel Sans, 0px edge',
    data: (() => {
      const d = cloneBase();
      d.meta.name = 'Neo Brutal';
      d.colors.seeds = {
        primary: '#7C3AED',
        secondary: '#111111',
        accent: '#DB2777',
        neutralTint: 'pure',
        neutralTintStrength: 0,
      };
      setHeadingFont(d, 'Funnel Display', { weight: 700, lineHeight: 1.04, letterSpacing: -0.025 });
      setBodyFont(d, 'Funnel Sans');
      if (d.typography.roles.button) {
        d.typography.roles.button.fontFamily = 'Space Mono';
        d.typography.roles.button.textTransform = 'uppercase';
      }
      setMonoAndEyebrowFont(d, 'Space Mono');
      d.radius = {
        preset: 'sharp',
        baseRadius: 0,
        componentMap: {
          button: 'none',
          input: 'none',
          card: 'none',
          badge: 'none',
          modal: 'none',
        },
      };
      return d;
    })(),
  },
  {
    id: 'kinetic-poster',
    name: 'Kinetic Poster',
    tagline: 'Condensed athletics & industrial poster: Big Shoulders Display + Archivo + Geist Mono',
    data: (() => {
      const d = cloneBase();
      d.meta.name = 'Kinetic Poster';
      d.colors.seeds = {
        primary: '#EA580C',
        secondary: '#111113',
        accent: '#EAB308',
        neutralTint: 'pure',
        neutralTintStrength: 0,
      };
      d.typography.scaleRatioMax = 1.414;
      setHeadingFont(d, 'Big Shoulders Display', {
        weight: 800,
        lineHeight: 0.96,
        letterSpacing: -0.015,
      });
      if (d.typography.roles.h1) d.typography.roles.h1.textTransform = 'uppercase';
      if (d.typography.roles.h2) d.typography.roles.h2.textTransform = 'uppercase';
      setBodyFont(d, 'Archivo');
      setMonoAndEyebrowFont(d, 'Geist Mono');
      d.radius = {
        preset: 'sharp',
        baseRadius: 0,
        componentMap: {
          button: 'none',
          input: 'none',
          card: 'none',
          badge: 'none',
          modal: 'none',
        },
      };
      return d;
    })(),
  },
  {
    id: 'botanical-monograph',
    name: 'Botanical Monograph',
    tagline: 'Earthy sage & warm paper: Libre Caslon Condensed + Rethink Sans + IBM Plex Mono',
    data: (() => {
      const d = cloneBase();
      d.meta.name = 'Botanical Monograph';
      d.colors.seeds = {
        primary: '#3F6212',
        secondary: '#292524',
        accent: '#B45309',
        neutralTint: 'warm',
        neutralTintStrength: 0.015,
      };
      d.typography.baseSizeMin = 15.5;
      d.typography.baseSizeMax = 17.5;
      d.typography.scaleRatioMax = 1.333;
      setHeadingFont(d, 'Libre Caslon Condensed', {
        weight: 600,
        lineHeight: 1.05,
        letterSpacing: -0.015,
      });
      setBodyFont(d, 'Rethink Sans');
      setMonoAndEyebrowFont(d, 'IBM Plex Mono');
      d.radius = {
        preset: 'balanced',
        baseRadius: 8,
        componentMap: {
          button: 'md',
          input: 'md',
          card: 'lg',
          badge: 'full',
          modal: 'xl',
        },
      };
      return d;
    })(),
  },
  {
    id: 'civic-transit',
    name: 'Civic Transit',
    tagline: 'Wide geometric clarity: Zalando Sans SemiExpanded + Momo Trust Sans + JetBrains Mono',
    data: (() => {
      const d = cloneBase();
      d.meta.name = 'Civic Transit';
      d.colors.seeds = {
        primary: '#1E40AF',
        secondary: '#0F172A',
        accent: '#E11D48',
        neutralTint: 'cool',
        neutralTintStrength: 0.006,
      };
      setHeadingFont(d, 'Zalando Sans SemiExpanded', {
        weight: 700,
        lineHeight: 1.08,
        letterSpacing: -0.02,
      });
      setBodyFont(d, 'Momo Trust Sans');
      setMonoAndEyebrowFont(d, 'JetBrains Mono');
      d.radius = {
        preset: 'technical',
        baseRadius: 4,
        componentMap: {
          button: 'sm',
          input: 'sm',
          card: 'md',
          badge: 'sm',
          modal: 'lg',
        },
      };
      return d;
    })(),
  },
  {
    id: 'terra-clay',
    name: 'Terra Clay',
    tagline: 'Sun-baked terracotta, olive stone, Cormorant Garamond + Plus Jakarta Sans, soft 14px',
    data: (() => {
      const d = cloneBase();
      d.meta.name = 'Terra Clay';
      d.colors.seeds = {
        primary: '#9A3412',
        secondary: '#36332E',
        accent: '#65A30D',
        neutralTint: 'warm',
        neutralTintStrength: 0.018,
      };
      d.typography.scaleRatioMax = 1.414;
      setHeadingFont(d, 'Cormorant Garamond', {
        weight: 600,
        headingLineHeights: {
          h1: 0.95,
          h2: 1.0,
          h3: 1.06,
          h4: 1.12,
          h5: 1.18,
          h6: 1.22,
        },
        letterSpacing: -0.02,
      });
      setBodyFont(d, 'Plus Jakarta Sans');
      setMonoAndEyebrowFont(d, 'DM Mono');
      d.radius = {
        preset: 'soft',
        baseRadius: 14,
        componentMap: {
          button: 'full',
          input: 'md',
          card: 'xl',
          badge: 'full',
          modal: '2xl',
        },
      };
      return d;
    })(),
  },
  {
    id: 'quiet-paper',
    name: 'Quiet Paper',
    tagline: 'Minimalist studio: sumi ink & jade, Hanken Grotesk + Instrument Sans + Geist Mono',
    data: (() => {
      const d = cloneBase();
      d.meta.name = 'Quiet Paper';
      d.colors.seeds = {
        primary: '#18181B',
        secondary: '#52525B',
        accent: '#0F766E',
        neutralTint: 'warm',
        neutralTintStrength: 0.004,
      };
      setHeadingFont(d, 'Hanken Grotesk', {
        weight: 600,
        lineHeight: 1.1,
        letterSpacing: -0.03,
      });
      setBodyFont(d, 'Instrument Sans');
      setMonoAndEyebrowFont(d, 'Geist Mono');
      d.radius = {
        preset: 'custom',
        baseRadius: 6,
        componentMap: {
          button: 'md',
          input: 'md',
          card: 'lg',
          badge: 'full',
          modal: 'xl',
        },
      };
      return d;
    })(),
  },
  {
    id: 'nocturne-synth',
    name: 'Nocturne Synth',
    tagline: 'Audio hardware precision: phosphor teal, Syne + Onest + Martian Mono, 4px rack',
    data: (() => {
      const d = cloneBase();
      d.meta.name = 'Nocturne Synth';
      d.colors.seeds = {
        primary: '#0D9488',
        secondary: '#090D16',
        accent: '#F59E0B',
        neutralTint: 'cool',
        neutralTintStrength: 0.012,
      };
      setHeadingFont(d, 'Syne', {
        weight: 700,
        lineHeight: 1.04,
        letterSpacing: -0.025,
      });
      setBodyFont(d, 'Onest');
      setMonoAndEyebrowFont(d, 'Martian Mono');
      d.radius = {
        preset: 'technical',
        baseRadius: 4,
        componentMap: {
          button: 'sm',
          input: 'sm',
          card: 'md',
          badge: 'sm',
          modal: 'lg',
        },
      };
      return d;
    })(),
  },
  {
    id: 'swiss-editorial',
    name: 'Swiss Editorial',
    tagline: 'Vermilion ink, warm paper neutrals, Newsreader serif + Inter, sharp 0px corners',
    data: (() => {
      const d = cloneBase();
      d.meta.name = 'Swiss Editorial';
      d.colors.seeds = {
        primary: '#DC2626',
        secondary: '#1C1917',
        accent: '#B91C1C',
        neutralTint: 'warm',
        neutralTintStrength: 0.01,
      };
      d.typography.baseSizeMin = 16;
      d.typography.baseSizeMax = 18;
      d.typography.scaleRatioMax = 1.414;
      setHeadingFont(d, 'Newsreader', {
        weight: 500,
        headingLineHeights: {
          h1: 0.96,
          h2: 1.02,
          h3: 1.08,
          h4: 1.14,
          h5: 1.2,
          h6: 1.24,
        },
        letterSpacing: -0.025,
      });
      if (d.typography.roles.subtitle) {
        d.typography.roles.subtitle.fontFamily = 'Newsreader';
        d.typography.roles.subtitle.lineHeight = 1.4;
      }
      setBodyFont(d, 'Inter');
      setMonoAndEyebrowFont(d, 'IBM Plex Mono');
      d.radius = {
        preset: 'sharp',
        baseRadius: 0,
        componentMap: {
          button: 'none',
          input: 'none',
          card: 'none',
          badge: 'none',
          modal: 'none',
        },
      };
      return d;
    })(),
  },
  {
    id: 'warm-studio',
    name: 'Warm Studio',
    tagline: 'Ochre warmth, Fraunces display + Plus Jakarta Sans, soft 14px radius',
    data: (() => {
      const d = cloneBase();
      d.meta.name = 'Warm Studio';
      d.colors.seeds = {
        primary: '#C2410C',
        secondary: '#292524',
        accent: '#D97706',
        neutralTint: 'warm',
        neutralTintStrength: 0.014,
      };
      setHeadingFont(d, 'Fraunces', { weight: 600 });
      if (d.typography.roles.h3) d.typography.roles.h3.fontFamily = 'Plus Jakarta Sans';
      if (d.typography.roles.h4) d.typography.roles.h4.fontFamily = 'Plus Jakarta Sans';
      setBodyFont(d, 'Plus Jakarta Sans');
      setMonoAndEyebrowFont(d, 'JetBrains Mono');
      d.radius = {
        preset: 'soft',
        baseRadius: 14,
        componentMap: {
          button: 'lg',
          input: 'md',
          card: 'xl',
          badge: 'full',
          modal: '2xl',
        },
      };
      return d;
    })(),
  },
];
