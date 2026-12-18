import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { searchAll, type SearchResultType } from '../lib/search';
import { useI18n } from '../i18n';
import { useAppState } from '../context/AppStateContext';

const TYPE_BADGE: Record<SearchResultType, string> = {
  character: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
  emblem: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
  ring: 'bg-purple-500/15 text-purple-600 dark:text-purple-300',
  skill: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  gift: 'bg-pink-500/15 text-pink-600 dark:text-pink-300',
  class: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  item: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
};

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { locale, t } = useI18n();
  const { state } = useAppState();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo(
    () => searchAll(query, { limit: 24, locale, includeDlc: state.includeDlc }),
    [query, locale, state.includeDlc],
  );

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  const goTo = (to: string) => {
    onClose();
    navigate(to);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/65 p-4 pt-[10vh] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(results.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && results[activeIdx]) {
                goTo(results[activeIdx].to);
              }
            }}
            placeholder={t('common.searchPlaceholder')}
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {!query.trim() ? (
            <p className="px-3 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              {t('search.hint')}
            </p>
          ) : results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t('search.noMatch')}
            </p>
          ) : (
            <ul className="space-y-1">
              {results.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => goTo(item.to)}
                    onMouseEnter={() => setActiveIdx(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition ${
                      idx === activeIdx
                        ? 'bg-blue-500/12 text-slate-900 dark:text-white'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold">{item.title}</span>
                        {item.isDlc && (
                          <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-violet-600 dark:text-violet-300">
                            DLC
                          </span>
                        )}
                      </div>
                      {item.subtitle && (
                        <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${TYPE_BADGE[item.type]}`}
                    >
                      {item.typeLabel}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
