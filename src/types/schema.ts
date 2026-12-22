/**
 * 火焰纹章 Engage（FE17）纯静态资料站 · 核心数据 Schema
 */

export type StatBlock = {
  hp: number;
  str: number;
  mag: number;
  dex: number;
  spd: number;
  def: number;
  res: number;
  lck: number;
  bld: number;
  mov?: number;
};

export type WeaponType =
  | '剑'
  | '枪'
  | '斧'
  | '弓'
  | '短剑'
  | '魔法'
  | '杖'
  | '体术'
  | '特殊';

export type BattleStyle =
  | '龙族'
  | '连携'
  | '骑马'
  | '隐秘'
  | '重装'
  | '飞行'
  | '魔道'
  | '气功';

export interface NamedEffect {
  id: string;
  name: string;
  text: string;
  spCost?: number;
}

export interface Character {
  id: string;
  slug: string;
  name: string;
  nameJa?: string;
  nameEn?: string;
  aliases: string[];
  faction: string;
  isDlc: boolean;
  gender: '男' | '女' | '自定义';
  birthday?: { month: number; day: number; label: string };
  portrait?: string;
  initialClassId: string;
  initialLevel: number;
  internalLevel: number;
  initialSp: number;
  innateProficiencies: WeaponType[];
  baseOffsets: StatBlock;
  growth: StatBlock;
  growthTotal: number;
  statCapMods: StatBlock;
  personalSkill?: NamedEffect;
  gifts: {
    liked: string[];
    disliked: string[];
  };
  supportIds: string[];
  recommendedClassIds?: string[];
  recommendedEmblemIds?: string[];
  summary?: string;
}

export interface GameClass {
  id: string;
  name: string;
  nameJa?: string;
  nameEn?: string;
  aliases: string[];
  tier: '基础' | '高级' | '特殊';
  isDlc: boolean;
  isUnique: boolean;
  battleStyle: BattleStyle | string;
  move: number;
  maxLevel: number;
  weapons: { type: WeaponType; maxRank: string; isChoice?: boolean }[];
  baseStats: StatBlock;
  growth: StatBlock;
  growthTotal: number;
  statCaps: StatBlock;
  classSkill?: NamedEffect;
  description: string;
}

export interface EmblemBondUnlock {
  level: number;
  inheritableSkills: NamedEffect[];
  syncSkills: NamedEffect[];
  engageSkills: NamedEffect[];
  engageWeapons: { id: string; name: string }[];
  proficiencies: WeaponType[];
}

export interface EmblemEngraving {
  name: string;
  mt: number;
  wt: number;
  hit: number;
  crit: number;
  avo: number;
  ddg: number;
}

export interface Emblem {
  id: string;
  slug: string;
  name: string;
  nameJa?: string;
  nameEn?: string;
  ringName: string;
  isDlc: boolean;
  icon?: string;
  description: string;
  engageAttack?: NamedEffect;
  engraving?: EmblemEngraving;
  inheritableSkills: (NamedEffect & { unlockLevel: number })[];
  bondUnlocks: EmblemBondUnlock[];
  linkedEmblemIds?: string[];
}

export interface BondRing {
  id: string;
  name: string;
  nameJa?: string;
  nameEn?: string;
  emblemId: string;
  emblemName: string;
  rank: 'C' | 'B' | 'A' | 'S';
  stats: Partial<StatBlock>;
  skill?: NamedEffect;
  description: string;
}

export interface Gift {
  id: string;
  name: string;
  nameJa?: string;
  nameEn?: string;
  aliases: string[];
  price: number;
  inFleaMarket: boolean;
  description: string;
  likedByIds: string[];
  dislikedByIds: string[];
}

export type ItemCategory =
  | '武器'
  | '杖'
  | '消耗品'
  | '转职证'
  | '礼物'
  | '素材'
  | '重要道具'
  | '其他';

export interface ForgeStep {
  level: number;
  iron: number;
  steel: number;
  silver: number;
  gold: number;
  mt: number;
  wt: number;
  hit: number;
  crit: number;
}

export interface EvolveOption {
  targetItemId: string;
  targetItemName: string;
  requiredForgeLevel: number;
  iron: number;
  steel: number;
  silver: number;
  gold: number;
}

export interface Item {
  id: string;
  name: string;
  nameJa?: string;
  nameEn?: string;
  aliases: string[];
  category: ItemCategory;
  subCategory?: string;
  rank?: string;
  price: number;
  mt?: number;
  hit?: number;
  crit?: number;
  wt?: number;
  avo?: number;
  ddg?: number;
  range?: string;
  uses?: number;
  effect: string;
  shops?: ('武器店' | '道具店' | '跳蚤市场')[];
  forging?: ForgeStep[];
  evolutions?: EvolveOption[];
}

export interface SkillEntry {
  id: string;
  name: string;
  nameJa?: string;
  nameEn?: string;
  text: string;
  spCost: number;
  sourceType: '个人特技' | '职业特技' | '纹章士可继承' | '纹章士同步/结合' | '牵绊戒指';
  sourceId: string;
  sourceName: string;
  unlockLevel?: number;
  isDlc?: boolean;
}

export interface CountryInvestment {
  id: string;
  name: string;
  levels: {
    level: number;
    cost: number;
    bonusItems: string[];
    bonusOres: { iron: number; steel: number; silver: number; bondFragments: number };
    goldEnemyRate: number;
    expEnemyRate: number;
  }[];
}

export interface CookDish {
  id: string;
  name: string;
  country: string;
  description: string;
  stats: Partial<StatBlock>;
  ingredients: string[];
}

export interface ChefProfile {
  characterId: string;
  characterName: string;
  veryGoodDishes: string[];
  goodDishes: string[];
  likedDishes: string[];
  dislikedDishes: string[];
}

export interface AnimalEntry {
  id: string;
  name: string;
  dropItem: string;
  rare: boolean;
  description: string;
}

export interface SomnielData {
  investments: CountryInvestment[];
  dishes: CookDish[];
  chefs: ChefProfile[];
  animals: AnimalEntry[];
}

export interface UnitPlan {
  targetClassId?: string;
  emblemId?: string;
  inheritSkillIds?: string[];
  engravedWeaponNote?: string;
  note?: string;
}

export interface EngageUserLocalState {
  version: 1;
  includeDlc: boolean;
  rosterCharacterIds: string[];
  unitPlans: Record<string, UnitPlan>;
  bagCounts: Record<string, number>;
  collectedBondRingIds: string[];
  completedChapterIds?: string[];
}

export type ChapterPhase = 'early' | 'mid' | 'late' | 'end' | 'paralogue';

export interface MaddeningChapterGuide {
  id: string;
  code: string; // 如 "序章" / "第10章" / "外传"
  title: string;
  phase: ChapterPhase;
  isDlc?: boolean;
  /** 地图难度 1(轻松) ~ 5(极难高压) */
  difficulty: 1 | 2 | 3 | 4 | 5;
  difficultyLabel: string;
  /** 建议目标等级（明确标注基础级或内部/高级职等级） */
  targetLevel: string;
  /** 出击人数上限 */
  deployLimit: number;
  /** 本章新加入角色 ID */
  joins?: string[];
  /** 本章新解锁/回归纹章士 ID */
  emblemsUnlocked?: string[];
  /** 建议上场的核心角色 ID */
  recommendedUnitIds: string[];
  /** 本章核心轮椅目标与过关打法 */
  objectives: string[];
  /** 索拉涅尔整备与资源节点（可选） */
  somnielPrep?: string;
}

export interface MaddeningUnitPreset {
  characterId: string;
  role: '物理大C' | '魔法大C' | '战略辅助' | '连携/功能';
  targetClassId: string;
  altClasses?: string[];
  emblemId: string;
  altEmblems?: string[];
  inheritSkillIds: string[];
  engravedWeaponNote: string;
  summary: string;
}

export interface MaddeningSynergy {
  id: string;
  title: string;
  tag: string;
  coreCombo: string;
  steps: string[];
}

export interface MaddeningSpPriority {
  tier: 'T0 必学' | 'T1 核心' | 'DLC 逃课';
  skillId: string;
  skillName: string;
  emblemName: string;
  unlockLevel: number;
  spCost: number;
  reason: string;
  isDlc?: boolean;
}
