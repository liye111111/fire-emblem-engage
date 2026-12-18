import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  detectLocaleFromPath,
  LOCALE_LABELS,
  localizePath,
  switchLocalePath,
  type Locale,
} from './locale';
import { translate, type MessageKey } from './messages';
import {
  getBondRingName,
  getCharName,
  getClassName,
  getEmblemName,
  getFactionLabel,
  getGiftName,
  getItemName,
  getSkillName,
  getStatLabel,
  getStyleLabel,
  getTierLabel,
  getWeaponLabel,
} from './glossary';

type NamedEntity = { id: string; name: string; nameJa?: string; nameEn?: string };

interface I18nContextValue {
  locale: Locale;
  t: (key: MessageKey, params?: Record<string, string | number>) => string;
  lp: (path: string) => string;
  switchLocale: (target: Locale) => void;
  charName: (e: NamedEntity | undefined, fb?: string) => string;
  className_: (e: NamedEntity | undefined, fb?: string) => string;
  emblemName: (e: NamedEntity | undefined, fb?: string) => string;
  giftName: (e: NamedEntity | undefined, fb?: string) => string;
  itemName: (e: NamedEntity | undefined, fb?: string) => string;
  skillName: (e: NamedEntity | undefined, fb?: string) => string;
  ringName: (e: NamedEntity | undefined, fb?: string) => string;
  factionLabel: (f: string) => string;
  styleLabel: (s: string) => string;
  weaponLabel: (w: string) => string;
  statLabel: (k: string) => string;
  tierLabel: (t: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const locale = detectLocaleFromPath(location.pathname);

  useEffect(() => {
    document.documentElement.lang = LOCALE_LABELS[locale].htmlLang;
  }, [locale]);

  const switchLocale = useCallback(
    (target: Locale) => {
      if (target === locale) return;
      navigate(switchLocalePath(location.pathname, location.search, target));
    },
    [locale, location.pathname, location.search, navigate],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      t: (key, params) => translate(locale, key, params),
      lp: (path) => localizePath(path, locale),
      switchLocale,
      charName: (e, fb) => getCharName(e, locale, fb),
      className_: (e, fb) => getClassName(e, locale, fb),
      emblemName: (e, fb) => getEmblemName(e, locale, fb),
      giftName: (e, fb) => getGiftName(e, locale, fb),
      itemName: (e, fb) => getItemName(e, locale, fb),
      skillName: (e, fb) => getSkillName(e, locale, fb),
      ringName: (e, fb) => getBondRingName(e, locale, fb),
      factionLabel: (f) => getFactionLabel(f, locale),
      styleLabel: (s) => getStyleLabel(s, locale),
      weaponLabel: (w) => getWeaponLabel(w, locale),
      statLabel: (k) => getStatLabel(k, locale),
      tierLabel: (t) => getTierLabel(t, locale),
    }),
    [locale, switchLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}

export { LOCALES, LOCALE_LABELS } from './locale';
export type { Locale, MessageKey };
