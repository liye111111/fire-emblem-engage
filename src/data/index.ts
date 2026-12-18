import charactersRaw from './characters.json';
import classesRaw from './classes.json';
import emblemsRaw from './emblems.json';
import bondRingsRaw from './bond-rings.json';
import giftsRaw from './gifts.json';
import itemsRaw from './items.json';
import skillsRaw from './skills.json';
import somnielRaw from './somniel.json';
import type {
  BondRing,
  Character,
  Emblem,
  GameClass,
  Gift,
  Item,
  SkillEntry,
  SomnielData,
} from '../types/schema';

export const characters = charactersRaw as Character[];
export const gameClasses = classesRaw as GameClass[];
export const emblems = emblemsRaw as Emblem[];
export const bondRings = bondRingsRaw as BondRing[];
export const gifts = giftsRaw as Gift[];
export const items = itemsRaw as Item[];
export const skills = skillsRaw as SkillEntry[];
export const somniel = somnielRaw as SomnielData;

export const characterById = new Map<string, Character>(characters.map((c) => [c.id, c]));
export const characterBySlug = new Map<string, Character>(characters.map((c) => [c.slug, c]));
export const classById = new Map<string, GameClass>(gameClasses.map((c) => [c.id, c]));
export const emblemById = new Map<string, Emblem>(emblems.map((e) => [e.id, e]));
export const emblemBySlug = new Map<string, Emblem>(emblems.map((e) => [e.slug, e]));
export const giftById = new Map<string, Gift>(gifts.map((g) => [g.id, g]));
export const itemById = new Map<string, Item>(items.map((i) => [i.id, i]));

/** 19 枚主纹章士/手镯（过滤掉子形态艾夫拉姆/帝弥托利/库罗德/鲁弗莱，用于在列表主视图展示） */
const SUB_EMBLEM_IDS = new Set([
  'GID_エフラム',
  'GID_ディミトリ',
  'GID_クロード',
  'GID_ルフレ',
]);

export const primaryEmblems = emblems.filter((e) => !SUB_EMBLEM_IDS.has(e.id));

/** 全部带有纹章刻印的纹章士（19 组） */
export const engravingEmblems = primaryEmblems.filter((e) => Boolean(e.engraving));

/** 仅带专属特技的 S 级牵绊戒指 */
export const skillBondRings = bondRings.filter((r) => Boolean(r.skill));

/** 仅可继承特技列表（按 SP 升序） */
export const inheritableSkills = skills
  .filter((s) => s.sourceType === '纹章士可继承')
  .sort((a, b) => a.spCost - b.spCost || a.name.localeCompare(b.name, 'zh-Hans-CN'));
