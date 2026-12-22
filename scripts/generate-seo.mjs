#!/usr/bin/env node
/**
 * 构建后 SEO 生成脚本：输出 sitemap.xml、robots.txt、llms.txt 与多语静态路由 HTML
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const DATA_DIR = path.join(ROOT, 'src', 'data');

const SITE_URL = (process.env.SITE_URL || 'https://fee.layerdevs.com').replace(/\/+$/, '');

async function main() {
  const indexHtml = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
  const characters = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'characters.json'), 'utf8'));
  const emblems = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'emblems.json'), 'utf8'));

  const coreRoutes = ['', '/maddening', '/character', '/emblem', '/skill', '/gift', '/class', '/item', '/tools'];
  const locales = ['', '/ja', '/en'];
  const urls = [];

  for (const loc of locales) {
    for (const r of coreRoutes) {
      const fullPath = `${loc}${r}` || '/';
      urls.push(fullPath);
      if (fullPath !== '/') {
        const outFile = path.join(DIST, fullPath.replace(/^\/+/, ''), 'index.html');
        await fs.mkdir(path.dirname(outFile), { recursive: true });
        await fs.writeFile(outFile, indexHtml);
      }
    }
  }

  for (const ch of characters) {
    urls.push(`/character/${ch.slug}`);
  }
  for (const em of emblems) {
    urls.push(`/emblem/${em.slug}`);
  }

  const today = new Date().toISOString().slice(0, 10);
  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (u) => `  <url><loc>${SITE_URL}${u === '/' ? '/' : u}</loc><lastmod>${today}</lastmod></url>`,
    ),
    '</urlset>',
    '',
  ].join('\n');

  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;

  const llmsTxt = [
    '# Fire Emblem Engage Reference & Build Planner (FE17)',
    '',
    `Site: ${SITE_URL}`,
    `Updated: ${today}`,
    '',
    '## Sections',
    `- ${SITE_URL}/maddening — Maddening Mode Wheelchair Guide: full Prologue-Ch.26 + key paralogues checklist, recommended squads, target levels, 12-unit preset, and SP skill priorities`,
    `- ${SITE_URL}/character — All ${characters.length} playable characters (base + Fell Xenologue DLC), growths, stat caps, personal skills, gifts, supports`,
    `- ${SITE_URL}/emblem — All ${emblems.length} Emblems (base + DLC bracelets), Bond Lv1-20 unlocks, 19 Engravings, and S-rank Bond Rings`,
    `- ${SITE_URL}/skill — Searchable skill database with inheritable SP cost filter`,
    `- ${SITE_URL}/gift — Somniel Gift reverse lookup (liked / disliked characters)`,
    `- ${SITE_URL}/class — All playable classes with battle styles, weapon ranks, growths, and Lv5 class skills`,
    `- ${SITE_URL}/item — Weapons, staves, consumables, forging (+1..+5), and weapon evolutions`,
    `- ${SITE_URL}/tools — Local build planner and roster tracker`,
    '',
  ].join('\n');

  await Promise.all([
    fs.writeFile(path.join(DIST, 'sitemap.xml'), sitemapXml),
    fs.writeFile(path.join(DIST, 'robots.txt'), robotsTxt),
    fs.writeFile(path.join(DIST, 'llms.txt'), llmsTxt),
  ]);

  console.log(`✅ SEO 生成完成：${urls.length} 条路由写入 sitemap.xml / robots.txt / llms.txt`);
}

main().catch((err) => {
  console.error('❌ SEO 生成失败:', err);
  process.exit(1);
});
