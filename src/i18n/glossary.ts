import glossaryRaw from './glossary.json';
import type { Locale } from './locale';

type BiText = { ja?: string; en?: string };

interface GlossaryShape {
  characters: Record<string, BiText>;
  classes: Record<string, BiText>;
  emblems: Record<string, BiText>;
  gifts: Record<string, BiText>;
  items: Record<string, BiText>;
  skills: Record<string, BiText>;
  bondRings: Record<string, BiText>;
  dishes: Record<string, BiText>;
}

const G = glossaryRaw as GlossaryShape;

const FACTION_LABELS: Record<string, Record<Locale, string>> = {
  里特司: { zh: '里特司', ja: 'リトス', en: 'Lythos' },
  费列聂: { zh: '费列聂', ja: 'フィレネ', en: 'Firene' },
  布罗帝亚: { zh: '布罗帝亚', ja: 'ブロディア', en: 'Brodia' },
  伊尔席翁: { zh: '伊尔席翁', ja: 'イルシオン', en: 'Elusia' },
  索尔姆: { zh: '索尔姆', ja: 'ソルム', en: 'Solm' },
  格拉多伦: { zh: '格拉多伦', ja: 'グラドロン', en: 'Gradlon' },
  邪龙之章: { zh: '邪龙之章 (DLC)', ja: '邪竜の章 (DLC)', en: 'Fell Xenologue' },
};

const STYLE_LABELS: Record<string, Record<Locale, string>> = {
  龙族: { zh: '龙族', ja: '竜族', en: 'Dragon' },
  连携: { zh: '连携', ja: '連携', en: 'Backup' },
  骑马: { zh: '骑马', ja: '騎馬', en: 'Cavalry' },
  隐秘: { zh: '隐秘', ja: '隠密', en: 'Covert' },
  重装: { zh: '重装', ja: '重装', en: 'Armored' },
  飞行: { zh: '飞行', ja: '飛行', en: 'Flying' },
  魔道: { zh: '魔道', ja: '魔道', en: 'Mystical' },
  气功: { zh: '气功', ja: '気功', en: 'Qi Adept' },
};

const WEAPON_LABELS: Record<string, Record<Locale, string>> = {
  剑: { zh: '剑', ja: '剣', en: 'Sword' },
  枪: { zh: '枪', ja: '槍', en: 'Lance' },
  斧: { zh: '斧', ja: '斧', en: 'Axe' },
  弓: { zh: '弓', ja: '弓', en: 'Bow' },
  短剑: { zh: '短剑', ja: '短剣', en: 'Knife' },
  魔法: { zh: '魔法', ja: '魔道書', en: 'Tome' },
  杖: { zh: '杖', ja: '杖', en: 'Staff' },
  体术: { zh: '体术', ja: '体術', en: 'Arts' },
  特殊: { zh: '特殊', ja: '特殊', en: 'Special' },
};

const STAT_LABELS: Record<string, Record<Locale, string>> = {
  hp: { zh: 'HP', ja: 'HP', en: 'HP' },
  str: { zh: '力量', ja: '力', en: 'Str' },
  mag: { zh: '魔力', ja: '魔力', en: 'Mag' },
  dex: { zh: '技巧', ja: '技', en: 'Dex' },
  spd: { zh: '速度', ja: '速さ', en: 'Spd' },
  def: { zh: '防守', ja: '守備', en: 'Def' },
  res: { zh: '魔防', ja: '魔防', en: 'Res' },
  lck: { zh: '幸运', ja: '幸運', en: 'Lck' },
  bld: { zh: '体格', ja: '体格', en: 'Bld' },
  mov: { zh: '移动', ja: '移動', en: 'Mov' },
};

const TIER_LABELS: Record<string, Record<Locale, string>> = {
  基础: { zh: '基础', ja: '基本', en: 'Base' },
  高级: { zh: '高级', ja: '上級', en: 'Advanced' },
  特殊: { zh: '特殊', ja: '特殊', en: 'Special' },
};

function pickName(
  entity: { id: string; name: string; nameJa?: string; nameEn?: string } | undefined,
  table: Record<string, BiText>,
  locale: Locale,
  fallback = '',
): string {
  if (!entity) return fallback;
  if (locale === 'zh') return entity.name;
  const g = table[entity.id];
  if (locale === 'ja') return entity.nameJa || g?.ja || entity.name;
  return entity.nameEn || g?.en || entity.name;
}

export const getCharName = (
  c: { id: string; name: string; nameJa?: string; nameEn?: string } | undefined,
  locale: Locale,
  fb = '',
) => pickName(c, G.characters, locale, fb);

export const getClassName = (
  c: { id: string; name: string; nameJa?: string; nameEn?: string } | undefined,
  locale: Locale,
  fb = '',
) => pickName(c, G.classes, locale, fb);

export const getEmblemName = (
  e: { id: string; name: string; nameJa?: string; nameEn?: string } | undefined,
  locale: Locale,
  fb = '',
) => pickName(e, G.emblems, locale, fb);

export const getGiftName = (
  g: { id: string; name: string; nameJa?: string; nameEn?: string } | undefined,
  locale: Locale,
  fb = '',
) => pickName(g, G.gifts, locale, fb);

export const getItemName = (
  i: { id: string; name: string; nameJa?: string; nameEn?: string } | undefined,
  locale: Locale,
  fb = '',
) => pickName(i, G.items, locale, fb);

export const getSkillName = (
  s: { id: string; name: string; nameJa?: string; nameEn?: string } | undefined,
  locale: Locale,
  fb = '',
) => pickName(s, G.skills, locale, fb);

export const getBondRingName = (
  r: { id: string; name: string; nameJa?: string; nameEn?: string } | undefined,
  locale: Locale,
  fb = '',
) => pickName(r, G.bondRings, locale, fb);

export const getFactionLabel = (f: string, locale: Locale) => FACTION_LABELS[f]?.[locale] ?? f;
export const getStyleLabel = (s: string, locale: Locale) => STYLE_LABELS[s]?.[locale] ?? s;
export const getWeaponLabel = (w: string, locale: Locale) => WEAPON_LABELS[w]?.[locale] ?? w;
export const getStatLabel = (k: string, locale: Locale) => STAT_LABELS[k]?.[locale] ?? k;
export const getTierLabel = (t: string, locale: Locale) => TIER_LABELS[t]?.[locale] ?? t;
