import { pinyin } from 'pinyin-pro';
import {
  bondRings,
  characters,
  classById,
  gameClasses,
  gifts,
  items,
  primaryEmblems,
  skills,
} from '../data';
import { localizePath, type Locale } from '../i18n/locale';
import { translate } from '../i18n/messages';
import {
  getBondRingName,
  getCharName,
  getClassName,
  getEmblemName,
  getFactionLabel,
  getGiftName,
  getItemName,
  getSkillName,
  getStyleLabel,
} from '../i18n/glossary';

export type SearchResultType =
  | 'character'
  | 'emblem'
  | 'ring'
  | 'skill'
  | 'gift'
  | 'class'
  | 'item';

export interface SearchDocument {
  id: string;
  type: SearchResultType;
  typeLabel: string;
  title: string;
  subtitle: string;
  to: string;
  isDlc?: boolean;
  haystack: string;
}

const haystackCache = new Map<string, string>();

export function buildHaystack(parts: (string | undefined)[]): string {
  const joined = parts.filter(Boolean).join(' ');
  const cached = haystackCache.get(joined);
  if (cached !== undefined) return cached;

  const lower = joined.toLowerCase();
  const hasZh = /[\u4e00-\u9fff]/.test(joined);
  let value = lower;
  if (hasZh) {
    const sample = joined.length > 140 ? joined.slice(0, 140) : joined;
    const fullPinyin = pinyin(sample, { toneType: 'none', nonZh: 'consecutive' })
      .replace(/\s+/g, '')
      .toLowerCase();
    const initials = pinyin(sample, { pattern: 'first', toneType: 'none', nonZh: 'consecutive' })
      .replace(/\s+/g, '')
      .toLowerCase();
    value = `${lower} ${fullPinyin} ${initials}`;
  }
  if (haystackCache.size > 6000) haystackCache.clear();
  haystackCache.set(joined, value);
  return value;
}

export function matchesQuery(query: string, fields: (string | undefined)[]): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;
  const hay = buildHaystack(fields);
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  return tokens.every((t) => hay.includes(t));
}

const cachedIndexByLocale = new Map<Locale, SearchDocument[]>();

export function getSearchIndex(locale: Locale = 'zh'): SearchDocument[] {
  const cached = cachedIndexByLocale.get(locale);
  if (cached) return cached;

  const docs: SearchDocument[] = [];

  for (const c of characters) {
    const cls = classById.get(c.initialClassId);
    docs.push({
      id: `char:${c.id}`,
      type: 'character',
      typeLabel: translate(locale, 'search.type.character'),
      title: getCharName(c, locale),
      subtitle: [
        getFactionLabel(c.faction, locale),
        cls ? getClassName(cls, locale) : undefined,
        `${c.growthTotal}%`,
        c.personalSkill?.name,
      ]
        .filter(Boolean)
        .join(' · '),
      to: localizePath(`/character/${c.slug}`, locale),
      isDlc: c.isDlc,
      haystack: buildHaystack([
        c.name,
        c.nameJa,
        c.nameEn,
        c.slug,
        ...c.aliases,
        c.faction,
        getFactionLabel(c.faction, 'en'),
        c.personalSkill?.name,
        cls?.name,
        cls?.nameEn,
      ]),
    });
  }

  for (const em of primaryEmblems) {
    docs.push({
      id: `emblem:${em.id}`,
      type: 'emblem',
      typeLabel: translate(locale, 'search.type.emblem'),
      title: getEmblemName(em, locale),
      subtitle: [
        em.ringName,
        em.engraving ? `刻印：${em.engraving.name}` : undefined,
        em.engageAttack?.name,
      ]
        .filter(Boolean)
        .join(' · '),
      to: localizePath(`/emblem/${em.slug}`, locale),
      isDlc: em.isDlc,
      haystack: buildHaystack([
        em.name,
        em.nameJa,
        em.nameEn,
        em.slug,
        em.ringName,
        em.engraving?.name,
        em.engageAttack?.name,
      ]),
    });
  }

  for (const r of bondRings) {
    docs.push({
      id: `ring:${r.id}`,
      type: 'ring',
      typeLabel: translate(locale, 'search.type.ring'),
      title: `${getBondRingName(r, locale)} (${r.rank})`,
      subtitle: [r.emblemName, r.skill?.name].filter(Boolean).join(' · '),
      to: localizePath(`/emblem?tab=rings&q=${encodeURIComponent(getBondRingName(r, locale))}`, locale),
      haystack: buildHaystack([
        r.name,
        r.nameJa,
        r.nameEn,
        r.emblemName,
        r.skill?.name,
        r.skill?.text,
      ]),
    });
  }

  const seenSkillIds = new Set<string>();
  for (const sk of skills) {
    const dedupeKey = `${sk.id}:${sk.sourceType}`;
    if (seenSkillIds.has(dedupeKey)) continue;
    seenSkillIds.add(dedupeKey);
    docs.push({
      id: `skill:${dedupeKey}`,
      type: 'skill',
      typeLabel: translate(locale, 'search.type.skill'),
      title: getSkillName(sk, locale),
      subtitle: `${sk.sourceType} · ${sk.sourceName}${sk.spCost > 0 ? ` · ${sk.spCost} SP` : ''}`,
      to: localizePath(`/skill?q=${encodeURIComponent(getSkillName(sk, locale))}`, locale),
      isDlc: sk.isDlc,
      haystack: buildHaystack([
        sk.name,
        sk.nameJa,
        sk.nameEn,
        sk.text,
        sk.sourceName,
        sk.sourceType,
      ]),
    });
  }

  for (const g of gifts) {
    docs.push({
      id: `gift:${g.id}`,
      type: 'gift',
      typeLabel: translate(locale, 'search.type.gift'),
      title: getGiftName(g, locale),
      subtitle: `${g.price > 0 ? `${g.price}G` : translate(locale, 'common.notForSale')} · 👍 ${g.likedByIds.length} / 👎 ${g.dislikedByIds.length}`,
      to: localizePath(`/gift?q=${encodeURIComponent(getGiftName(g, locale))}`, locale),
      haystack: buildHaystack([g.name, g.nameJa, g.nameEn, ...g.aliases, g.description]),
    });
  }

  for (const cls of gameClasses) {
    docs.push({
      id: `class:${cls.id}`,
      type: 'class',
      typeLabel: translate(locale, 'search.type.class'),
      title: getClassName(cls, locale),
      subtitle: [
        getStyleLabel(cls.battleStyle, locale),
        `Mov ${cls.move}`,
        cls.classSkill?.name,
      ]
        .filter(Boolean)
        .join(' · '),
      to: localizePath(`/class?q=${encodeURIComponent(getClassName(cls, locale))}`, locale),
      isDlc: cls.isDlc,
      haystack: buildHaystack([
        cls.name,
        cls.nameJa,
        cls.nameEn,
        cls.battleStyle,
        getStyleLabel(cls.battleStyle, 'en'),
        cls.classSkill?.name,
      ]),
    });
  }

  for (const it of items) {
    if (it.category === '礼物') continue;
    docs.push({
      id: `item:${it.id}`,
      type: 'item',
      typeLabel: translate(locale, 'search.type.item'),
      title: getItemName(it, locale),
      subtitle: [
        it.subCategory || it.category,
        it.rank ? `[${it.rank}]` : undefined,
        typeof it.mt === 'number' ? `威${it.mt} 命${it.hit ?? 0}` : it.effect.slice(0, 36),
      ]
        .filter(Boolean)
        .join(' · '),
      to: localizePath(`/item?q=${encodeURIComponent(getItemName(it, locale))}`, locale),
      haystack: buildHaystack([
        it.name,
        it.nameJa,
        it.nameEn,
        it.category,
        it.subCategory,
        it.effect,
      ]),
    });
  }

  cachedIndexByLocale.set(locale, docs);
  return docs;
}

export function searchAll(
  query: string,
  opts: { limit?: number; locale?: Locale; includeDlc?: boolean } = {},
): SearchDocument[] {
  const { limit = 24, locale = 'zh', includeDlc = true } = opts;
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const index = getSearchIndex(locale);
  const matched = index.filter((doc) => {
    if (!includeDlc && doc.isDlc) return false;
    return tokens.every((t) => doc.haystack.includes(t));
  });
  return matched.slice(0, limit);
}
