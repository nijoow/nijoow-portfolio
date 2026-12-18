'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type MaterialStyle = 'elastic' | 'refraction' | 'ink';
export type BackgroundStyle = 'original' | 'darker' | 'sparser';
export interface Appearance {
  material: MaterialStyle;
  background: BackgroundStyle;
  motion: boolean;
}
const DEFAULT: Appearance = {
  material: 'elastic',
  background: 'darker',
  motion: true,
};
const STORAGE_KEY = 'nijoow-appearance-v1';
const AppearanceContext = createContext<Appearance>(DEFAULT);
export const useAppearance = () => useContext(AppearanceContext);
export function parseAppearance(value: string | null): Appearance {
  try {
    const parsed: unknown = JSON.parse(value ?? '{}');
    if (!parsed || typeof parsed !== 'object') return DEFAULT;
    const p = parsed as Record<string, unknown>;
    return {
      material:
        p.material === 'refraction' || p.material === 'ink'
          ? p.material
          : 'elastic',
      background: 'darker',
      motion: p.motion !== false,
    };
  } catch {
    return DEFAULT;
  }
}

function useHeadingFont() {
  useEffect(() => {
    const root = document.documentElement;
    if (!document.fonts || root.dataset.headingFont) return;
    const connection = 'connection' in navigator ? navigator.connection : null;
    if (
      connection &&
      typeof connection === 'object' &&
      'saveData' in connection &&
      connection.saveData
    )
      return;
    const controller = new AbortController();
    const load = async () => {
      // Reserve high-priority requests for text, layout and the first visible image.
      await document.fonts.ready;
      const response = await fetch(
        new URL('../font/Binggrae-Bold.woff2', import.meta.url),
        {
          priority: 'low',
          signal: controller.signal,
        },
      );
      if (!response.ok) return;
      const font = new FontFace('Binggrae', await response.arrayBuffer(), {
        weight: '700',
      });
      await font.load();
      if (controller.signal.aborted) return;
      document.fonts.add(font);
      root.dataset.headingFont = 'ready';
    };
    const start = () => {
      void load().catch(() => {
        /* Keep the local body font on failure. */
      });
    };
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(start, { timeout: 1500 });
      return () => {
        cancelIdleCallback(id);
        controller.abort();
      };
    }
    start();
    return () => controller.abort();
  }, []);
}

export function AppearanceProvider({ children }: { children: ReactNode }) {
  useHeadingFont();
  const [appearance, setAppearance] = useState<Appearance>(DEFAULT);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        setAppearance(parseAppearance(localStorage.getItem(STORAGE_KEY)));
      } catch {
        /* Storage can be unavailable in private browsing. */
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.sceneMotion = appearance.motion
      ? 'on'
      : 'off';
    return () => {
      delete document.documentElement.dataset.sceneMotion;
    };
  }, [appearance.motion]);
  return <AppearanceContext value={appearance}>{children}</AppearanceContext>;
}
