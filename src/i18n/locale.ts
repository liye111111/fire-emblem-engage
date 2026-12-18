export type Locale = 'zh' | 'ja' | 'en';

export const LOCALES: readonly Locale[] = ['zh', 'ja', 'en'] as const;

export const LOCALE_LABELS: Record<
  Locale,
  { short: string; native: string; htmlLang: string; ogLocale: string }
> = {
  zh: { short: '中', native: '中文', htmlLang: 'zh-Hans', ogLocale: 'zh_CN' },
  ja: { short: '日', native: '日本語', htmlLang: 'ja', ogLocale: 'ja_JP' },
  en: { short: 'EN', native: 'English', htmlLang: 'en', ogLocale: 'en_US' },
};

export function detectLocaleFromPath(pathname: string): Locale {
  if (pathname === '/ja' || pathname.startsWith('/ja/')) return 'ja';
  if (pathname === '/en' || pathname.startsWith('/en/')) return 'en';
  return 'zh';
}

export function stripLocalePrefix(pathname: string): string {
  if (pathname === '/ja' || pathname === '/en') return '/';
  if (pathname.startsWith('/ja/')) return pathname.slice(3) || '/';
  if (pathname.startsWith('/en/')) return pathname.slice(3) || '/';
  return pathname || '/';
}

export function localizePath(rawPath: string, locale: Locale): string {
  if (!rawPath) return locale === 'zh' ? '/' : `/${locale}`;
  if (/^https?:\/\//i.test(rawPath)) return rawPath;

  const hashIdx = rawPath.indexOf('#');
  const hash = hashIdx >= 0 ? rawPath.slice(hashIdx) : '';
  const withoutHash = hashIdx >= 0 ? rawPath.slice(0, hashIdx) : rawPath;

  const qIdx = withoutHash.indexOf('?');
  const search = qIdx >= 0 ? withoutHash.slice(qIdx) : '';
  const pathname = qIdx >= 0 ? withoutHash.slice(0, qIdx) : withoutHash;

  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const clean = stripLocalePrefix(normalized);

  if (locale === 'zh') {
    return `${clean}${search}${hash}`;
  }
  const prefixed = clean === '/' ? `/${locale}` : `/${locale}${clean}`;
  return `${prefixed}${search}${hash}`;
}

export function switchLocalePath(
  currentPathname: string,
  currentSearch: string,
  targetLocale: Locale,
): string {
  const base = stripLocalePrefix(currentPathname);
  return localizePath(`${base}${currentSearch}`, targetLocale);
}
