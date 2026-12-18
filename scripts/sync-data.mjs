#!/usr/bin/env node
/**
 * 火焰纹章 Engage（FE17）上游数据同步与清洗脚本
 *
 * 数据来源：
 *   - https://github.com/Xzonn/FireEmblemEngageData（全量解包 JSON + 官方简中/日/英文本）
 *   - src/data/overrides.json（手工维护的中文别名、外号与简评叠加层，重跑同步不丢失）
 *
 * 用法：
 *   node scripts/sync-data.mjs                         # 在线拉取 GitHub raw
 *   node scripts/sync-data.mjs --from-dir <cache-dir>  # 从本地缓存目录读取
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const I18N_DIR = path.join(ROOT, 'src', 'i18n');

const args = process.argv.slice(2);
const getArg = (flag) => {
  const idx = args.indexOf(flag);
  return idx >= 0 ? args[idx + 1] : null;
};

const FROM_DIR = getArg('--from-dir');
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const GH_RAW = 'https://raw.githubusercontent.com/Xzonn/FireEmblemEngageData/master';

async function loadText(relPath) {
  if (FROM_DIR) {
    return fs.readFile(path.join(FROM_DIR, relPath), 'utf8');
  }
  const res = await fetch(`${GH_RAW}/${relPath}`, {
    headers: { 'user-agent': UA },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${relPath}`);
  return res.text();
}

async function loadJson(relPath) {
  return JSON.parse(await loadText(relPath));
}

async function loadOverrides() {
  try {
    return JSON.parse(await fs.readFile(path.join(DATA_DIR, 'overrides.json'), 'utf8'));
  } catch {
    return { characters: {}, emblems: {} };
  }
}

function parseMsgMap(raw) {
  const map = new Map();
  for (const line of raw.split(/\r?\n/)) {
    const idx = line.indexOf('\t');
    if (idx > 0) {
      map.set(line.slice(0, idx), line.slice(idx + 1).replace(/\\n/g, '\n'));
    }
  }
  return map;
}

function createTriResolver(zhMap, jaMap, enMap, prefixes) {
  const revZhToKey = new Map();
  for (const [k, v] of zhMap) {
    if (prefixes.some((p) => k.startsWith(p)) && !k.includes('_H_')) {
      if (!revZhToKey.has(v)) revZhToKey.set(v, k);
    }
  }
  return (val) => {
    if (!val) return { zh: '', ja: '', en: '' };
    if (zhMap.has(val)) {
      return {
        zh: zhMap.get(val) || val,
        ja: jaMap.get(val) || '',
        en: enMap.get(val) || '',
      };
    }
    const key = revZhToKey.get(val);
    if (key) {
      return {
        zh: val,
        ja: jaMap.get(key) || '',
        en: enMap.get(key) || '',
      };
    }
    return { zh: val, ja: '', en: '' };
  };
}

function resolveAnyText(val, zhMap) {
  if (!val) return '';
  return zhMap.get(val) || String(val);
}

const APTITUDE_BITS = [
  [1 << 1, '剑'],
  [1 << 2, '枪'],
  [1 << 3, '斧'],
  [1 << 4, '弓'],
  [1 << 5, '短剑'],
  [1 << 6, '魔法'],
  [1 << 7, '杖'],
  [1 << 8, '体术'],
  [1 << 9, '特殊'],
];

function decodeAptitude(mask) {
  const n = Number(mask) || 0;
  return APTITUDE_BITS.filter(([bit]) => (n & bit) !== 0).map(([, label]) => label);
}

const DLC_PIDS = new Set([
  'PID_エル',
  'PID_ラファール',
  'PID_セレスティア',
  'PID_グレゴリー',
  'PID_マデリーン',
]);

const DLC_JIDS = new Set([
  'JID_裏邪竜ノ娘',
  'JID_裏邪竜ノ子',
  'JID_エンチャント',
  'JID_マージカノン',
  'JID_メリュジーヌ_味方',
]);

const STYLE_MAP = {
  竜族スタイル: '龙族',
  連携スタイル: '连携',
  騎馬スタイル: '骑马',
  隠密スタイル: '隐秘',
  重装スタイル: '重装',
  飛行スタイル: '飞行',
  魔道スタイル: '魔道',
  気功スタイル: '气功',
};

const WEAPON_KIND_MAP = {
  1: '剑',
  2: '枪',
  3: '斧',
  4: '弓',
  5: '短剑',
  6: '魔法',
  7: '杖',
  8: '体术',
  9: '特殊',
};

const COUNTRY_MAP = {
  1: '费列聂',
  2: '布罗帝亚',
  3: '伊尔席翁',
  4: '索尔姆',
  5: '格拉多伦',
};

function slugifyEn(enName, fallbackId) {
  if (!enName) return fallbackId.toLowerCase();
  return enName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function sumStats(s) {
  return s.hp + s.str + s.mag + s.dex + s.spd + s.def + s.res + s.lck + s.bld;
}

function extractStatBlock(row, prefix, includeMove = false) {
  const block = {
    hp: Number(row[`${prefix}.Hp`] || 0),
    str: Number(row[`${prefix}.Str`] || 0),
    mag: Number(row[`${prefix}.Magic`] || 0),
    dex: Number(row[`${prefix}.Tech`] || 0),
    spd: Number(row[`${prefix}.Quick`] || 0),
    def: Number(row[`${prefix}.Def`] || 0),
    res: Number(row[`${prefix}.Mdef`] || 0),
    lck: Number(row[`${prefix}.Luck`] || 0),
    bld: Number(row[`${prefix}.Phys`] || 0),
  };
  if (includeMove) block.mov = Number(row[`${prefix}.Move`] || 0);
  return block;
}

function inferFaction(pid, countryFromFriendList, zhMap) {
  if (DLC_PIDS.has(pid)) return '邪龙之章';
  if (countryFromFriendList != null && countryFromFriendList !== '') {
    if (COUNTRY_MAP[countryFromFriendList]) return COUNTRY_MAP[countryFromFriendList];
    const resolved = resolveAnyText(countryFromFriendList, zhMap);
    if (resolved) return resolved;
  }
  return '里特司';
}

function resolveBondRingHelp(helpKey, zhMap) {
  if (!helpKey) return '';
  if (zhMap.has(helpKey)) return zhMap.get(helpKey);
  const parts = [];
  for (const suffix of ['00', '01', '02', '03']) {
    const val = zhMap.get(`${helpKey}${suffix}`);
    if (val) parts.push(val.replace(/\n/g, ''));
  }
  return parts.join(' ').trim() || '';
}

function fallbackSkillText(rawKey) {
  const s = String(rawKey || '');
  if (s === 'MSID_Moon') return '月轮';
  if (s === 'MSID_H_Moon') return '自身发动攻击时，将敌人防守的20%附加至伤害中';
  const mStat = s.match(/^MSID_(H_)?(Hp|Str|Mag|Dex|Spd|Def|Res|Lck|Phy)_(\d+)$/);
  if (!mStat) return null;
  const labels = {
    Hp: 'HP',
    Str: '力量',
    Mag: '魔力',
    Dex: '技巧',
    Spd: '速度',
    Def: '防守',
    Res: '魔防',
    Lck: '幸运',
    Phy: '体格',
  };
  const label = labels[mStat[2]] || mStat[2];
  return mStat[1] ? `${label}提升${mStat[3]}` : `${label}+${mStat[3]}`;
}

async function main() {
  console.log('1) 加载 Xzonn/FireEmblemEngageData JSON 与三语官方文本...');
  const [
    overrides,
    personRaw,
    jobRaw,
    godRaw,
    itemRaw,
    skillRaw,
    ringRaw,
    shopRaw,
    cookRaw,
    investRaw,
    friendRaw,
    relianceRaw,
    animalRaw,
    cnchTxt,
    jpjaTxt,
    usenTxt,
  ] = await Promise.all([
    loadOverrides(),
    loadJson('data/json/Person.json'),
    loadJson('data/json/Job.json'),
    loadJson('data/json/God.json'),
    loadJson('data/json/Item.json'),
    loadJson('data/json/Skill.json'),
    loadJson('data/json/Ring.json'),
    loadJson('data/json/Shop.json'),
    loadJson('data/json/Cook.json'),
    loadJson('data/json/HubInvestment.json'),
    loadJson('data/json/FriendList.json'),
    loadJson('data/json/Reliance.json'),
    loadJson('data/json/Animal.json'),
    loadText('messages/cnch.txt'),
    loadText('messages/jpja.txt'),
    loadText('messages/usen.txt'),
  ]);

  const zhMap = parseMsgMap(cnchTxt);
  const jaMap = parseMsgMap(jpjaTxt);
  const enMap = parseMsgMap(usenTxt);

  const resPerson = createTriResolver(zhMap, jaMap, enMap, ['MPID_']);
  const resJob = createTriResolver(zhMap, jaMap, enMap, ['MJID_']);
  const resGod = createTriResolver(zhMap, jaMap, enMap, ['MGID_']);
  const resItem = createTriResolver(zhMap, jaMap, enMap, ['MIID_']);
  const resSkill = createTriResolver(zhMap, jaMap, enMap, ['MSID_']);
  const resRing = createTriResolver(zhMap, jaMap, enMap, ['MID_BONDSRING_', 'MRNID_', 'MPID_']);
  const resFood = createTriResolver(zhMap, jaMap, enMap, ['MID_COOK_', 'MFID_', 'MIID_']);

  const glossary = {
    characters: {},
    classes: {},
    emblems: {},
    gifts: {},
    items: {},
    skills: {},
    bondRings: {},
    dishes: {},
  };

  const rawSkillsById = new Map(skillRaw['スキル'].data.map((s) => [s.Sid, s]));
  const getNamedSkill = (sid) => {
    const s = rawSkillsById.get(sid);
    if (!s || !s.Name) return null;
    const t = resSkill(s.Name);
    const nameZh = fallbackSkillText(t.zh) || t.zh;
    const rawHelp = resolveAnyText(s.Help, zhMap);
    const help = fallbackSkillText(rawHelp) || rawHelp;
    if (!nameZh || !help) return null;
    glossary.skills[sid] = { ja: t.ja, en: t.en };
    return {
      id: sid,
      name: nameZh,
      nameJa: t.ja,
      nameEn: t.en,
      text: help,
      spCost: Number(s.InheritanceCost || 0),
    };
  };

  const skillsCatalog = new Map();
  const registerSkill = (entry) => {
    if (!entry || !entry.id) return;
    const key = `${entry.id}::${entry.sourceType}::${entry.sourceId}`;
    if (!skillsCatalog.has(key)) skillsCatalog.set(key, entry);
  };

  // 2. 礼物表
  const allItemsRaw = itemRaw['アイテム'].data;
  const itemById = new Map(allItemsRaw.map((i) => [i.Iid, i]));
  const fleaMarketIids = new Set((shopRaw['蚤の市']?.data || []).map((s) => s.Iid));
  const armoryIids = new Set((shopRaw['武器屋']?.data || []).map((s) => s.Iid));
  const itemShopIids = new Set((shopRaw['道具屋']?.data || []).map((s) => s.Iid));

  const giftSheet = itemRaw['贈り物'];
  const giftCols = giftSheet.header
    .slice(1)
    .filter((h) => h.Name && h.Name !== '予備')
    .map((h) => ({
      colKey: h.Ident,
      iid: `IID_${h.Name}`,
      jpHeaderName: h.Name,
    }));

  const giftPrefsByPid = new Map();
  const likedByGiftIid = new Map();
  const dislikedByGiftIid = new Map();

  for (const row of giftSheet.data) {
    const pid = row.Name;
    if (!pid) continue;
    const liked = [];
    const disliked = [];
    for (const col of giftCols) {
      const val = Number(row[col.colKey]);
      if (val === 2) {
        liked.push(col.iid);
        if (!likedByGiftIid.has(col.iid)) likedByGiftIid.set(col.iid, []);
        likedByGiftIid.get(col.iid).push(pid);
      } else if (val === 0) {
        disliked.push(col.iid);
        if (!dislikedByGiftIid.has(col.iid)) dislikedByGiftIid.set(col.iid, []);
        dislikedByGiftIid.get(col.iid).push(pid);
      }
    }
    giftPrefsByPid.set(pid, { liked, disliked });
  }

  const gifts = giftCols.map((col) => {
    const raw = itemById.get(col.iid);
    const t = resItem(raw?.Name || col.jpHeaderName);
    glossary.gifts[col.iid] = { ja: t.ja, en: t.en };
    return {
      id: col.iid,
      name: t.zh,
      nameJa: t.ja || undefined,
      nameEn: t.en || undefined,
      aliases: [],
      price: Number(raw?.Price || 0),
      inFleaMarket: fleaMarketIids.has(col.iid),
      description: resolveAnyText(raw?.Help, zhMap),
      likedByIds: likedByGiftIid.get(col.iid) || [],
      dislikedByIds: dislikedByGiftIid.get(col.iid) || [],
    };
  });

  // 3. 角色表
  const relianceSheet = relianceRaw['支援関係'];
  const playablePids = relianceSheet.data.map((r) => r.Pid);
  const playablePidSet = new Set(playablePids);

  const relColPids = relianceSheet.header.slice(2).map((h) => `PID_${h.Name}`);
  const supportsByPid = new Map();
  for (const row of relianceSheet.data) {
    const list = [];
    for (let i = 0; i < relColPids.length; i++) {
      const val = row[`ExpType${i}`];
      const partnerPid = relColPids[i];
      if (val && val !== '' && partnerPid && partnerPid !== row.Pid && playablePidSet.has(partnerPid)) {
        list.push(partnerPid);
      }
    }
    supportsByPid.set(row.Pid, list);
  }

  const countryByPid = new Map();
  for (const f of friendRaw['リスト'].data) {
    if (f.PID && f.Country && !countryByPid.has(f.PID)) {
      countryByPid.set(f.PID, f.Country);
    }
  }

  const personByPid = new Map();
  for (const p of personRaw['個人'].data) {
    if (playablePidSet.has(p.Pid) && !personByPid.has(p.Pid)) {
      personByPid.set(p.Pid, p);
    }
  }

  const characters = playablePids.map((pid) => {
    const p = personByPid.get(pid);
    const ov = overrides.characters?.[pid] || {};
    const t = resPerson(p?.Name || pid);
    const slug = slugifyEn(t.en, pid);
    glossary.characters[pid] = { ja: t.ja, en: t.en };

    const growth = extractStatBlock(p, 'Grow');
    const baseOffsets = extractStatBlock(p, 'OffsetN');
    const statCapMods = extractStatBlock(p, 'Limit');

    let personalSkill;
    for (const sid of p.CommonSids || []) {
      const sk = getNamedSkill(sid);
      if (sk) {
        personalSkill = { id: sk.id, name: sk.name, text: sk.text };
        registerSkill({
          id: sk.id,
          name: sk.name,
          nameJa: sk.nameJa,
          nameEn: sk.nameEn,
          text: sk.text,
          spCost: 0,
          sourceType: '个人特技',
          sourceId: pid,
          sourceName: t.zh,
          isDlc: DLC_PIDS.has(pid),
        });
        break;
      }
    }

    const prefs = giftPrefsByPid.get(pid) || { liked: [], disliked: [] };
    const month = Number(p.BirthMonth || 0);
    const day = Number(p.BirthDay || 0);
    const genderMap = { 1: '男', 2: '女' };

    return {
      id: pid,
      slug,
      name: t.zh,
      nameJa: t.ja || undefined,
      nameEn: t.en || undefined,
      aliases: Array.isArray(ov.aliases) ? ov.aliases : [],
      faction: inferFaction(pid, countryByPid.get(pid), zhMap),
      isDlc: DLC_PIDS.has(pid),
      gender: pid === 'PID_リュール' ? '自定义' : genderMap[p.Gender] || '男',
      birthday: month > 0 && day > 0 ? { month, day, label: `${month}月${day}日` } : undefined,
      portrait: `/img/chr/${slug}.webp`,
      initialClassId: p.Jid,
      initialLevel: Number(p.Level || 1),
      internalLevel: Number(p.InternalLevel || 0),
      initialSp: Number(p.SkillPoint || 0),
      innateProficiencies: decodeAptitude(p.Aptitude),
      baseOffsets,
      growth,
      growthTotal: sumStats(growth),
      statCapMods,
      personalSkill,
      gifts: prefs,
      supportIds: supportsByPid.get(pid) || [],
      recommendedClassIds: ov.recommendedClassIds || undefined,
      recommendedEmblemIds: ov.recommendedEmblemIds || undefined,
      summary: ov.summary || undefined,
    };
  });

  // 4. 职业表
  const usedStartJids = new Set(characters.map((c) => c.initialClassId));
  const WEAPON_COLS = [
    ['WeaponSword', 'MaxWeaponLevelSword', '剑'],
    ['WeaponLance', 'MaxWeaponLevelLance', '枪'],
    ['WeaponAxe', 'MaxWeaponLevelAxe', '斧'],
    ['WeaponBow', 'MaxWeaponLevelBow', '弓'],
    ['WeaponDagger', 'MaxWeaponLevelDagger', '短剑'],
    ['WeaponMagic', 'MaxWeaponLevelMagic', '魔法'],
    ['WeaponRod', 'MaxWeaponLevelRod', '杖'],
    ['WeaponFist', 'MaxWeaponLevelFist', '体术'],
    ['WeaponSpecial', 'MaxWeaponLevelSpecial', '特殊'],
  ];

  const rawPlayableJobs = jobRaw['兵種'].data.filter((j) => {
    const flag = Number(j.Flag || 0);
    return (flag & 1) !== 0 || usedStartJids.has(j.Jid);
  });

  const classes = rawPlayableJobs.map((j) => {
    const t = resJob(j.Name);
    glossary.classes[j.Jid] = { ja: t.ja, en: t.en };

    const weapons = [];
    for (const [useCol, maxCol, label] of WEAPON_COLS) {
      const mode = Number(j[useCol] || 0);
      if (mode > 0) {
        weapons.push({
          type: label,
          maxRank: String(j[maxCol] || 'C'),
          isChoice: mode === 2 || undefined,
        });
      }
    }

    const growth = extractStatBlock(j, 'DiffGrow');
    const baseStats = extractStatBlock(j, 'Base', true);
    const statCaps = extractStatBlock(j, 'Limit', true);

    const ls = j.LearningSkill ? getNamedSkill(j.LearningSkill) : null;
    if (ls) {
      registerSkill({
        id: ls.id,
        name: ls.name,
        nameJa: ls.nameJa,
        nameEn: ls.nameEn,
        text: ls.text,
        spCost: 0,
        sourceType: '职业特技',
        sourceId: j.Jid,
        sourceName: t.zh,
        unlockLevel: 5,
        isDlc: DLC_JIDS.has(j.Jid),
      });
    }

    const rank = Number(j.Rank || 0);
    const maxLv = Number(j.MaxLevel || 20);
    const tier = maxLv >= 40 ? '特殊' : rank === 1 ? '高级' : '基础';
    const isUnique = (Number(j.Flag || 0) & 2) === 0;

    return {
      id: j.Jid,
      name: t.zh,
      nameJa: t.ja || undefined,
      nameEn: t.en || undefined,
      aliases: [],
      tier,
      isDlc: DLC_JIDS.has(j.Jid),
      isUnique,
      battleStyle: STYLE_MAP[j.StyleName] || j.StyleName || '',
      move: baseStats.mov || 4,
      maxLevel: maxLv,
      weapons,
      baseStats,
      growth,
      growthTotal: sumStats(growth),
      statCaps,
      classSkill: ls ? { id: ls.id, name: ls.name, text: ls.text } : undefined,
      description: resolveAnyText(j.Help, zhMap),
    };
  });

  // 5. 纹章士表
  const growByGgid = new Map();
  let curGgid = '';
  for (const r of godRaw['成長表'].data) {
    if (r.Ggid) curGgid = r.Ggid;
    if (!curGgid) continue;
    if (!growByGgid.has(curGgid)) growByGgid.set(curGgid, []);
    growByGgid.get(curGgid).push(r);
  }

  const playableGods = godRaw['神将'].data
    .filter((g) => Number(g.Sort || 0) > 0)
    .sort((a, b) => Number(a.Sort) - Number(b.Sort));

  const emblems = playableGods.map((g) => {
    const t = resGod(g.Mid);
    const slug = slugifyEn(g.AsciiName || t.en, g.Gid);
    const isDlc = Number(g.Sort) >= 2000;
    glossary.emblems[g.Gid] = { ja: t.ja, en: t.en };

    const engageAtk = g.EngageAttack ? getNamedSkill(g.EngageAttack) : null;
    const rows = growByGgid.get(g.GrowTable) || [];

    const bondUnlocks = [];
    const inheritableSkills = [];
    const seenInherit = new Set();

    for (const r of rows) {
      const lv = Number(r.Level || 0);
      if (lv <= 0) continue;

      const inh = (r.InheritanceSkills || []).map(getNamedSkill).filter(Boolean);
      const syn = (r.SynchroSkills || []).map(getNamedSkill).filter(Boolean);
      const eng = (r.EngageSkills || []).map(getNamedSkill).filter(Boolean);
      const wps = (r.EngageItems || []).map((iid) => {
        const it = itemById.get(iid);
        const itName = resItem(it?.Name || iid).zh;
        return { id: iid, name: itName };
      });
      const profs = decodeAptitude(r.Aptitude);

      for (const sk of inh) {
        if (!seenInherit.has(sk.id)) {
          seenInherit.add(sk.id);
          inheritableSkills.push({
            id: sk.id,
            name: sk.name,
            text: sk.text,
            spCost: sk.spCost,
            unlockLevel: lv,
          });
          registerSkill({
            id: sk.id,
            name: sk.name,
            nameJa: sk.nameJa,
            nameEn: sk.nameEn,
            text: sk.text,
            spCost: sk.spCost,
            sourceType: '纹章士可继承',
            sourceId: g.Gid,
            sourceName: t.zh,
            unlockLevel: lv,
            isDlc,
          });
        }
      }

      for (const sk of [...syn, ...eng]) {
        registerSkill({
          id: sk.id,
          name: sk.name,
          nameJa: sk.nameJa,
          nameEn: sk.nameEn,
          text: sk.text,
          spCost: sk.spCost,
          sourceType: '纹章士同步/结合',
          sourceId: g.Gid,
          sourceName: t.zh,
          unlockLevel: lv,
          isDlc,
        });
      }

      if (inh.length || syn.length || eng.length || wps.length || profs.length) {
        bondUnlocks.push({
          level: lv,
          inheritableSkills: inh.map((s) => ({ id: s.id, name: s.name, text: s.text, spCost: s.spCost })),
          syncSkills: syn.map((s) => ({ id: s.id, name: s.name, text: s.text })),
          engageSkills: eng.map((s) => ({ id: s.id, name: s.name, text: s.text })),
          engageWeapons: wps,
          proficiencies: profs,
        });
      }
    }

    const engravingWord = resolveAnyText(g.EngraveWord, zhMap);
    const engraving = engravingWord
      ? {
          name: engravingWord,
          mt: Number(g.EngravePower || 0),
          wt: Number(g.EngraveWeight || 0),
          hit: Number(g.EngraveHit || 0),
          crit: Number(g.EngraveCritical || 0),
          avo: Number(g.EngraveAvoid || 0),
          ddg: Number(g.EngraveSecure || 0),
        }
      : undefined;

    const linked = Array.isArray(g.Change) && g.Change.length ? g.Change : g.LinkGid ? [g.LinkGid] : undefined;

    return {
      id: g.Gid,
      slug,
      name: t.zh,
      nameJa: t.ja || undefined,
      nameEn: t.en || undefined,
      ringName: resolveAnyText(g.Ringname, zhMap),
      isDlc,
      icon: `/img/emblem/${slug}.png`,
      description: resolveAnyText(g.Help, zhMap),
      engageAttack: engageAtk ? { id: engageAtk.id, name: engageAtk.name, text: engageAtk.text } : undefined,
      engraving,
      inheritableSkills,
      bondUnlocks,
      linkedEmblemIds: linked,
    };
  });

  const emblemNameById = new Map(emblems.map((e) => [e.id, e.name]));

  // 6. 牵绊戒指表
  const RANK_MAP = { 0: 'C', 1: 'B', 2: 'A', 3: 'S' };
  const bondRings = ringRaw['指輪'].data
    .filter((r) => Number(r.Rank) === 3 || (Array.isArray(r.EquipSids) && r.EquipSids.length > 0))
    .map((r) => {
      const t = resRing(r.Name);
      glossary.bondRings[r.Rnid] = { ja: t.ja, en: t.en };
      const rawStats = extractStatBlock(r, 'Enhance', true);
      const stats = Object.fromEntries(Object.entries(rawStats).filter(([, v]) => v !== 0));
      const firstSid = Array.isArray(r.EquipSids) && r.EquipSids.length ? r.EquipSids[0] : null;
      const sk = firstSid ? getNamedSkill(firstSid) : null;
      if (sk) {
        registerSkill({
          id: sk.id,
          name: sk.name,
          nameJa: sk.nameJa,
          nameEn: sk.nameEn,
          text: sk.text,
          spCost: 0,
          sourceType: '牵绊戒指',
          sourceId: r.Rnid,
          sourceName: `${t.zh} (S)`,
        });
      }
      return {
        id: r.Rnid,
        name: t.zh,
        nameJa: t.ja || undefined,
        nameEn: t.en || undefined,
        emblemId: r.Gid,
        emblemName: emblemNameById.get(r.Gid) || r.Gid,
        rank: RANK_MAP[r.Rank] || 'S',
        stats,
        skill: sk ? { id: sk.id, name: sk.name, text: sk.text } : undefined,
        description: resolveBondRingHelp(r.Help, zhMap),
      };
    });

  // 7. 武器与道具表
  const forgeByRid = new Map();
  let curRid = '';
  for (const f of itemRaw['錬成'].data) {
    if (f.Rid) curRid = f.Rid;
    if (!curRid) continue;
    const iron = Number(f.Iron || 0);
    const steel = Number(f.Steel || 0);
    const silver = Number(f.Silver || 0);
    const gold = Number(f.Price || 0);
    const mt = Number(f.Power || 0);
    const wt = Number(f.Weight || 0);
    const hit = Number(f.Hit || 0);
    const crit = Number(f.Critical || 0);
    if (iron === 0 && steel === 0 && silver === 0 && gold === 0 && mt === 0 && wt === 0 && hit === 0 && crit === 0) {
      continue;
    }
    if (!forgeByRid.has(curRid)) forgeByRid.set(curRid, []);
    forgeByRid.get(curRid).push({
      level: forgeByRid.get(curRid).length + 1,
      iron,
      steel,
      silver,
      gold,
      mt,
      wt,
      hit,
      crit,
    });
  }

  const evolveByEid = new Map();
  let curEid = '';
  for (const e of itemRaw['進化'].data) {
    if (e.Eid) curEid = e.Eid;
    if (!curEid || !e.Iid) continue;
    const target = itemById.get(e.Iid);
    if (!evolveByEid.has(curEid)) evolveByEid.set(curEid, []);
    evolveByEid.get(curEid).push({
      targetItemId: e.Iid,
      targetItemName: resItem(target?.Name || e.Iid).zh,
      requiredForgeLevel: Number(e.RefineLevel || 1),
      iron: Number(e.Iron || 0),
      steel: Number(e.Steel || 0),
      silver: Number(e.Silver || 0),
      gold: Number(e.Price || 0),
    });
  }

  const items = [];
  for (const it of allItemsRaw) {
    const kind = Number(it.Kind || 0);
    if (kind === 0 || !it.Name || String(it.Name).startsWith('MIID_') || it.Name === '？？？') continue;
    const help = resolveAnyText(it.Help, zhMap);
    if ((!help || String(help).startsWith('MIID_')) && kind <= 9 && !armoryIids.has(it.Iid)) continue;

    const t = resItem(it.Name);
    glossary.items[it.Iid] = { ja: t.ja, en: t.en };

    let category = '其他';
    let subCategory;
    if (kind >= 1 && kind <= 9 && kind !== 7) {
      category = '武器';
      subCategory = WEAPON_KIND_MAP[kind];
    } else if (kind === 7) {
      category = '杖';
      subCategory = '杖';
    } else if (kind === 10 && Number(it.UseType) === 33) {
      category = '礼物';
    } else if (kind === 10 && String(it.Iid).includes('プルフ')) {
      category = '转职证';
    } else if (kind === 10) {
      category = '消耗品';
    } else if (kind === 14 || kind === 15 || kind === 16) {
      category = '素材';
    } else if (kind === 13) {
      category = '重要道具';
    }

    const shops = [];
    if (armoryIids.has(it.Iid)) shops.push('武器店');
    if (itemShopIids.has(it.Iid)) shops.push('道具店');
    if (fleaMarketIids.has(it.Iid)) shops.push('跳蚤市场');

    const rI = Number(it.RangeI || 0);
    const rO = Number(it.RangeO || 0);
    const range = rO > 0 ? (rI === rO ? `${rI}` : `${rI}-${rO}`) : undefined;

    const rid = it.Iid.replace(/^IID_/, 'RID_');
    const eid = it.Iid.replace(/^IID_/, 'EID_');

    items.push({
      id: it.Iid,
      name: t.zh,
      nameJa: t.ja || undefined,
      nameEn: t.en || undefined,
      aliases: subCategory ? [subCategory] : [],
      category,
      subCategory,
      rank: it.WeaponLevel || undefined,
      price: Number(it.Price || 0),
      mt: kind >= 1 && kind <= 9 ? Number(it.Power || 0) : undefined,
      hit: kind >= 1 && kind <= 9 ? Number(it.Hit || 0) : undefined,
      crit: kind >= 1 && kind <= 9 ? Number(it.Critical || 0) : undefined,
      wt: kind >= 1 && kind <= 9 ? Number(it.Weight || 0) : undefined,
      avo: Number(it.Avoid || 0) || undefined,
      ddg: Number(it.Secure || 0) || undefined,
      range,
      uses: Number(it.Endurance || 0) > 0 && Number(it.Endurance) < 255 ? Number(it.Endurance) : undefined,
      effect: help,
      shops: shops.length ? shops : undefined,
      forging: forgeByRid.get(rid) || undefined,
      evolutions: evolveByEid.get(eid) || undefined,
    });
  }

  // 8. 索拉涅尔速查表
  const levelInfoByGroup = new Map();
  let curInvGroup = '';
  for (const r of investRaw['レベル情報'].data) {
    if (r.Group) curInvGroup = r.Group;
    if (!curInvGroup) continue;
    if (!levelInfoByGroup.has(curInvGroup)) levelInfoByGroup.set(curInvGroup, []);
    levelInfoByGroup.get(curInvGroup).push(r);
  }
  const bonusItemsByGroup = new Map();
  let curBiGroup = '';
  for (const r of investRaw['ボーナスアイテム'].data) {
    if (r.Group) curBiGroup = r.Group;
    if (!curBiGroup || !r.ItemId) continue;
    if (!bonusItemsByGroup.has(curBiGroup)) bonusItemsByGroup.set(curBiGroup, []);
    const it = itemById.get(r.ItemId);
    bonusItemsByGroup.get(curBiGroup).push(`${resItem(it?.Name || r.ItemId).zh} x${r.Num || 1}`);
  }

  const investments = investRaw['国データ'].data
    .filter((c) => !c.IsNotLevel && c.LevelInfo)
    .map((c) => {
      const lvRows = levelInfoByGroup.get(c.LevelInfo) || [];
      return {
        id: c.ID,
        name: resolveAnyText(c.Name, zhMap),
        levels: lvRows.map((lr, idx) => ({
          level: idx + 1,
          cost: Number(lr.Cost || 0),
          bonusItems: bonusItemsByGroup.get(lr.BonusItem) || [],
          bonusOres: {
            iron: Number(lr.BonusIron || 0),
            steel: Number(lr.BonusSteel || 0),
            silver: Number(lr.BonusSilver || 0),
            bondFragments: Number(lr.BonusPieceOfBond || 0),
          },
          goldEnemyRate: Number(lr.GoldEnemyRate || 0),
          expEnemyRate: Number(lr.ExpEnemyRate || 0),
        })),
      };
    });

  const foodstuffNameById = new Map(
    cookRaw['食材'].data.map((f) => [f.Iid, resolveAnyText(f.Name, zhMap)]),
  );
  const dishNameById = new Map();
  const dishes = cookRaw['料理'].data
    .filter((d) => d.Fid && d.Name)
    .map((d) => {
      const t = resFood(d.Name);
      dishNameById.set(d.Fid, t.zh);
      glossary.dishes[d.Fid] = { ja: t.ja, en: t.en };
      const stats = {};
      if (d['Enhance.Str']) stats.str = Number(d['Enhance.Str']);
      if (d['Enhance.Quick']) stats.spd = Number(d['Enhance.Quick']);
      if (d['Enhance.Def']) stats.def = Number(d['Enhance.Def']);
      if (d['Enhance.Magic']) stats.mag = Number(d['Enhance.Magic']);
      if (d['Enhance.Mdef']) stats.res = Number(d['Enhance.Mdef']);
      return {
        id: d.Fid,
        name: t.zh,
        country: resolveAnyText(d.Country, zhMap),
        description: resolveAnyText(d.Message, zhMap),
        stats,
        ingredients: (d.Foodstuffs || []).map((id) => foodstuffNameById.get(id) || id),
      };
    });

  const charNameByPid = new Map(characters.map((c) => [c.id, c.name]));
  const mapDishes = (arr) => (Array.isArray(arr) ? arr.map((id) => dishNameById.get(id) || id) : []);
  const chefs = cookRaw['料理番'].data
    .filter((c) => playablePidSet.has(c.Pid))
    .map((c) => ({
      characterId: c.Pid,
      characterName: charNameByPid.get(c.Pid) || c.Pid,
      veryGoodDishes: mapDishes(c.VeryGoodFood),
      goodDishes: mapDishes(c.GoodFood),
      likedDishes: mapDishes(c.LikeFood),
      dislikedDishes: mapDishes(c.DislikeFood),
    }));

  const animals = animalRaw['動物'].data
    .filter((a) => a.ANID && a.Name)
    .map((a) => {
      const drop = itemById.get(a.Item);
      return {
        id: a.ANID,
        name: resolveAnyText(a.Name, zhMap),
        dropItem: drop ? resItem(drop.Name).zh : foodstuffNameById.get(a.Item) || a.Item || '',
        rare: Boolean(a.Rare),
        description: resolveAnyText(a.Help, zhMap),
      };
    });

  const somniel = { investments, dishes, chefs, animals };
  const skills = Array.from(skillsCatalog.values());

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(I18N_DIR, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(DATA_DIR, 'characters.json'), JSON.stringify(characters, null, 2) + '\n'),
    fs.writeFile(path.join(DATA_DIR, 'classes.json'), JSON.stringify(classes, null, 2) + '\n'),
    fs.writeFile(path.join(DATA_DIR, 'emblems.json'), JSON.stringify(emblems, null, 2) + '\n'),
    fs.writeFile(path.join(DATA_DIR, 'bond-rings.json'), JSON.stringify(bondRings, null, 2) + '\n'),
    fs.writeFile(path.join(DATA_DIR, 'gifts.json'), JSON.stringify(gifts, null, 2) + '\n'),
    fs.writeFile(path.join(DATA_DIR, 'items.json'), JSON.stringify(items, null, 2) + '\n'),
    fs.writeFile(path.join(DATA_DIR, 'skills.json'), JSON.stringify(skills, null, 2) + '\n'),
    fs.writeFile(path.join(DATA_DIR, 'somniel.json'), JSON.stringify(somniel, null, 2) + '\n'),
    fs.writeFile(path.join(I18N_DIR, 'glossary.json'), JSON.stringify(glossary, null, 2) + '\n'),
  ]);

  console.log('\n✅ 火焰纹章 Engage 数据同步完成：');
  console.log(`   characters.json : ${characters.length} 名（含 DLC ${characters.filter((c) => c.isDlc).length} 名）`);
  console.log(`   classes.json    : ${classes.length} 个`);
  console.log(`   emblems.json    : ${emblems.length} 条`);
  console.log(`   bond-rings.json : ${bondRings.length} 枚`);
  console.log(`   gifts.json      : ${gifts.length} 种`);
  console.log(`   items.json      : ${items.length} 件`);
  console.log(`   skills.json     : ${skills.length} 条`);
  console.log(`   somniel.json    : 投资国 ${investments.length} / 料理 ${dishes.length} / 厨师 ${chefs.length} / 动物 ${animals.length}`);
}

main().catch((err) => {
  console.error('❌ 同步失败:', err);
  process.exit(1);
});
