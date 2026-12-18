import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Sparkles, Zap } from 'lucide-react';
import { emblemById, emblemBySlug } from '../data';
import { useI18n } from '../i18n';
import { Avatar } from '../components/Avatar';

export function EmblemDetailPage() {
  const { id = '' } = useParams();
  const { t, lp, emblemName, weaponLabel } = useI18n();
  const em = emblemBySlug.get(id) || emblemById.get(id);

  if (!em) {
    return (
      <div className="space-y-4 py-12 text-center">
        <p className="text-slate-500">未找到该纹章士。</p>
        <Link to={lp('/emblem')} className="text-sm font-semibold text-blue-600 hover:underline">
          ← 返回纹章士图鉴
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to={lp('/emblem')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{t('common.back')}</span>
      </Link>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar src={em.icon} name={emblemName(em)} size="xl" rounded="full" />
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold">{emblemName(em)}</h1>
              <span className="text-sm text-slate-400">
                {em.nameEn} / {em.nameJa}
              </span>
              {em.isDlc && (
                <span className="rounded-md bg-violet-500/15 px-2 py-0.5 text-xs font-semibold text-violet-600 dark:text-violet-300">
                  DLC 手镯
                </span>
              )}
            </div>
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{em.ringName}</p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {em.description.replace(/\n/g, ' ')}
            </p>
            {em.engageAttack && (
              <div className="rounded-xl border border-rose-500/20 bg-rose-500/8 px-3.5 py-2.5 text-xs">
                <span className="font-bold text-rose-600 dark:text-rose-400">
                  {t('emblem.engageAttack')}【{em.engageAttack.name}】：
                </span>
                <span>{em.engageAttack.text.replace(/\n/g, ' ')}</span>
              </div>
            )}
          </div>
        </div>

        {em.engraving && (
          <div className="mt-5 rounded-2xl border border-blue-500/20 bg-blue-500/6 p-4">
            <div className="text-xs font-bold text-blue-700 dark:text-blue-300">
              {t('emblem.engraving')}：{em.engraving.name}
            </div>
            <div className="mt-2 grid grid-cols-6 gap-2 text-center text-xs">
              {(
                [
                  ['威力', em.engraving.mt, false],
                  ['重量', em.engraving.wt, true],
                  ['命中', em.engraving.hit, false],
                  ['必杀', em.engraving.crit, false],
                  ['回避', em.engraving.avo, false],
                  ['必避', em.engraving.ddg, false],
                ] as const
              ).map(([label, val, inv]) => {
                const good = inv ? val < 0 : val > 0;
                const bad = inv ? val > 0 : val < 0;
                return (
                  <div key={label} className="rounded-xl bg-white/80 py-2 dark:bg-slate-950/70">
                    <div className="text-[10px] text-slate-400">{label}</div>
                    <div
                      className={`font-mono font-bold ${
                        good
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : bad
                            ? 'text-rose-500'
                            : 'text-slate-400'
                      }`}
                    >
                      {val > 0 ? `+${val}` : val}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 可继承特技汇总 */}
      <section className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Zap className="h-4 w-4 text-amber-500" />
          <span>
            {t('emblem.inheritable')} ({em.inheritableSkills.length})
          </span>
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {em.inheritableSkills.map((sk) => (
            <div
              key={`${sk.id}-${sk.unlockLevel}`}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/70"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">{sk.name}</span>
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="rounded bg-blue-500/12 px-1.5 py-0.5 font-medium text-blue-600 dark:text-blue-300">
                    牵绊 Lv.{sk.unlockLevel}
                  </span>
                  <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono font-bold text-amber-700 dark:text-amber-300">
                    {sk.spCost ?? 0} SP
                  </span>
                </div>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {sk.text.replace(/\n/g, ' ')}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 牵绊等级 Lv1-20 完整解锁轴 */}
      <section className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Sparkles className="h-4 w-4 text-blue-500" />
          <span>{t('emblem.bondTimeline')}</span>
        </h2>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {em.bondUnlocks.map((u) => (
            <div key={u.level} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start">
              <div className="w-20 shrink-0 text-xs font-bold text-blue-600 dark:text-blue-400">
                Lv.{u.level}
              </div>
              <div className="flex flex-1 flex-wrap gap-1.5 text-xs">
                {u.engageWeapons.map((w) => (
                  <span
                    key={w.id}
                    className="rounded-lg bg-rose-500/12 px-2 py-0.5 font-semibold text-rose-700 dark:text-rose-300"
                  >
                    ⚔️ 结合武器：{w.name}
                  </span>
                ))}
                {u.proficiencies.map((p) => (
                  <span
                    key={p}
                    className="rounded-lg bg-emerald-500/12 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300"
                  >
                    📜 素质：{weaponLabel(p)}
                  </span>
                ))}
                {u.syncSkills.map((s) => (
                  <span
                    key={`syn-${s.id}`}
                    className="rounded-lg bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    title={s.text}
                  >
                    同步：{s.name}
                  </span>
                ))}
                {u.engageSkills.map((s) => (
                  <span
                    key={`eng-${s.id}`}
                    className="rounded-lg bg-purple-500/12 px-2 py-0.5 text-purple-700 dark:text-purple-300"
                    title={s.text}
                  >
                    结合：{s.name}
                  </span>
                ))}
                {u.inheritableSkills.map((s) => (
                  <span
                    key={`inh-${s.id}`}
                    className="rounded-lg bg-amber-500/12 px-2 py-0.5 text-amber-700 dark:text-amber-300"
                    title={s.text}
                  >
                    可继承：{s.name} ({s.spCost}SP)
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
