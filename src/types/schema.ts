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
}
