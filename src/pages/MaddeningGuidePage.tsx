import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Circle,
  Compass,
  DownloadCloud,
  Flame,
  Search,
  Shield,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import {
  characterById,
  classById,
  emblemById,
  inheritableSkills,
} from '../data';
import {
  MADDENING_CHAPTERS,
  MADDENING_IRON_RULES,
  MADDENING_ROSTER_PRESET,
  MADDENING_SP_PRIORITIES,
  MADDENING_SYNERGIES,
} from '../data/maddening-guide';
import { useI18n } from '../i18n';
import { useAppState } from '../context/AppStateContext';
import { matchesQuery } from '../lib/search';
import { Avatar } from '../components/Avatar';
import type { ChapterPhase } from '../types/schema';

type GuideTab = 'chapters' | 'roster' | 'skills';

const PHASE_FILTERS: { id: 'all' | ChapterPhase; label: string }[] = [
  { id: 'all', label: '全部章节' },
  { id: 'early', label: '前期 (序~10章)' },
  { id: 'mid', label: '转折 (11~16章)' },
  { id: 'late', label: '中后期 (17~22章)' },
  { id: 'end', label: '终盘 (23~26章)' },
  { id: 'paralogue', label: '必打外传' },
];

const DIFF_STYLE: Record<number, string> = {
  1: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  2: 'bg-sky-500/12 text-sky-700 dark:text-sky-300',
  3: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  4: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
  5: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30',
};

const ROLE_BADGE: Record<string, string> = {
  物理大C: 'bg-rose-500/12 text-rose-700 dark:text-rose-300',
  魔法大C: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300',
  战略辅助: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  '连携/功能': 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
};

export function MaddeningGuidePage() {
  const { lp, charName, className_, emblemName } = useI18n();
  const { state, toggleCompletedChapter, applyRosterPreset } = useAppState();

  const [tab, setTab] = useState<GuideTab>('chapters');
  const [phase, setPhase] = useState<'all' | ChapterPhase>('all');
  const [minDiff, setMinDiff] = useState<number>(1);
  const [hideDone, setHideDone] = useState(false);
  const [query, setQuery] = useState('');
  const [importNotice, setImportNotice] = useState('');

  const completedSet = useMemo(
    () => new Set(state.completedChapterIds || []),
    [state.completedChapterIds],
  );

  const visibleAllChapters = useMemo(
    () => MADDENING_CHAPTERS.filter((c) => state.includeDlc || !c.isDlc),
    [state.includeDlc],
  );

  const completedCount = useMemo(
    () => visibleAllChapters.filter((c) => completedSet.has(c.id)).length,
    [visibleAllChapters, completedSet],
  );

  const progressPct =
    visibleAllChapters.length > 0
      ? Math.round((completedCount / visibleAllChapters.length) * 100)
      : 0;

  const filteredChapters = useMemo(() => {
    return visibleAllChapters.filter((ch) => {
      if (phase !== 'all' && ch.phase !== phase) return false;
      if (ch.difficulty < minDiff) return false;
      if (hideDone && completedSet.has(ch.id)) return false;
      const unitNames = ch.recommendedUnitIds
        .map((pid) => characterById.get(pid)?.name)
        .filter(Boolean);
      const joinNames = (ch.joins || [])
        .map((pid) => characterById.get(pid)?.name)
        .filter(Boolean);
      const emblemNames = (ch.emblemsUnlocked || [])
        .map((gid) => emblemById.get(gid)?.name)
        .filter(Boolean);
      return matchesQuery(query, [
        ch.code,
        ch.title,
        ch.difficultyLabel,
        ch.targetLevel,
        ...ch.objectives,
        ch.somnielPrep,
        ...unitNames,
        ...joinNames,
        ...emblemNames,
      ]);
    });
  }, [visibleAllChapters, phase, minDiff, hideDone, completedSet, query]);

  const visibleSpList = useMemo(
    () => MADDENING_SP_PRIORITIES.filter((item) => state.includeDlc || !item.isDlc),
    [state.includeDlc],
  );

  const handleImportPreset = () => {
    if (
      !window.confirm(
        '确认将这 12 名超难轮椅主力（含目标职业、绑定纹章士、推荐继承特技与武器刻印备注）一键写入你的「周目手帐」吗？',
      )
    ) {
      return;
    }
    applyRosterPreset(
      MADDENING_ROSTER_PRESET.map((p) => ({
        characterId: p.characterId,
        plan: {
          targetClassId: p.targetClassId,
          emblemId: p.emblemId,
          inheritSkillIds: p.inheritSkillIds,
          note: `${p.engravedWeaponNote}｜${p.role}`,
        },
      })),
      true,
    );
    setImportNotice('已写入 12 人超难成型阵容！可前往「手帐」或首页直接查看与微调。');
  };

  return (
    <div className="space-y-6">
      {/* 专栏头图与进度条 */}
      <section className="relative overflow-hidden rounded-3xl border border-rose-500/25 bg-gradient-to-br from-rose-600/12 via-white to-amber-500/10 p-6 shadow-sm dark:border-rose-500/25 dark:from-rose-950/40 dark:via-slate-900 dark:to-amber-950/30">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/12 px-3 py-1 text-xs font-bold text-rose-700 dark:text-rose-300">
              <Flame className="h-3.5 w-3.5" />
              <span>Maddening / ルナティック · 照抄通关专栏</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              极难模式轮椅攻略
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              专为超难/极难固定成长开荒打造：包含<strong>序章至第 26 章 + 必打外传</strong>的逐章目标、建议上场阵容、目标等级与地图难度预警，以及
              <strong>12 人黄金成型模板、四大轮椅逃课体系与精确 SP 继承路线</strong>。
            </p>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-slate-200/80 bg-white/85 p-4 lg:w-72 dark:border-slate-800 dark:bg-slate-950/80">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-500 dark:text-slate-400">极难推图打卡进度</span>
              <span className="font-mono text-rose-600 dark:text-rose-400">
                {completedCount} / {visibleAllChapters.length} ({progressPct}%)
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              勾选左侧圆圈即可本地记录通关进度，支持在「手帐」页导出备份。
            </p>
          </div>
        </div>

        {/* 4 条超难建队铁律 */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MADDENING_IRON_RULES.map((rule, idx) => (
            <div
              key={rule.title}
              className="rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 dark:border-slate-800/80 dark:bg-slate-950/60"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-[10px]">
                  {idx + 1}
                </span>
                <span className="truncate">{rule.title}</span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                {rule.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 专栏三大 Tab 切换 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {(
            [
              ['chapters', '全章推进清单 (序~26章)', Compass],
              ['roster', '12 人成型阵容 & 四大轮椅体系', Users],
              ['skills', '必继承特技 SP 优先级', Zap],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                tab === id
                  ? 'bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {tab === 'roster' && (
          <button
            type="button"
            onClick={handleImportPreset}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-blue-500"
          >
            <DownloadCloud className="h-4 w-4" />
            <span>一键导入 12 人阵容到我的手帐</span>
          </button>
        )}
      </div>

      {importNotice && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
          <span>✅ {importNotice}</span>
          <Link to={lp('/tools')} className="font-bold underline">
            前往周目手帐查看 →
          </Link>
        </div>
      )}

      {/* ================= TAB 1: 全章推进清单 ================= */}
      {tab === 'chapters' && (
        <div className="space-y-4">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜章节、角色、纹章士或关键词（如 断戒 / 再移动 / 宝箱 / 跳关 / 古井）…"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs outline-none focus:border-rose-500 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <select
                value={minDiff}
                onChange={(e) => setMinDiff(Number(e.target.value))}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium outline-none dark:border-slate-700 dark:bg-slate-950"
              >
                <option value={1}>全部难度 (1★–5★)</option>
                <option value={3}>较难及以上 (3★–5★)</option>
                <option value={4}>高压 + 极难 (4★–5★)</option>
                <option value={5}>仅看极难卡点 (5★)</option>
              </select>

              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={hideDone}
                  onChange={(e) => setHideDone(e.target.checked)}
                  className="rounded border-slate-300 text-rose-600"
                />
                <span>隐藏已通关</span>
              </label>

              <span className="text-xs text-slate-500">共 {filteredChapters.length} 关</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PHASE_FILTERS.map((pf) => (
                <button
                  key={pf.id}
                  type="button"
                  onClick={() => setPhase(pf.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    phase === pf.id
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {pf.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3.5">
            {filteredChapters.map((ch) => {
              const done = completedSet.has(ch.id);
              return (
                <article
                  key={ch.id}
                  className={`rounded-2xl border p-4 transition sm:p-5 ${
                    done
                      ? 'border-emerald-500/35 bg-emerald-500/5 opacity-85'
                      : 'border-slate-200 bg-white hover:border-rose-500/35 dark:border-slate-800 dark:bg-slate-900/70'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleCompletedChapter(ch.id)}
                      className={`mt-0.5 shrink-0 transition ${
                        done
                          ? 'text-emerald-500'
                          : 'text-slate-300 hover:text-emerald-500 dark:text-slate-600'
                      }`}
                      title={done ? '取消已通关标记' : '标记为已通关'}
                    >
                      {done ? (
                        <CheckCircle2 className="h-6 w-6" />
                      ) : (
                        <Circle className="h-6 w-6" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1 space-y-3">
                      {/* 章节标题 + 难度 + 目标等级 + 出击人数 */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-xs font-bold text-white dark:bg-slate-100 dark:text-slate-900">
                            {ch.code}
                          </span>
                          <h2
                            className={`text-base font-extrabold ${
                              done ? 'line-through opacity-70' : ''
                            }`}
                          >
                            {ch.title}
                          </h2>
                          {ch.isDlc && (
                            <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-bold text-violet-600 dark:text-violet-300">
                              DLC
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                          <span
                            className={`rounded-lg px-2 py-0.5 ${DIFF_STYLE[ch.difficulty]}`}
                          >
                            难度 {'★'.repeat(ch.difficulty)}
                            {'☆'.repeat(5 - ch.difficulty)} · {ch.difficultyLabel}
                          </span>
                          <span className="rounded-lg bg-blue-500/12 px-2 py-0.5 text-blue-700 dark:text-blue-300">
                            目标等级：{ch.targetLevel}
                          </span>
                          <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            出击 {ch.deployLimit} 人
                          </span>
                        </div>
                      </div>

                      {/* 新加入角色 & 新解锁纹章士 */}
                      {(ch.joins?.length || ch.emblemsUnlocked?.length) && (
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          {ch.joins && ch.joins.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                ＋入队：
                              </span>
                              {ch.joins.map((pid) => {
                                const unit = characterById.get(pid);
                                if (!unit) return null;
                                return (
                                  <Link
                                    key={pid}
                                    to={lp(`/character/${unit.slug}`)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                                  >
                                    <Avatar
                                      src={unit.portrait}
                                      name={charName(unit)}
                                      faction={unit.faction}
                                      size="xs"
                                      rounded="full"
                                    />
                                    <span>{charName(unit)}</span>
                                  </Link>
                                );
                              })}
                            </div>
                          )}

                          {ch.emblemsUnlocked && ch.emblemsUnlocked.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                                💍 纹章士：
                              </span>
                              {ch.emblemsUnlocked.map((gid) => {
                                const em = emblemById.get(gid);
                                if (!em) return null;
                                return (
                                  <Link
                                    key={gid}
                                    to={lp(`/emblem/${em.slug}`)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-rose-500/10 px-2 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                                  >
                                    <Avatar
                                      src={em.icon}
                                      name={emblemName(em)}
                                      size="xs"
                                      rounded="full"
                                    />
                                    <span>{emblemName(em)}</span>
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {/* 建议上场核心角色 */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-slate-400">
                          建议上场核心：
                        </span>
                        {ch.recommendedUnitIds.map((pid) => {
                          const unit = characterById.get(pid);
                          if (!unit) return null;
                          const inMyRoster = state.rosterCharacterIds.includes(pid);
                          return (
                            <Link
                              key={pid}
                              to={lp(`/character/${unit.slug}`)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-medium transition ${
                                inMyRoster
                                  ? 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                              }`}
                            >
                              <Avatar
                                src={unit.portrait}
                                name={charName(unit)}
                                faction={unit.faction}
                                size="xs"
                                rounded="full"
                              />
                              <span>{charName(unit)}</span>
                            </Link>
                          );
                        })}
                      </div>

                      {/* 本章轮椅核心目标 */}
                      <ul className="space-y-1.5 rounded-xl bg-slate-50/90 p-3.5 text-xs leading-relaxed text-slate-700 dark:bg-slate-950/70 dark:text-slate-200">
                        {ch.objectives.map((obj, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-rose-500/15 font-mono text-[10px] font-bold text-rose-600 dark:text-rose-400">
                              {idx + 1}
                            </span>
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>

                      {/* 索拉涅尔整备节点 */}
                      {ch.somnielPrep && (
                        <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                          <span>
                            <strong>索拉涅尔整备：</strong>
                            {ch.somnielPrep}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 2: 12人阵容 & 四大轮椅体系 ================= */}
      {tab === 'roster' && (
        <div className="space-y-6">
          {/* 四大轮椅实战体系 */}
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Shield className="h-5 w-5 text-rose-500" />
              <span>四大核心轮椅体系（掌握任意 2 套即可轻松平推超难）</span>
            </h2>
            <div className="grid gap-4 lg:grid-cols-2">
              {MADDENING_SYNERGIES.map((syn) => (
                <div
                  key={syn.id}
                  className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold">{syn.title}</h3>
                    <span className="rounded-full bg-rose-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-300">
                      {syn.tag}
                    </span>
                  </div>
                  <div className="rounded-xl bg-blue-500/8 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300">
                    核心组件：{syn.coreCombo}
                  </div>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {syn.steps.map((st, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono font-bold text-rose-500">{idx + 1}.</span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* 12人黄金成型阵容 */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Award className="h-5 w-5 text-amber-500" />
                <span>12 人黄金毕业阵容模板（本篇 0 DLC 即可完整成型）</span>
              </h2>
              <span className="text-xs text-slate-500">
                终盘 14 人出击位余下 2 席可补安巴 / 史塔卢克 / 莫布 / 尤娜卡或 DLC 爱尔
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {MADDENING_ROSTER_PRESET.map((p) => {
                const ch = characterById.get(p.characterId);
                const cls = classById.get(p.targetClassId);
                const em = emblemById.get(p.emblemId);
                if (!ch) return null;
                const skList = p.inheritSkillIds
                  .map((sid) => inheritableSkills.find((s) => s.id === sid))
                  .filter((s): s is NonNullable<typeof s> => Boolean(s));
                const spSum = skList.reduce((acc, s) => acc + s.spCost, 0);

                return (
                  <div
                    key={p.characterId}
                    className="flex flex-col justify-between space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          to={lp(`/character/${ch.slug}`)}
                          className="flex items-center gap-3 group"
                        >
                          <Avatar
                            src={ch.portrait}
                            name={charName(ch)}
                            faction={ch.faction}
                            size="lg"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-base font-extrabold group-hover:text-blue-600">
                                {charName(ch)}
                              </span>
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${ROLE_BADGE[p.role]}`}
                              >
                                {p.role}
                              </span>
                            </div>
                            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              目标职业：
                              <strong className="text-slate-800 dark:text-slate-200">
                                {cls ? className_(cls) : p.targetClassId}
                              </strong>
                              {p.altClasses && p.altClasses.length > 0 && (
                                <span className="ml-1 opacity-75">
                                  （备选：{p.altClasses.join('/')}）
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>

                        {em && (
                          <Link
                            to={lp(`/emblem/${em.slug}`)}
                            className="flex shrink-0 flex-col items-center gap-1 rounded-xl border border-rose-500/20 bg-rose-500/8 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-500/15 dark:text-rose-300"
                          >
                            <Avatar src={em.icon} name={emblemName(em)} size="xs" rounded="full" />
                            <span>{emblemName(em)}</span>
                          </Link>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="text-[11px] font-semibold text-slate-400">继承特技：</span>
                        {skList.map((sk) => (
                          <span
                            key={sk.id}
                            className="rounded-lg bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300"
                          >
                            {sk.name} ({sk.spCost} SP)
                          </span>
                        ))}
                        <span className="font-mono text-[11px] text-slate-400">
                          合计 {spSum} SP
                        </span>
                      </div>

                      <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-950/80 dark:text-slate-300">
                        <strong className="text-slate-800 dark:text-slate-200">武器/刻印：</strong>
                        {p.engravedWeaponNote}
                      </div>

                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {p.summary}
                      </p>
                    </div>

                    {p.altEmblems && p.altEmblems.length > 0 && (
                      <div className="border-t border-slate-100 pt-2 text-[11px] text-slate-400 dark:border-slate-800">
                        备选纹章士：{p.altEmblems.join(' / ')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ================= TAB 3: 必继承特技 SP 优先级 ================= */}
      {tab === 'skills' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              全部 SP 消耗与牵绊解锁等级均已按游戏解包数据精确核对，点击技能名可直接去特技库检索。
            </p>
            <Link
              to={lp('/skill')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>打开完整 334 条可继承特技筛选器 →</span>
            </Link>
          </div>

          {(['T0 必学', 'T1 核心', 'DLC 逃课'] as const).map((tierName) => {
            const list = visibleSpList.filter((x) => x.tier === tierName);
            if (list.length === 0) return null;
            return (
              <section
                key={tierName}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold dark:border-slate-800 dark:bg-slate-950/60">
                  {tierName}
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {list.map((item) => (
                    <div
                      key={item.skillId}
                      className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={lp(`/skill?q=${encodeURIComponent(item.skillName.split(' ')[0])}`)}
                            className="text-sm font-bold hover:text-blue-600 dark:hover:text-blue-400"
                          >
                            {item.skillName}
                          </Link>
                          <span className="rounded bg-blue-500/12 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:text-blue-300">
                            {item.emblemName} · 牵绊 Lv.{item.unlockLevel}
                          </span>
                          <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
                            {item.spCost} SP
                          </span>
                          {item.isDlc && (
                            <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-bold text-violet-600 dark:text-violet-300">
                              DLC
                            </span>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {item.reason}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
