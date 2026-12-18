#!/usr/bin/env node
/**
 * 同步角色头像（public/img/chr/*.webp）与纹章士图标（public/img/emblem/*.png）
 *
 * 来源：
 *   - 角色头像（36 名本篇角色）：https://fe17.triangleattack.com/
 *   - 纹章士图标（含本篇 + DLC）：https://serenesforest.net/engage/
 *   - DLC 5 名角色头像：若本地尚未放置，跳过并用前端阵营徽章兜底；手动放入后不会覆盖
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'src', 'data');

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// Triangle Attack 文件名中保留了重音字符（如 céline / chloé）
const TA_CHAR_NAME_OVERRIDES = {
  celine: 'céline',
  chloe: 'chloé',
};

// Serenes Forest 纹章士图标 URL 映射
const SF_EMBLEM_URLS = {
  marth: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-marth.png',
  siglud: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-sigurd.png',
  celica: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-celica.png',
  micaiah: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-micaiah.png',
  roy: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-roy.png',
  leaf: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-leif.png',
  lucina: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-lucina.png',
  lin: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-lyn.png',
  ike: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-ike.png',
  byleth: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-byleth.png',
  kamui: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-corrin.png',
  eirik: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-eirika.png',
  ephraim: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-eirika.png',
  lueur: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-13.png',
  edelgard: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-edelgard.png',
  dimitri: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-edelgard.png',
  claude: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-edelgard.png',
  tiki: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-tiki.png',
  hector: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-hector.png',
  veronica: 'https://serenesforest.net/wp-content/uploads/2023/03/emblem-icon-veronica.png',
  senerio: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-soren.png',
  camilla: 'https://serenesforest.net/wp-content/uploads/2023/02/emblem-icon-camilla.png',
  chrom: 'https://serenesforest.net/wp-content/uploads/2023/03/emblem-icon-chrom.png',
  reflet: 'https://serenesforest.net/wp-content/uploads/2023/03/emblem-icon-chrom.png',
};

async function fileExists(p) {
  try {
    const st = await fs.stat(p);
    return st.size > 0;
  } catch {
    return false;
  }
}

async function main() {
  const characters = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'characters.json'), 'utf8'));
  const emblems = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'emblems.json'), 'utf8'));

  const jobs = [];

  for (const ch of characters) {
    if (!ch.portrait || ch.isDlc) continue;
    const taSlug = TA_CHAR_NAME_OVERRIDES[ch.slug] || ch.slug;
    const url = `https://fe17.triangleattack.com/assets/${encodeURIComponent(`images/characters/${taSlug}.webp`)}`;
    jobs.push({
      dest: path.join(PUBLIC_DIR, ch.portrait.replace(/^\/+/, '')),
      url,
      label: `chr/${ch.slug}`,
    });
  }

  for (const em of emblems) {
    if (!em.icon) continue;
    const url = SF_EMBLEM_URLS[em.slug];
    if (!url) continue;
    jobs.push({
      dest: path.join(PUBLIC_DIR, em.icon.replace(/^\/+/, '')),
      url,
      label: `emblem/${em.slug}`,
    });
  }

  let downloaded = 0;
  let skipped = 0;
  let failed = 0;
  let totalBytes = 0;

  const queue = [...jobs];
  const CONCURRENCY = 6;

  async function worker() {
    while (queue.length > 0) {
      const job = queue.shift();
      await fs.mkdir(path.dirname(job.dest), { recursive: true });
      if (await fileExists(job.dest)) {
        skipped++;
        continue;
      }
      try {
        const res = await fetch(job.url, {
          headers: { 'user-agent': UA },
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) {
          console.warn(`  [跳过] HTTP ${res.status}: ${job.label}`);
          failed++;
          continue;
        }
        const ct = res.headers.get('content-type') || '';
        if (!ct.startsWith('image/')) {
          console.warn(`  [跳过] 非图片 (${ct}): ${job.label}`);
          failed++;
          continue;
        }
        const buf = Buffer.from(await res.arrayBuffer());
        await fs.writeFile(job.dest, buf);
        downloaded++;
        totalBytes += buf.length;
      } catch (err) {
        console.warn(`  [失败] ${job.label}: ${err instanceof Error ? err.message : String(err)}`);
        failed++;
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  console.log(
    `✅ 图片同步完成：新下载 ${downloaded} 张（${(totalBytes / 1024).toFixed(1)} KB），已存在跳过 ${skipped} 张，失败 ${failed} 张`,
  );
}

main().catch((err) => {
  console.error('❌ 图片同步失败:', err);
  process.exit(1);
});
