import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, Hammer, Search } from 'lucide-react';
import { items } from '../data';
import { useI18n } from '../i18n';
import { matchesQuery } from '../lib/search';

const SUB_CATS = ['全部', '剑', '枪', '斧', '弓', '短剑', '魔法', '杖', '体术', '消耗品', '转职证'];

export function ItemsPage() {
  const { t, itemName } = useI18n();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [subCat, setSubCat] = useState('全部');
  const [forgeOnly, setForgeOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (it.category === '礼物') return false;
      if (forgeOnly && !it.forging) return false;
      if (subCat !== '全部') {
        if (subCat === '消耗品' || subCat === '转职证') {
          if (it.category !== subCat) return false;
        } else if (it.subCategory !== subCat) {
          return false;
        }
      }
      return matchesQuery(query, [
        it.name,
        it.nameJa,
        it.nameEn,
        it.category,
        it.subCategory,
        it.effect,
      ]);
    });
  }, [query, subCat, forgeOnly]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{t('item.title')}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('item.subtitle')}</p>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜武器或道具（如 必杀剑 / 雷电 / 炎之枪 / 大师证）…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium">
            <input
              type="checkbox"
              checked={forgeOnly}
              onChange={(e) => setForgeOnly(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            <span>{t('item.forgeOnly')}</span>
          </label>

          <span className="text-xs text-slate-500">
            {t('common.totalCount', { n: filtered.length })}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SUB_CATS.map((sc) => (
            <button
              key={sc}
              type="button"
              onClick={() => setSubCat(sc)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                subCat === sc
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {sc === '全部' ? t('common.all') : sc}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        {filtered.slice(0, 150).map((it) => {
          const hasExtra = Boolean(it.forging?.length || it.evolutions?.length);
          const isOpen = expandedId === it.id;
          return (
            <div
              key={it.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold">{itemName(it)}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {it.subCategory || it.category}
                    </span>
                    {it.rank && (
                      <span className="rounded bg-blue-500/12 px-1.5 py-0.5 font-mono text-[11px] font-bold text-blue-700 dark:text-blue-300">
                        {it.rank}
                      </span>
                    )}
                    {it.price > 0 && (
                      <span className="font-mono text-xs text-amber-600 dark:text-amber-400">
                        {it.price}G
                      </span>
                    )}
                    {it.shops?.map((s) => (
                      <span
                        key={s}
                        className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {it.effect.replace(/\n/g, ' ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  {typeof it.mt === 'number' && (
                    <span className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                      威 {it.mt}
                    </span>
                  )}
                  {typeof it.hit === 'number' && it.hit > 0 && (
                    <span className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                      命 {it.hit}
                    </span>
                  )}
                  {typeof it.crit === 'number' && it.crit > 0 && (
                    <span className="rounded-lg bg-rose-500/12 px-2 py-1 text-rose-600 dark:text-rose-300">
                      必 {it.crit}
                    </span>
                  )}
                  {typeof it.wt === 'number' && it.wt > 0 && (
                    <span className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                      重 {it.wt}
                    </span>
                  )}
                  {it.range && (
                    <span className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                      射 {it.range}
                    </span>
                  )}
                  {hasExtra && (
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : it.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600/12 px-2.5 py-1 font-sans text-xs font-semibold text-blue-700 hover:bg-blue-600/20 dark:text-blue-300"
                    >
                      <Hammer className="h-3.5 w-3.5" />
                      <span>锻造/进化</span>
                      {isOpen ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {isOpen && hasExtra && (
                <div className="space-y-4 border-t border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                  {it.forging && it.forging.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                        {t('item.forgeTitle')}
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[480px] text-center font-mono text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-400 dark:border-slate-800">
                              <th className="py-1.5">强化</th>
                              <th className="py-1.5">威力</th>
                              <th className="py-1.5">重量</th>
                              <th className="py-1.5">命中</th>
                              <th className="py-1.5">必杀</th>
                              <th className="py-1.5">铁/钢/银晶石</th>
                              <th className="py-1.5">金币</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                            {it.forging.map((f) => (
                              <tr key={f.level}>
                                <td className="py-1.5 font-bold text-blue-600 dark:text-blue-400">
                                  +{f.level}
                                </td>
                                <td className="py-1.5">
                                  {(it.mt || 0) + f.mt}{' '}
                                  <span className="text-emerald-600 dark:text-emerald-400">
                                    (+{f.mt})
                                  </span>
                                </td>
                                <td className="py-1.5">{(it.wt || 0) + f.wt}</td>
                                <td className="py-1.5">{(it.hit || 0) + f.hit}</td>
                                <td className="py-1.5">{(it.crit || 0) + f.crit}</td>
                                <td className="py-1.5 text-slate-500">
                                  {f.iron} / {f.steel} / {f.silver}
                                </td>
                                <td className="py-1.5 text-amber-600 dark:text-amber-400">
                                  {f.gold}G
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {it.evolutions && it.evolutions.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                        {t('item.evolveTitle')}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {it.evolutions.map((ev) => (
                          <div
                            key={ev.targetItemId}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                          >
                            <div className="font-bold text-rose-600 dark:text-rose-400">
                              → {ev.targetItemName}
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                              需 +{ev.requiredForgeLevel} · 铁{ev.iron}/钢{ev.steel}/银{ev.silver} ·{' '}
                              {ev.gold}G
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
