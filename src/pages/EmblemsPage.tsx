import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Search, Sparkles } from 'lucide-react';
import { bondRings, engravingEmblems, primaryEmblems } from '../data';
import { useI18n } from '../i18n';
import { useAppState } from '../context/AppStateContext';
import { matchesQuery } from '../lib/search';
import { Avatar } from '../components/Avatar';
import type { EmblemEngraving } from '../types/schema';

type Tab = 'list' | 'engraving' | 'rings';

function DeltaCell({ val, inverse = false }: { val: number; inverse?: boolean }) {
  const good = inverse ? val < 0 : val > 0;
  const bad = inverse ? val > 0 : val < 0;
  return (
    <td
      className={`px-3 py-2.5 font-mono text-xs ${
        good
          ? 'font-bold text-emerald-600 dark:text-emerald-400'
          : bad
            ? 'text-rose-500'
            : 'text-slate-400'
      }`}
    >
      {val > 0 ? `+${val}` : val}
    </td>
  );
}

export function EmblemsPage() {
  const { t, lp, emblemName, ringName, statLabel } = useI18n();
  const { state, toggleBondRing } = useAppState();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as Tab) || 'list';
  const [tab, setTab] = useState<Tab>(
    ['list', 'engraving', 'rings'].includes(initialTab) ? initialTab : 'list',
  );
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [onlySkillRings, setOnlySkillRings] = useState(true);
  const [engraveSort, setEngraveSort] = useState<keyof Omit<EmblemEngraving, 'name'>>('mt');

  const switchTab = (next: Tab) => {
    setTab(next);
    setSearchParams(next === 'list' ? {} : { tab: next });
  };

  const visibleEmblems = useMemo(
    () =>
      primaryEmblems.filter(
        (e) =>
          (state.includeDlc || !e.isDlc) &&
          matchesQuery(query, [
            e.name,
            e.nameJa,
            e.nameEn,
            e.ringName,
            e.engraving?.name,
            e.engageAttack?.name,
          ]),
      ),
    [state.includeDlc, query],
  );

  const sortedEngravings = useMemo(() => {
    const list = engravingEmblems.filter((e) => state.includeDlc || !e.isDlc);
    return [...list].sort((a, b) => {
      const av = a.engraving?.[engraveSort] ?? 0;
      const bv = b.engraving?.[engraveSort] ?? 0;
      return engraveSort === 'wt' ? av - bv : bv - av;
    });
  }, [state.includeDlc, engraveSort]);

  const visibleRings = useMemo(
    () =>
      bondRings.filter((r) => {
        if (onlySkillRings && !r.skill) return false;
        return matchesQuery(query, [
          r.name,
          r.nameJa,
          r.nameEn,
          r.emblemName,
          r.skill?.name,
          r.skill?.text,
        ]);
      }),
    [onlySkillRings, query],
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{t('emblem.title')}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('emblem.subtitle')}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {(
            [
              ['list', t('emblem.tabList')],
              ['engraving', t('emblem.tabEngraving')],
              ['rings', t('emblem.tabBondRings')],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => switchTab(k)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === k
                  ? 'bg-gradient-to-r from-blue-600 to-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab !== 'engraving' && (
          <div className="relative min-w-[240px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜纹章士、刻印、戒指或特技（如 欧尔玟 / 神雷）…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
            />
          </div>
        )}
      </div>

      {tab === 'list' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleEmblems.map((em) => (
            <Link
              key={em.id}
              to={lp(`/emblem/${em.slug}`)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-rose-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div>
                <div className="flex items-start gap-3">
                  <Avatar src={em.icon} name={emblemName(em)} size="md" rounded="full" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-base font-bold group-hover:text-rose-600 dark:group-hover:text-rose-400">
                        {emblemName(em)}
                      </h2>
                      {em.isDlc && (
                        <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-violet-600 dark:text-violet-300">
                          DLC
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {em.ringName}
                    </p>
                  </div>
                </div>

                {em.engageAttack && (
                  <div className="mt-3 rounded-xl bg-rose-500/8 px-3 py-2 text-xs">
                    <span className="font-semibold text-rose-600 dark:text-rose-400">
                      {t('emblem.engageAttack')}【{em.engageAttack.name}】
                    </span>
                    <p className="mt-0.5 line-clamp-2 text-slate-600 dark:text-slate-300">
                      {em.engageAttack.text.replace(/\n/g, ' ')}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">
                  可继承特技 <strong>{em.inheritableSkills.length}</strong> 项
                </span>
                {em.engraving && (
                  <span className="rounded bg-blue-500/10 px-2 py-0.5 font-medium text-blue-700 dark:text-blue-300">
                    刻印：{em.engraving.name}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      {tab === 'engraving' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/70">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 text-xs dark:border-slate-800">
            <span className="text-slate-500">点击列头按数值排序（重量越低越优）</span>
            <span className="font-semibold">共 {sortedEngravings.length} 组刻印</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-center text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                  <th className="px-4 py-2.5 text-left">纹章士</th>
                  <th className="px-3 py-2.5 text-left">刻印名</th>
                  {(
                    [
                      ['mt', '威力'],
                      ['wt', '重量'],
                      ['hit', '命中'],
                      ['crit', '必杀'],
                      ['avo', '回避'],
                      ['ddg', '必避'],
                    ] as const
                  ).map(([key, label]) => (
                    <th key={key} className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => setEngraveSort(key)}
                        className={`font-semibold hover:text-blue-600 ${
                          engraveSort === key ? 'text-blue-600 underline dark:text-blue-400' : ''
                        }`}
                      >
                        {label}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {sortedEngravings.map((em) => {
                  const eg = em.engraving!;
                  return (
                    <tr
                      key={em.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-2.5 text-left">
                        <Link
                          to={lp(`/emblem/${em.slug}`)}
                          className="inline-flex items-center gap-2 font-semibold hover:text-blue-600"
                        >
                          <Avatar src={em.icon} name={emblemName(em)} size="xs" rounded="full" />
                          <span>{emblemName(em)}</span>
                          {em.isDlc && (
                            <span className="rounded bg-violet-500/15 px-1 text-[10px] text-violet-600 dark:text-violet-300">
                              DLC
                            </span>
                          )}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 text-left font-medium text-slate-600 dark:text-slate-300">
                        {eg.name}
                      </td>
                      <DeltaCell val={eg.mt} />
                      <DeltaCell val={eg.wt} inverse />
                      <DeltaCell val={eg.hit} />
                      <DeltaCell val={eg.crit} />
                      <DeltaCell val={eg.avo} />
                      <DeltaCell val={eg.ddg} />
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'rings' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={onlySkillRings}
                onChange={(e) => setOnlySkillRings(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              <span>{t('emblem.onlySkillRings')}</span>
            </label>
            <span className="text-xs text-slate-500">
              {t('common.totalCount', { n: visibleRings.length })} · 已收集{' '}
              {state.collectedBondRingIds.length} 枚
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleRings.map((r) => {
              const collected = state.collectedBondRingIds.includes(r.id);
              return (
                <div
                  key={r.id}
                  className={`rounded-2xl border p-4 transition ${
                    collected
                      ? 'border-emerald-500/40 bg-emerald-500/5'
                      : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{ringName(r)}</span>
                        <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300">
                          S 级
                        </span>
                        <span className="text-[11px] text-slate-400">{r.emblemName}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] text-blue-600 dark:text-blue-400">
                        {Object.entries(r.stats).map(([k, v]) => (
                          <span key={k} className="rounded bg-blue-500/10 px-1.5 py-0.5 font-mono">
                            {statLabel(k)} +{v}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBondRing(r.id)}
                      className={`rounded-lg p-1 ${
                        collected ? 'text-emerald-500' : 'text-slate-300 hover:text-emerald-500 dark:text-slate-600'
                      }`}
                      title="标记已收集"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  </div>

                  {r.skill && (
                    <div className="mt-2.5 rounded-xl bg-amber-500/10 px-3 py-2 text-xs">
                      <div className="flex items-center gap-1 font-bold text-amber-700 dark:text-amber-300">
                        <Sparkles className="h-3 w-3" />
                        <span>{r.skill.name}</span>
                      </div>
                      <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                        {r.skill.text.replace(/\n/g, ' ')}
                      </p>
                    </div>
                  )}

                  {r.description && (
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      {r.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
