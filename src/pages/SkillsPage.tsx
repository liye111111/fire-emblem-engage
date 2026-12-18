import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Zap } from 'lucide-react';
import { primaryEmblems, skills } from '../data';
import { useI18n } from '../i18n';
import { useAppState } from '../context/AppStateContext';
import { matchesQuery } from '../lib/search';

const SP_LIMITS = [
  { label: '不限 SP', value: 99999 },
  { label: '≤ 500', value: 500 },
  { label: '≤ 1000', value: 1000 },
  { label: '≤ 1500', value: 1500 },
  { label: '≤ 2000', value: 2000 },
  { label: '≤ 3000', value: 3000 },
];

const SOURCE_TYPES = ['全部', '纹章士可继承', '个人特技', '职业特技', '纹章士同步/结合', '牵绊戒指'];

export function SkillsPage() {
  const { t, skillName, emblemName } = useI18n();
  const { state } = useAppState();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [sourceType, setSourceType] = useState<string>('纹章士可继承');
  const [maxSp, setMaxSp] = useState<number>(99999);
  const [emblemId, setEmblemId] = useState<string>('all');

  const filtered = useMemo(() => {
    return skills
      .filter((s) => {
        if (!state.includeDlc && s.isDlc) return false;
        if (sourceType !== '全部' && s.sourceType !== sourceType) return false;
        if (sourceType === '纹章士可继承' && s.spCost > maxSp) return false;
        if (emblemId !== 'all' && s.sourceId !== emblemId) return false;
        return matchesQuery(query, [s.name, s.nameJa, s.nameEn, s.text, s.sourceName, s.sourceType]);
      })
      .sort((a, b) => {
        if (sourceType === '纹章士可继承') {
          return a.spCost - b.spCost || (a.unlockLevel || 0) - (b.unlockLevel || 0);
        }
        return a.name.localeCompare(b.name, 'zh-Hans-CN');
      });
  }, [state.includeDlc, sourceType, maxSp, emblemId, query]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{t('skill.title')}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('skill.subtitle')}</p>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜特技名或效果（如 再移动 / 速度吸收 / 埋伏 / 血统 / 命中）…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <select
            value={emblemId}
            onChange={(e) => setEmblemId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium outline-none dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="all">{t('skill.allEmblems')}</option>
            {primaryEmblems
              .filter((e) => state.includeDlc || !e.isDlc)
              .map((em) => (
                <option key={em.id} value={em.id}>
                  {emblemName(em)}
                </option>
              ))}
          </select>

          <span className="text-xs text-slate-500">
            {t('common.totalCount', { n: filtered.length })}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {SOURCE_TYPES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setSourceType(st);
                if (st !== '纹章士可继承') setEmblemId('all');
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                sourceType === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {sourceType === '纹章士可继承' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400">{t('skill.maxSp')}：</span>
            {SP_LIMITS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setMaxSp(opt.value)}
                className={`rounded-lg px-2.5 py-0.5 text-xs font-mono transition ${
                  maxSp === opt.value
                    ? 'bg-amber-500 font-bold text-slate-950'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-slate-500">{t('common.empty')}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, 180).map((sk) => (
            <div
              key={`${sk.id}-${sk.sourceType}-${sk.sourceId}`}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                    <h2 className="text-sm font-bold">{skillName(sk)}</h2>
                  </div>
                  {sk.spCost > 0 && (
                    <span className="shrink-0 rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
                      {sk.spCost} SP
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {sk.text.replace(/\n/g, ' ')}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span>
                  {sk.sourceType} · <strong className="text-slate-700 dark:text-slate-200">{sk.sourceName}</strong>
                </span>
                <div className="flex items-center gap-1">
                  {sk.unlockLevel && (
                    <span className="rounded bg-blue-500/12 px-1.5 py-0.5 text-blue-600 dark:text-blue-300">
                      Lv.{sk.unlockLevel}
                    </span>
                  )}
                  {sk.isDlc && (
                    <span className="rounded bg-violet-500/15 px-1.5 py-0.5 font-semibold text-violet-600 dark:text-violet-300">
                      DLC
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
