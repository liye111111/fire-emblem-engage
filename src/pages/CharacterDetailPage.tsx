import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calculator, Gift, Heart, Sparkles, Star, ThumbsDown } from 'lucide-react';
import {
  characterById,
  characterBySlug,
  classById,
  gameClasses,
  giftById,
  inheritableSkills,
  primaryEmblems,
} from '../data';
import { useI18n } from '../i18n';
import { useAppState } from '../context/AppStateContext';
import { Avatar } from '../components/Avatar';
import type { StatBlock } from '../types/schema';

const STAT_KEYS: (keyof Omit<StatBlock, 'mov'>)[] = [
  'hp',
  'str',
  'mag',
  'dex',
  'spd',
  'def',
  'res',
  'lck',
  'bld',
];

export function CharacterDetailPage() {
  const { id = '' } = useParams();
  const { t, lp, charName, className_, emblemName, giftName, factionLabel, weaponLabel, statLabel } =
    useI18n();
  const { state, toggleRoster, updateUnitPlan } = useAppState();

  const ch = characterBySlug.get(id) || characterById.get(id);
  const savedPlan = ch ? state.unitPlans[ch.id] || {} : {};
  const [simClassId, setSimClassId] = useState<string>(
    () => savedPlan.targetClassId || ch?.initialClassId || gameClasses[0]?.id || '',
  );

  const selectableClasses = useMemo(
    () => gameClasses.filter((c) => state.includeDlc || !c.isDlc),
    [state.includeDlc],
  );
  const selectableEmblems = useMemo(
    () => primaryEmblems.filter((e) => state.includeDlc || !e.isDlc),
    [state.includeDlc],
  );
  const selectableSkills = useMemo(
    () => inheritableSkills.filter((s) => state.includeDlc || !s.isDlc),
    [state.includeDlc],
  );

  if (!ch) {
    return (
      <div className="space-y-4 py-12 text-center">
        <p className="text-slate-500">未找到该角色。</p>
        <Link to={lp('/character')} className="text-sm font-semibold text-blue-600 hover:underline">
          ← 返回角色图鉴
        </Link>
      </div>
    );
  }

  const simClass = classById.get(simClassId) || classById.get(ch.initialClassId);
  const inRoster = state.rosterCharacterIds.includes(ch.id);

  const combinedTotal = simClass ? ch.growthTotal + simClass.growthTotal : ch.growthTotal;
  const planSkills = savedPlan.inheritSkillIds || [];
  const totalInheritSp = planSkills.reduce((acc, sid) => {
    const found = inheritableSkills.find((s) => s.id === sid);
    return acc + (found?.spCost || 0);
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to={lp('/character')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('common.back')}</span>
        </Link>
        <button
          type="button"
          onClick={() => toggleRoster(ch.id)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
            inRoster
              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
              : 'border border-slate-200 text-slate-600 hover:border-amber-400 dark:border-slate-700 dark:text-slate-300'
          }`}
        >
          <Star className={`h-3.5 w-3.5 ${inRoster ? 'fill-amber-400' : ''}`} />
          <span>{inRoster ? t('common.followed') : t('common.follow')}</span>
        </button>
      </div>

      {/* 顶部档案卡 */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar src={ch.portrait} name={charName(ch)} faction={ch.faction} size="xl" />
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold">{charName(ch)}</h1>
              {ch.nameEn && (
                <span className="text-sm font-medium text-slate-400">
                  {ch.nameEn} / {ch.nameJa}
                </span>
              )}
              <span className="rounded-md bg-blue-500/12 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
                {factionLabel(ch.faction)}
              </span>
              {ch.isDlc && (
                <span className="rounded-md bg-violet-500/15 px-2 py-0.5 text-xs font-semibold text-violet-600 dark:text-violet-300">
                  DLC 邪龙之章
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>
                初始职业：
                <strong className="text-slate-800 dark:text-slate-200">
                  {className_(classById.get(ch.initialClassId), ch.initialClassId)}
                </strong>{' '}
                (Lv.{ch.initialLevel} / 内部 Lv.{ch.internalLevel})
              </span>
              <span>
                初始 SP：<strong className="text-amber-600 dark:text-amber-400">{ch.initialSp}</strong>
              </span>
              {ch.birthday && <span>生日：{ch.birthday.label}</span>}
              {ch.innateProficiencies.length > 0 && (
                <span>
                  天性资质：
                  <strong className="text-blue-600 dark:text-blue-400">
                    {ch.innateProficiencies.map(weaponLabel).join(' / ')}
                  </strong>
                </span>
              )}
            </div>

            {ch.personalSkill && (
              <div className="rounded-xl border border-blue-500/20 bg-blue-500/8 px-3.5 py-2.5 text-xs">
                <span className="font-bold text-blue-700 dark:text-blue-300">
                  {t('char.personalSkill')}【{ch.personalSkill.name}】：
                </span>
                <span className="text-slate-700 dark:text-slate-200">
                  {ch.personalSkill.text.replace(/\n/g, ' ')}
                </span>
              </div>
            )}

            {ch.summary && (
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                💡 {ch.summary}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 个人 + 职业成长率实时叠加模拟器 */}
      <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Calculator className="h-4 w-4 text-blue-500" />
            <span>{t('char.growthSim')}</span>
          </h2>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-500">{t('char.selectSimClass')}：</label>
            <select
              value={simClassId}
              onChange={(e) => setSimClassId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
            >
              {selectableClasses.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {className_(cls)} ({cls.battleStyle} · 移{cls.move})
                </option>
              ))}
            </select>
          </div>
        </div>

        {simClass && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="rounded bg-slate-100 px-2 py-0.5 font-medium dark:bg-slate-800">
              风格：{simClass.battleStyle}
            </span>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-medium dark:bg-slate-800">
              移动力：{simClass.move}
            </span>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-medium dark:bg-slate-800">
              武器：
              {simClass.weapons
                .map((w) => `${weaponLabel(w.type)} ${w.maxRank}${w.isChoice ? '(选)' : ''}`)
                .join(' / ')}
            </span>
            {simClass.classSkill && (
              <span className="rounded bg-emerald-500/12 px-2 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                Lv5 职业特技【{simClass.classSkill.name}】：{simClass.classSkill.text.replace(/\n/g, ' ')}
              </span>
            )}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-center text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <th className="py-2 text-left font-medium">项目</th>
                {STAT_KEYS.map((k) => (
                  <th key={k} className="py-2 font-semibold">
                    {statLabel(k)}
                  </th>
                ))}
                <th className="py-2 font-bold">总计</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              <tr>
                <td className="py-2.5 text-left font-medium text-slate-500">{t('char.personalGrowth')}</td>
                {STAT_KEYS.map((k) => (
                  <td key={k} className="py-2.5">
                    {ch.growth[k]}%
                  </td>
                ))}
                <td className="py-2.5 font-semibold">{ch.growthTotal}%</td>
              </tr>
              {simClass && (
                <tr>
                  <td className="py-2.5 text-left font-medium text-slate-500">{t('char.classGrowth')}</td>
                  {STAT_KEYS.map((k) => (
                    <td key={k} className="py-2.5 text-blue-600 dark:text-blue-400">
                      +{simClass.growth[k]}%
                    </td>
                  ))}
                  <td className="py-2.5 font-semibold text-blue-600 dark:text-blue-400">
                    +{simClass.growthTotal}%
                  </td>
                </tr>
              )}
              <tr className="bg-blue-500/6 font-bold">
                <td className="py-2.5 text-left">{t('char.combinedGrowth')}</td>
                {STAT_KEYS.map((k) => {
                  const total = ch.growth[k] + (simClass?.growth[k] || 0);
                  return (
                    <td
                      key={k}
                      className={`py-2.5 ${
                        total >= 60
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : total >= 45
                            ? 'text-blue-600 dark:text-blue-400'
                            : ''
                      }`}
                    >
                      {total}%
                    </td>
                  );
                })}
                <td className="py-2.5 text-blue-700 dark:text-blue-300">{combinedTotal}%</td>
              </tr>
              <tr>
                <td className="py-2 text-left text-slate-500">{t('char.capMod')}</td>
                {STAT_KEYS.map((k) => {
                  const mod = ch.statCapMods[k];
                  return (
                    <td
                      key={k}
                      className={`py-2 ${
                        mod > 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : mod < 0
                            ? 'text-rose-500'
                            : 'text-slate-400'
                      }`}
                    >
                      {mod > 0 ? `+${mod}` : mod}
                    </td>
                  );
                })}
                <td className="py-2 text-slate-400">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 个人培养配装规划（本地保存） */}
      <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Sparkles className="h-4 w-4 text-rose-500" />
            <span>{t('char.unitPlan')}</span>
          </h2>
          {totalInheritSp > 0 && (
            <span className="rounded-full bg-amber-500/15 px-3 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
              计划继承总计 {totalInheritSp} SP（缺口 {Math.max(0, totalInheritSp - ch.initialSp)} SP）
            </span>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-500">目标终盘职业</span>
            <select
              value={savedPlan.targetClassId || ''}
              onChange={(e) => {
                updateUnitPlan(ch.id, { targetClassId: e.target.value || undefined });
                if (e.target.value) setSimClassId(e.target.value);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="">— 未设定 —</option>
              {selectableClasses.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {className_(cls)}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-500">绑定纹章士</span>
            <select
              value={savedPlan.emblemId || ''}
              onChange={(e) => updateUnitPlan(ch.id, { emblemId: e.target.value || undefined })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="">— 未设定 —</option>
              {selectableEmblems.map((em) => (
                <option key={em.id} value={em.id}>
                  {emblemName(em)}
                </option>
              ))}
            </select>
          </label>

          {[0, 1].map((slotIdx) => (
            <label key={slotIdx} className="space-y-1 text-xs">
              <span className="font-medium text-slate-500">计划继承特技 #{slotIdx + 1}</span>
              <select
                value={planSkills[slotIdx] || ''}
                onChange={(e) => {
                  const next = [...planSkills];
                  next[slotIdx] = e.target.value;
                  updateUnitPlan(ch.id, { inheritSkillIds: next.filter(Boolean) });
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">— 未选择 —</option>
                {selectableSkills.map((sk) => (
                  <option key={`${sk.id}-${sk.sourceId}`} value={sk.id}>
                    {sk.name} ({sk.spCost} SP · {sk.sourceName})
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>

        <textarea
          rows={2}
          value={savedPlan.note || ''}
          onChange={(e) => updateUnitPlan(ch.id, { note: e.target.value })}
          placeholder="记录刻印武器（如：必杀斧+5+神威刻印）或个人周目思路…"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
        />
      </section>

      {/* 红黑榜礼物 + 支援伙伴 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Gift className="h-4 w-4 text-emerald-500" />
            <span>
              {t('char.likedGifts')} ({ch.gifts.liked.length})
            </span>
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {ch.gifts.liked.map((gid) => {
              const g = giftById.get(gid);
              return (
                <Link
                  key={gid}
                  to={lp(`/gift?q=${encodeURIComponent(giftName(g, gid))}`)}
                  className="rounded-lg bg-emerald-500/12 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  {giftName(g, gid)}
                </Link>
              );
            })}
          </div>

          <h3 className="flex items-center gap-2 pt-2 text-sm font-bold">
            <ThumbsDown className="h-4 w-4 text-rose-500" />
            <span>
              {t('char.dislikedGifts')} ({ch.gifts.disliked.length})
            </span>
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {ch.gifts.disliked.map((gid) => {
              const g = giftById.get(gid);
              return (
                <Link
                  key={gid}
                  to={lp(`/gift?q=${encodeURIComponent(giftName(g, gid))}`)}
                  className="rounded-lg bg-rose-500/12 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                >
                  {giftName(g, gid)}
                </Link>
              );
            })}
          </div>
        </section>

        <section className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Heart className="h-4 w-4 text-pink-500" />
            <span>
              {t('char.supports')} ({ch.supportIds.length})
            </span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {ch.supportIds.map((pid) => {
              const partner = characterById.get(pid);
              if (!partner) return null;
              return (
                <Link
                  key={pid}
                  to={lp(`/character/${partner.slug}`)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium hover:border-blue-500/50 dark:border-slate-800 dark:bg-slate-950"
                >
                  <Avatar
                    src={partner.portrait}
                    name={charName(partner)}
                    faction={partner.faction}
                    size="xs"
                    rounded="full"
                  />
                  <span>{charName(partner)}</span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
