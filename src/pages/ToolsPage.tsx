import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { characterById, classById, emblemById, inheritableSkills } from '../data';
import { useI18n } from '../i18n';
import { useAppState } from '../context/AppStateContext';
import { Avatar } from '../components/Avatar';

export function ToolsPage() {
  const { t, lp, charName, className_, emblemName } = useI18n();
  const { state, exportJson, importJson, resetAll } = useAppState();
  const fileRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<string>('');

  const rosterUnits = state.rosterCharacterIds
    .map((id) => characterById.get(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const bagTotal = Object.values(state.bagCounts).reduce((a, b) => a + b, 0);

  const handleExport = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fe-engage-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('已导出 JSON 备份文件。');
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const res = importJson(text);
    setNotice(res.ok ? '备份已成功导入！' : `导入失败：${res.error}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{t('tools.title')}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('tools.subtitle')}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="text-xs text-slate-500">主力阵容人数</div>
          <div className="mt-1 text-2xl font-extrabold text-blue-600 dark:text-blue-400">
            {rosterUnits.length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="text-xs text-slate-500">背包礼物总数</div>
          <div className="mt-1 text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            {bagTotal}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="text-xs text-slate-500">已收集 S 级牵绊戒指</div>
          <div className="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
            {state.collectedBondRingIds.length}
          </div>
        </div>
      </div>

      {/* 主力配装总览 */}
      <section className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Sparkles className="h-4 w-4 text-blue-500" />
          <span>主力配装总览（点击进入单人编辑）</span>
        </h2>

        {rosterUnits.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">{t('home.rosterEmpty')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                  <th className="py-2">角色</th>
                  <th className="py-2">目标职业</th>
                  <th className="py-2">绑定纹章士</th>
                  <th className="py-2">计划继承特技</th>
                  <th className="py-2">SP 合计</th>
                  <th className="py-2">备注</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {rosterUnits.map((ch) => {
                  const plan = state.unitPlans[ch.id] || {};
                  const cls = classById.get(plan.targetClassId || ch.initialClassId);
                  const em = plan.emblemId ? emblemById.get(plan.emblemId) : undefined;
                  const skObjs = (plan.inheritSkillIds || [])
                    .map((sid) => inheritableSkills.find((s) => s.id === sid))
                    .filter((s): s is NonNullable<typeof s> => Boolean(s));
                  const spTotal = skObjs.reduce((acc, s) => acc + s.spCost, 0);

                  return (
                    <tr key={ch.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="py-2.5">
                        <Link
                          to={lp(`/character/${ch.slug}`)}
                          className="inline-flex items-center gap-2 font-bold hover:text-blue-600"
                        >
                          <Avatar src={ch.portrait} name={charName(ch)} faction={ch.faction} size="xs" />
                          <span>{charName(ch)}</span>
                        </Link>
                      </td>
                      <td className="py-2.5">{cls ? className_(cls) : '—'}</td>
                      <td className="py-2.5 font-medium text-rose-600 dark:text-rose-400">
                        {em ? emblemName(em) : '—'}
                      </td>
                      <td className="py-2.5">
                        {skObjs.length ? skObjs.map((s) => s.name).join(' / ') : '—'}
                      </td>
                      <td className="py-2.5 font-mono font-semibold text-amber-600 dark:text-amber-400">
                        {spTotal > 0 ? `${spTotal} SP` : '—'}
                      </td>
                      <td className="max-w-[200px] truncate py-2.5 text-slate-500">
                        {plan.note || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 导入/导出/重置 */}
      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{t('tools.export')}</span>
        </button>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>{t('tools.import')}</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => handleImportFile(e.target.files?.[0])}
        />

        <button
          type="button"
          onClick={() => {
            if (window.confirm('确认重置所有本地周目记录吗？')) {
              resetAll();
              setNotice('已重置为默认记录。');
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{t('tools.clear')}</span>
        </button>

        {notice && <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{notice}</span>}
      </section>
    </div>
  );
}
