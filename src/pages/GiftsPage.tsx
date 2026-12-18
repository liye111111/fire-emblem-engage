import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Minus, Plus, Search, ThumbsDown, ThumbsUp } from 'lucide-react';
import { characterById, gifts } from '../data';
import { useI18n } from '../i18n';
import { useAppState } from '../context/AppStateContext';
import { matchesQuery } from '../lib/search';

export function GiftsPage() {
  const { t, lp, charName, giftName } = useI18n();
  const { state, adjustBagCount } = useAppState();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [fleaOnly, setFleaOnly] = useState(false);
  const [inBagOnly, setInBagOnly] = useState(false);

  const filtered = useMemo(() => {
    return gifts.filter((g) => {
      if (fleaOnly && !g.inFleaMarket) return false;
      if (inBagOnly && !(state.bagCounts[g.id] > 0)) return false;

      const likedNames = g.likedByIds.map((pid) => characterById.get(pid)?.name).filter(Boolean);
      const dislikedNames = g.dislikedByIds
        .map((pid) => characterById.get(pid)?.name)
        .filter(Boolean);
      return matchesQuery(query, [
        g.name,
        g.nameJa,
        g.nameEn,
        g.description,
        ...likedNames,
        ...dislikedNames,
      ]);
    });
  }, [query, fleaOnly, inBagOnly, state.bagCounts]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{t('gift.title')}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('gift.subtitle')}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜礼物名（如 茶叶 / 肌肉）或搜角色名（如 花月 / 艾比）…"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium">
          <input
            type="checkbox"
            checked={fleaOnly}
            onChange={(e) => setFleaOnly(e.target.checked)}
            className="rounded border-slate-300 text-blue-600"
          />
          <span>{t('gift.fleaOnly')}</span>
        </label>

        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium">
          <input
            type="checkbox"
            checked={inBagOnly}
            onChange={(e) => setInBagOnly(e.target.checked)}
            className="rounded border-slate-300 text-blue-600"
          />
          <span>{t('gift.inBagOnly')}</span>
        </label>

        <span className="text-xs text-slate-500">
          {t('common.totalCount', { n: filtered.length })}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((g) => {
          const bagCount = state.bagCounts[g.id] || 0;
          const likedChars = g.likedByIds
            .map((pid) => characterById.get(pid))
            .filter((c): c is NonNullable<typeof c> => c !== undefined && (state.includeDlc || !c.isDlc));
          const dislikedChars = g.dislikedByIds
            .map((pid) => characterById.get(pid))
            .filter((c): c is NonNullable<typeof c> => c !== undefined && (state.includeDlc || !c.isDlc));

          return (
            <div
              key={g.id}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold">{giftName(g)}</h2>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {g.price > 0 ? `${g.price}G` : t('common.notForSale')}
                    </span>
                    {g.inFleaMarket && (
                      <span className="rounded bg-blue-500/12 px-1.5 py-0.5 text-[11px] font-medium text-blue-600 dark:text-blue-300">
                        跳蚤市场
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {g.description.replace(/\n/g, ' ')}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-1.5 py-1 dark:border-slate-700 dark:bg-slate-950">
                  <button
                    type="button"
                    onClick={() => adjustBagCount(g.id, -1)}
                    className="rounded p-0.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[20px] text-center font-mono text-xs font-bold">
                    {bagCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustBagCount(g.id, 1)}
                    className="rounded p-0.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                <div>
                  <div className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <ThumbsUp className="h-3 w-3" />
                    <span>
                      {t('gift.likedBy')} ({likedChars.length})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {likedChars.map((ch) => (
                      <Link
                        key={ch.id}
                        to={lp(`/character/${ch.slug}`)}
                        className={`rounded-md px-2 py-0.5 text-xs transition ${
                          state.rosterCharacterIds.includes(ch.id)
                            ? 'bg-emerald-500/20 font-bold text-emerald-800 ring-1 ring-emerald-500/40 dark:text-emerald-200'
                            : 'bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300'
                        }`}
                      >
                        {charName(ch)}
                      </Link>
                    ))}
                  </div>
                </div>

                {dislikedChars.length > 0 && (
                  <div>
                    <div className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-rose-500">
                      <ThumbsDown className="h-3 w-3" />
                      <span>
                        {t('gift.dislikedBy')} ({dislikedChars.length})
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {dislikedChars.map((ch) => (
                        <Link
                          key={ch.id}
                          to={lp(`/character/${ch.slug}`)}
                          className="rounded-md bg-rose-500/10 px-2 py-0.5 text-xs text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                        >
                          {charName(ch)}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
