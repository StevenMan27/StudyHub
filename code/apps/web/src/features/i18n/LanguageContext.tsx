import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { LanguageManifest, LanguageManifestItem } from '../../types';
import { resolveStaticUrl } from '../../utils/baseUrl';
import i18n, { LANG_STORAGE_KEY, loadLocaleBundle } from './i18n';

interface LanguageContextValue {
  languages: LanguageManifestItem[];
  currentCode: string;
  currentMeta: LanguageManifestItem;
  isSwitching: boolean;
  setLanguage: (code: string) => Promise<void>;
}

const DEFAULT_META: LanguageManifestItem = {
  code: 'id',
  englishName: 'Indonesian',
  nativeName: 'Bahasa Indonesia',
  dir: 'ltr',
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [languages, setLanguages] = useState<LanguageManifestItem[]>([DEFAULT_META]);
  const [currentCode, setCurrentCode] = useState<string>(() => {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) || 'id';
    } catch {
      return 'id';
    }
  });
  const [isSwitching, setIsSwitching] = useState(false);

  const currentMeta = useMemo(
    () => languages.find((item) => item.code === currentCode) || DEFAULT_META,
    [languages, currentCode],
  );

  useEffect(() => {
    let active = true;
    fetch(resolveStaticUrl('locales/manifest.json'))
      .then((res) => (res.ok ? res.json() : null))
      .then((manifest: LanguageManifest | null) => {
        if (active && manifest?.languages?.length) {
          setLanguages(manifest.languages);
        }
      })
      .catch(() => {
        // Fallback stays Indonesian
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = currentMeta.code;
    document.documentElement.dir = currentMeta.dir;
  }, [currentMeta]);

  useEffect(() => {
    let cancelled = false;
    async function syncSaved() {
      if (currentCode === 'id') return;
      try {
        await loadLocaleBundle(currentCode);
        if (!cancelled) {
          await i18n.changeLanguage(currentCode);
        }
      } catch {
        // Keep fallback language
      }
    }
    syncSaved();
    return () => {
      cancelled = true;
    };
  }, [currentCode]);

  const setLanguage = useCallback(async (code: string) => {
    setIsSwitching(true);
    try {
      await loadLocaleBundle(code);
      await i18n.changeLanguage(code);
      setCurrentCode(code);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, code);
      } catch {
        // ignore storage error
      }
    } finally {
      setIsSwitching(false);
    }
  }, []);

  const value = useMemo(
    () => ({ languages, currentCode, currentMeta, isSwitching, setLanguage }),
    [languages, currentCode, currentMeta, isSwitching, setLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
