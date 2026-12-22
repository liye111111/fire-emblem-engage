import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Flame,
  Gift,
  Search,
  Shield,
  Sparkles,
  Star,
  Swords,
  Users,
  Zap,
} from 'lucide-react';
import {
  characterById,
  characters,
  classById,
  emblemById,
  gameClasses,
  gifts,
  inheritableSkills,
  items,
  primaryEmblems,
} from '../data';
import { useI18n } from '../i18n';
import { useAppState } from '../context/AppStateContext';
import { searchAll } from '../lib/search';
import { Avatar } from '../components/Avatar';

export function HomePage() {
  const { locale, t, lp, charName, className_, emblemName, factionLabel } = useI18n();
  const { state } = useAppState();
  const [query, setQuery] = useState('');

  const visibleCharsCount = useMemo(
    () => characters.filter((c) => state.includeDlc || !c.isDlc).length,
    [state.includeDlc],
  );
  const visibleEmblemsCount = useMemo(
    () => primaryEmblems.filter((e) => state.includeDlc || !e.isDlc).length,
    [state.includeDlc],
  );
  const visibleClassesCount = useMemo(
    () => gameClasses.filter((c) => state.includeDlc || !c.isDlc).length,
    [state.includeDlc],
  );
  const visibleInheritCount = useMemo(
    () => inheritableSkills.filter((s) => state.includeDlc || !s.isDlc).length,
    [state.includeDlc],
  );

  const searchResults = useMemo(
    () => searchAll(query, { limit: 12, locale, includeDlc: state.includeDlc }),
    [query, locale, state.includeDlc],
  );

  const rosterUnits = useMemo(
    () =>
      state.rosterCharacterIds
        .map((id) => characterById.get(id))
        .filter((c): c is NonNullable<typeof c> => c !== undefined && (state.includeDlc || !c.isDlc)),
    [state.rosterCharacterIds, state.includeDlc],
  );

  const quickCards = [
    {
      to: '/character',
      icon: Users,
      accent: 'from-blue-500/20 to-cyan-500/10 text-blue-600 dark:text-blue-300',
      title: t('nav.character'),
      count: `${visibleCharsCount}`,
      desc: '个人成长 + 任意职业叠加模拟、天性资质、红黑榜礼物',
    },
    {
      to: '/emblem',
      icon: Sparkles,
      accent: 'from-rose-500/20 to-pink-500/10 text-rose-600 dark:text-rose-300',
      title: t('nav.emblem'),
      count: `${visibleEmblemsCount}`,
      desc: '牵绊 Lv1–20 解锁、19 组纹章刻印对比、S 级牵绊戒指',
    },
    {
      to: '/skill',
      icon: Zap,
      accent: 'from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-300',
      title: t('nav.skill'),
      count: `${visibleInheritCount} SP`,
      desc: '按 SP 预算与纹章士筛选全部可继承特技与效果',
    },
    {
      to: '/gift',
      icon: Gift,
      accent: 'from-pink-500/20 to-rose-500/10 text-pink-600 dark:text-pink-300',
      title: t('nav.gift'),
      count: `${gifts.length}`,
      desc: '索拉涅尔礼物红黑榜反查 + 背包数量记录',
    },
    {
      to: '/class',
      icon: Shield,
      accent: 'from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-300',
      title: t('nav.class'),
      count: `${visibleClassesCount}`,
      desc: '8 种战斗风格、武器上限、成长修正与 Lv5 职业特技',
    },
    {
      to: '/item',
      icon: Swords,
      accent: 'from-indigo-500/20 to-violet-500/10 text-indigo-600 dark:text-indigo-300',
      title: t('nav.item'),
      count: `${items.filter((i) => i.category !== '礼物').length}`,
      desc: '武器面板、+1~+5 锻造晶石消耗与武器进化路线',
    },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-blue-600/10 via-white to-rose-600/10 p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:from-blue-950/50 dark:via-slate-900 dark:to-rose-950/40">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Fire Emblem Engage · FE17 · 含邪龙之章全 DLC</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t('home.heroTitle')}
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t('home.heroDesc')}
          </p>

          <div className="relative pt-1">
            <Search className="pointer-events-none absolute top-4 left-3.5 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('common.searchPlaceholder')}
              className="w-full rounded-2xl border border-slate-300/80 bg-white/90 py-3 pr-4 pl-10 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/90"
            />
            {query.trim() && (
              <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                {searchResults.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-500">{t('search.noMatch')}</p>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {searchResults.map((doc) => (
                      <li key={doc.id}>
                        <Link
                          to={doc.to}
                          className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800/70"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-semibold">{doc.title}</div>
                            <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {doc.subtitle}
                            </div>
                          </div>
                          <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {doc.typeLabel}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 极难模式轮椅攻略精选专栏入口 */}
      <Link
        to={lp('/maddening')}
        className="group flex flex-col justify-between gap-4 rounded-3xl border border-rose-500/30 bg-gradient-to-r from-rose-600/12 via-white to-amber-500/12 p-5 transition hover:-translate-y-0.5 hover:border-rose-500/60 hover:shadow-md sm:flex-row sm:items-center dark:from-rose-950/45 dark:via-slate-900 dark:to-amber-950/35"
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-600 to-amber-500 text-white shadow-sm">
            <Flame className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-extrabold group-hover:text-rose-600 dark:group-hover:text-rose-400">
                🔥 专栏：极难模式轮椅攻略（序~26章全流程）
              </span>
              <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
                已打卡 {(state.completedChapterIds || []).length} 关
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              含每章地图难度、目标等级、建议上场阵容、宝箱与逃课打法打卡清单 + 12 人成型模板一键导入手帐 + 四大轮椅体系与精确 SP 继承路线。
            </p>
          </div>
        </div>
        <div className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400">
          <span>进入专栏</span>
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </div>
      </Link>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quickCards.map(({ to, icon: Icon, accent, title, count, desc }) => (
          <Link
            key={to}
            to={lp(to)}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70"
          >
            <div>
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {count}
                </span>
              </div>
              <h2 className="mt-3.5 text-base font-bold group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {desc}
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
              <span>立即进入</span>
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Star className="h-4 w-4 text-amber-500" />
            <span>{t('home.rosterSection')}</span>
            <span className="text-xs font-normal text-slate-500">({rosterUnits.length})</span>
          </h2>
          <Link
            to={lp('/tools')}
            className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            管理周目手帐 →
          </Link>
        </div>

        {rosterUnits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-800">
            {t('home.rosterEmpty')}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {rosterUnits.map((ch) => {
              const plan = state.unitPlans[ch.id];
              const targetCls = classById.get(plan?.targetClassId || ch.initialClassId);
              const pairEmblem = plan?.emblemId ? emblemById.get(plan.emblemId) : undefined;
              return (
                <Link
                  key={ch.id}
                  to={lp(`/character/${ch.slug}`)}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 transition hover:border-blue-500/40 dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <Avatar src={ch.portrait} name={charName(ch)} faction={ch.faction} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-bold">{charName(ch)}</span>
                      <span className="text-[11px] text-slate-400">{factionLabel(ch.faction)}</span>
                    </div>
                    <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {targetCls ? className_(targetCls) : ch.initialClassId}
                    </div>
                    {pairEmblem && (
                      <div className="mt-0.5 truncate text-[11px] font-medium text-rose-600 dark:text-rose-400">
                        💍 {emblemName(pairEmblem)}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
