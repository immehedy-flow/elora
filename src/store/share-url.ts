import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from 'lz-string';
import { normalizeLoadedDesignData } from '@/store/useDesignSystemStore';
import type { DesignSystemData } from '@/types/design-system';

const HASH_PREFIX = '#s=';

export function encodeDesignSystemHash(data: DesignSystemData): string {
  const payload = JSON.stringify(data);
  return `${HASH_PREFIX}${compressToEncodedURIComponent(payload)}`;
}

export function decodeDesignSystemHash(hash: string): DesignSystemData | null {
  if (!hash || !hash.startsWith(HASH_PREFIX)) return null;
  const compressed = hash.slice(HASH_PREFIX.length);
  if (!compressed) return null;

  try {
    const json = decompressFromEncodedURIComponent(compressed);
    if (!json) return null;
    const parsed = JSON.parse(json) as Partial<DesignSystemData>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.meta ||
      !parsed.colors ||
      !parsed.typography ||
      !parsed.spacing ||
      !parsed.radius
    ) {
      return null;
    }
    return normalizeLoadedDesignData(parsed as DesignSystemData);
  } catch {
    return null;
  }
}

export function buildShareUrl(data: DesignSystemData): string {
  const hash = encodeDesignSystemHash(data);
  if (typeof window === 'undefined') return hash;
  return `${window.location.origin}${window.location.pathname}${hash}`;
}
