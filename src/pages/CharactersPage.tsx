import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star } from 'lucide-react';
import { characters, classById } from '../data';
import { useI18n } from '../i18n';
import { useAppState } from '../context/AppStateContext';
import { matchesQuery } from '../lib/search';
import { Avatar } from '../components/Avatar';
import type { WeaponType } from '../types/schema';

const FACTIONS = ['全部', '里特司', '费列聂', '布罗帝亚', '伊尔席翁', '索尔姆', '格拉多伦', '邪龙之章'];
const WEAPONS: ('全部' | WeaponType)[] = ['全部', '剑', '枪', '斧', '弓', '短剑', '魔法', '杖', '体术'];

export function CharactersPage() {
  const { t, lp, charName, className_, factionLabel, weaponLabel } = useI18n();
  const { state, toggleRoster } = useAppState();
  const [query, setQuery] = useState('');
  const [faction, setFaction] = useState('全部');
  const [weapon, setWeapon] = useState<'全部' | WeaponType>('全部');
  const [sortBy, setSortBy] = useState<'default' | 'growth' | 'sp'>('default');

  const filtered = useMemo(() => {
    const list = characters.filter((c) => {
      if (!state.includeDlc && c.isDlc) return false;
      if (faction !== '全部' && c.faction !== faction) return false;
      if (weapon !== '全部' && !c.innateProficiencies.includes(weapon)) return false;
      const cls = classById.get(c.initialClassId);
      return matchesQuery(query, [
        c.name,
        c.nameJa,
        c.nameEn,
        c.slug,
        ...c.aliases,
        c.faction,
        c.personalSkill?.name,
        cls?.name,
        cls?.nameEn,
      ]);
    });
    if (sortBy === 'growth') return [...list].sort((a, b) => b.growthTotal - a.growthTotal);
    if (sortBy === 'sp') return [...list].sort((a, b) => b.initialSp - a.initialSp);
    return list;
  }, [state.includeDlc, faction, weapon, query, sortBy]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{t('char.title')}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('char.subtitle')}</p>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜角色名、拼音、外号（如 花月 / 牙膏 / 潘姐）…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'default' | 'growth' | 'sp')}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium outline-none dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="default">{t('char.sortDefault')}</option>
            <option value="growth">{t('char.sortGrowth')}</option>
            <option value="sp">{t('char.sortSp')}</option>
          </select>
          <span className="text-xs text-slate-500">{t('common.totalCount', { n: filtered.length })}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FACTIONS.filter((f) => state.includeDlc || f !== '邪龙之章').map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFaction(f)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                faction === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {f === '全部' ? t('common.all') : factionLabel(f)}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-400">{t('char.innate')}：</span>
          {WEAPONS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWeapon(w)}
              className={`rounded-lg px-2 py-0.5 text-xs transition ${
                weapon === w
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {w === '全部' ? t('common.all') : weaponLabel(w)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-slate-500">{t('common.empty')}</p>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ch) => {
            const initCls = classById.get(ch.initialClassId);
            const inRoster = state.rosterCharacterIds.includes(ch.id);
            return (
              <div
                key={ch.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-blue-500/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div className="flex items-start gap-3">
                  <Link to={lp(`/character/${ch.slug}`)}>
                    <Avatar src={ch.portrait} name={charName(ch)} faction={ch.faction} size="lg" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to={lp(`/character/${ch.slug}`)}
                        className="truncate text-base font-bold group-hover:text-blue-600 dark:group-hover:text-blue-400"
                      >
                        {charName(ch)}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleRoster(ch.id)}
                        className={`rounded-lg p-1 transition ${
                          inRoster
                            ? 'text-amber-500'
                            : 'text-slate-300 hover:text-amber-400 dark:text-slate-600'
                        }`}
                        title={inRoster ? t('common.followed') : t('common.follow')}
                      >
                        <Star className={`h-4 w-4 ${inRoster ? 'fill-amber-400' : ''}`} />
                      </button>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {factionLabel(ch.faction)}
                      </span>
                      {ch.isDlc && (
                        <span className="rounded bg-violet-500/15 px-1.5 py-0.5 font-semibold text-violet-600 dark:text-violet-300">
                          DLC
                        </span>
                      )}
                      <span className="text-slate-500 dark:text-slate-400">
                        {initCls ? className_(initCls) : ch.initialClassId}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>总成长 {ch.growthTotal}%</span>
                      <span>·</span>
                      <span>初始 SP {ch.initialSp}</span>
                      {ch.innateProficiencies.length > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-blue-600 dark:text-blue-400">
                            天性：{ch.innateProficiencies.map(weaponLabel).join('/')}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {ch.personalSkill && (
                  <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-950/80">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                      【{ch.personalSkill.name}】
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {ch.personalSkill.text.replace(/\n/g, ' ')}
                    </span>
                  </div>
                )}

                <div className="mt-3 grid grid-cols-9 gap-1 text-center text-[10px]">
                  {(
                    [
                      ['HP', ch.growth.hp],
                      ['力', ch.growth.str],
                      ['魔', ch.growth.mag],
                      ['技', ch.growth.dex],
                      ['速', ch.growth.spd],
                      ['防', ch.growth.def],
                      ['抗', ch.growth.res],
                      ['运', ch.growth.lck],
                      ['体', ch.growth.bld],
                    ] as const
                  ).map(([label, val]) => (
                    <div
                      key={label}
                      className={`rounded py-1 ${
                        val >= 45
                          ? 'bg-emerald-500/15 font-bold text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100/80 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300'
                      }`}
                    >
                      <div className="opacity-65">{label}</div>
                      <div>{val}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
