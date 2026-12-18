import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { gameClasses } from '../data';
import { useI18n } from '../i18n';
import { useAppState } from '../context/AppStateContext';
import { matchesQuery } from '../lib/search';

const STYLES = ['全部', '龙族', '连携', '骑马', '隐秘', '重装', '飞行', '魔道', '气功'];
const TIERS = ['全部', '基础', '高级', '特殊'];

export function ClassesPage() {
  const { t, className_, styleLabel, weaponLabel, tierLabel } = useI18n();
  const { state } = useAppState();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [style, setStyle] = useState('全部');
  const [tier, setTier] = useState('全部');

  const filtered = useMemo(() => {
    return gameClasses.filter((cls) => {
      if (!state.includeDlc && cls.isDlc) return false;
      if (style !== '全部' && cls.battleStyle !== style) return false;
      if (tier !== '全部' && cls.tier !== tier) return false;
      return matchesQuery(query, [
        cls.name,
        cls.nameJa,
        cls.nameEn,
        cls.battleStyle,
        cls.classSkill?.name,
        cls.classSkill?.text,
        ...cls.weapons.map((w) => w.type),
      ]);
    });
  }, [state.includeDlc, style, tier, query]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{t('class.title')}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('class.subtitle')}</p>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜职业名、职业特技或武器类型（如 翼龙 / 狮鹫 / 附魔师 / 月光）…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="flex gap-1">
            {TIERS.map((ti) => (
              <button
                key={ti}
                type="button"
                onClick={() => setTier(ti)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                  tier === ti
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {ti === '全部' ? t('common.all') : tierLabel(ti)}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500">
            {t('common.totalCount', { n: filtered.length })}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STYLES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStyle(st)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                style === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {st === '全部' ? t('common.all') : styleLabel(st)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3.5 md:grid-cols-2">
        {filtered.map((cls) => (
          <div
            key={cls.id}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="text-base font-bold">{className_(cls)}</h2>
                  <span className="rounded bg-blue-500/12 px-1.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                    {styleLabel(cls.battleStyle)}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {tierLabel(cls.tier)}
                  </span>
                  {cls.isUnique && (
                    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                      专属
                    </span>
                  )}
                  {cls.isDlc && (
                    <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-violet-600 dark:text-violet-300">
                      DLC
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{t('class.move', { n: cls.move })}</span>
                  <span>·</span>
                  <span>
                    {cls.weapons
                      .map((w) => `${weaponLabel(w.type)} ${w.maxRank}${w.isChoice ? '(选)' : ''}`)
                      .join(' / ')}
                  </span>
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                成长 +{cls.growthTotal}%
              </span>
            </div>

            {cls.classSkill && (
              <div className="rounded-xl bg-emerald-500/8 px-3 py-2 text-xs">
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  {t('class.skillLv5')}【{cls.classSkill.name}】：
                </span>
                <span className="text-slate-700 dark:text-slate-200">
                  {cls.classSkill.text.replace(/\n/g, ' ')}
                </span>
              </div>
            )}

            <div className="grid grid-cols-9 gap-1 text-center text-[10px]">
              {(
                [
                  ['HP', cls.growth.hp],
                  ['力', cls.growth.str],
                  ['魔', cls.growth.mag],
                  ['技', cls.growth.dex],
                  ['速', cls.growth.spd],
                  ['防', cls.growth.def],
                  ['抗', cls.growth.res],
                  ['运', cls.growth.lck],
                  ['体', cls.growth.bld],
                ] as const
              ).map(([label, val]) => (
                <div
                  key={label}
                  className={`rounded py-1 ${
                    val >= 15
                      ? 'bg-blue-500/15 font-bold text-blue-700 dark:text-blue-300'
                      : 'bg-slate-100/80 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300'
                  }`}
                >
                  <div className="opacity-65">{label}</div>
                  <div>+{val}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
