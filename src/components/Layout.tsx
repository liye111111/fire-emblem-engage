import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Backpack,
  Flame,
  Gift,
  Home,
  Moon,
  Search,
  Shield,
  Sparkles,
  Sun,
  Swords,
  Users,
  Zap,
} from 'lucide-react';
import { SearchModal } from './SearchModal';
import { useAppState } from '../context/AppStateContext';
import { LOCALE_LABELS, LOCALES, useI18n, type MessageKey } from '../i18n';

const NAV_ITEMS: { to: string; labelKey: MessageKey; icon: typeof Home; end?: boolean }[] = [
  { to: '/', labelKey: 'nav.home', icon: Home, end: true },
  { to: '/maddening', labelKey: 'nav.maddening', icon: Flame },
  { to: '/character', labelKey: 'nav.character', icon: Users },
  { to: '/emblem', labelKey: 'nav.emblem', icon: Sparkles },
  { to: '/skill', labelKey: 'nav.skill', icon: Zap },
  { to: '/gift', labelKey: 'nav.gift', icon: Gift },
  { to: '/class', labelKey: 'nav.class', icon: Shield },
  { to: '/item', labelKey: 'nav.item', icon: Swords },
  { to: '/tools', labelKey: 'nav.tools', icon: Backpack },
];

export function Layout() {
  const { state, toggleDlc } = useAppState();
  const { locale, t, lp, switchLocale } = useI18n();
  const [searchOpen, setSearchOpen] = useState(false);
  const [dark, setDark] = useState(() => {
    const saved = window.localStorage.getItem('fe_engage_theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      window.localStorage.setItem('fe_engage_theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('fe_engage_theme', 'light');
    }
  }, [dark]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5">
          <Link
            to={lp('/')}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-semibold tracking-tight"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-rose-600 text-xs font-bold text-white shadow-sm">
              {t('brand.icon')}
            </span>
            <div className="leading-tight">
              <div className="text-sm font-bold whitespace-nowrap">{t('brand.title')}</div>
              <div className="hidden text-[11px] font-normal whitespace-nowrap text-slate-500 sm:block dark:text-slate-400">
                {t('brand.subtitle')}
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex">
            {NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={lp(to)}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                    isActive
                      ? 'bg-blue-600/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t(labelKey)}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={toggleDlc}
              className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                state.includeDlc
                  ? 'border-violet-500/40 bg-violet-500/12 text-violet-700 dark:text-violet-300'
                  : 'border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400'
              }`}
              title="切换是否显示邪龙之章与手镯 DLC 内容"
            >
              {state.includeDlc ? t('common.dlcOn') : t('common.dlcOff')}
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100/70 px-2.5 py-1 text-xs text-slate-500 transition hover:border-blue-500/40 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('common.searchShortcut')}</span>
              <kbd className="hidden rounded bg-slate-200/80 px-1 py-0.5 text-[10px] font-mono text-slate-500 sm:inline dark:bg-slate-800">
                ⌘K
              </kbd>
            </button>

            <div className="flex overflow-hidden rounded-lg border border-slate-200 text-[11px] dark:border-slate-800">
              {LOCALES.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => switchLocale(loc)}
                  className={`px-2 py-1 font-medium transition ${
                    locale === loc
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  {LOCALE_LABELS[loc].short}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle theme"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* 移动端横向快捷导航 */}
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-t border-slate-200/60 px-3 py-1.5 lg:hidden dark:border-slate-800/60">
          {NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={lp(to)}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-600/15 text-blue-700 dark:text-blue-300'
                    : 'text-slate-600 dark:text-slate-400'
                }`
              }
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t(labelKey)}</span>
            </NavLink>
          ))}
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/80 py-5 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        Fire Emblem Engage (FE17) Static Reference Hub · Data synced from Xzonn/FireEmblemEngageData
      </footer>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
