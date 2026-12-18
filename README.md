# 火焰纹章 Engage（FE17）· 纯静态资料手帐与配装助手

基于 **Vite + React 19 + TypeScript + Tailwind CSS v4** 构建的纯静态查询站，零后端依赖，支持 **Cloudflare Pages** 与 **Cloudflare Workers Static Assets** 两种零成本自动部署方式。

## 核心功能（首版 MVP）

- **全角色图鉴（41 人，含邪龙之章 5 名 DLC）**：基础补正、成长率、上限补正、个人特技、天性资质、支援伙伴、红黑榜礼物，以及 **个人 + 任意职业成长率实时叠加模拟器**
- **纹章士 & 牵绊戒指（24 纹章士 + 124 S 级戒指）**：12 本篇 + 神龙 + 7 DLC 手镯的牵绊 Lv1–20 完整解锁轴、结合武器、**19 种纹章刻印横向对比表**，以及带专属技能的 S 级牵绊戒指速查
- **特技库 & 可继承 SP 筛选器（860 条特技 / 334 条可继承）**：按 SP 消耗区间、纹章士来源、DLC 开关一键筛选
- **索拉涅尔礼物反查（45 种礼物）**：礼物 → 喜欢 / 讨厌角色红黑榜反查，支持背包库存记录
- **职业与武器锻造进化（59 职业 / 554 武器道具）**：战斗风格与武器上限筛选、武器 +1 ~ +5 锻造晶石与金币表、武器进化路线
- **三语切换与瞬搜（`zh / ja / en`）**：全站支持官方简中、日文、英文、全拼、拼音首字母与玩家常用别名检索（`⌘K` / `Ctrl+K`）
- **周目手帐本地记录**：支持主力阵容关注、单角色目标职业/纹章士/继承特技规划、背包礼物计数，以及 JSON 一键导入/导出备份

## 目录结构

- `src/types/schema.ts` — 全部数据表的 TypeScript Schema 定义
- `src/data/*.json` — 8 张核心静态数据表（`characters` / `classes` / `emblems` / `bond-rings` / `gifts` / `items` / `skills` / `somniel`）+ `overrides.json`（手工外号与简评叠加层）
- `src/i18n/glossary.json` — 官方简中 / 日语 / 英语全量词表（由同步脚本自动生成）
- `scripts/sync-data.mjs` — 从 [`Xzonn/FireEmblemEngageData`](https://github.com/Xzonn/FireEmblemEngageData) 一键同步最新解包 JSON 与官方多语文本
- `scripts/sync-images.mjs` — 一键同步角色头像（`public/img/chr/*.webp`）与纹章士图标（`public/img/emblem/*.png`）
- `scripts/generate-seo.mjs` — 构建后自动生成 `sitemap.xml`、`robots.txt`、`llms.txt` 与多语言静态路由入口
- `wrangler.jsonc` & `public/_redirects` — 同时兼容 Cloudflare Workers Static Assets 与 Cloudflare Pages 的 SPA 路由配置

## 本地开发与数据更新

```bash
npm install
npm run sync:data    # 在线拉取 Xzonn/FireEmblemEngageData 并生成 src/data/*.json 与 glossary.json
npm run sync:images  # 同步角色头像与纹章士图标至 public/img/
npm run dev          # 本地预览
npm run build        # TypeScript 检查 + Vite 构建 + SEO 文件生成
```

> **关于 5 名 DLC 角色头像**：`public/img/chr/` 默认同步 36 名本篇角色头像；5 名 DLC 角色（`nel.webp` / `rafal.webp` / `zelestia.webp` / `gregory.webp` / `madeline.webp`）前端默认以阵营色首字徽章展示，随时将对应 `.webp` 放入 `public/img/chr/` 即可自动生效，重跑 `npm run sync:images` 不会覆盖已有文件。

## Git 与 Cloudflare 部署指南

### 1. 初始化 Git 并推送远程仓库

```bash
cd /Users/liye/Documents/ChatGPT/fire-emblem-engage
git init -b main
git add .
git commit -m "feat: initialize fire-emblem-engage static wiki MVP"
git remote add origin <你的 GitHub 仓库地址>
git push -u origin main
```

### 2. 部署方式 A：Cloudflare Pages（推荐，最省心）

1. 登录 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. 选择你的 `fire-emblem-engage` 仓库
3. 构建配置填写：
   - **Framework preset**: `Vite`（或 `None`）
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Environment variables（可选）**: `SITE_URL=https://fee.layerdevs.com`（已设为默认域名，用于生成 `sitemap.xml` 与 `canonical`）
4. 点击 **Save and Deploy** 即可上线；仓库已内置 `public/_redirects`，所有 `/character/:id`、`/ja/...`、`/en/...` 刷新均直出 200。

### 3. 部署方式 B：Cloudflare Workers Static Assets（与 `fire-emblem-fw` 同款）

仓库已配置好 [wrangler.jsonc](./wrangler.jsonc)（纯静态资产模式，零 KV/AI 绑定即可直接部署）：

- **Git 自动部署**：在 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Workers** → **Import a repository**，构建命令填 `npm run build`，部署命令填 `npx wrangler deploy`。
- **本地 CLI 手动验证/部署**：
  ```bash
  npm run build
  npm run check:deploy   # wrangler deploy --dry-run 预检
  npx wrangler deploy    # 直接部署
  ```
- 后续若要像 `fire-emblem-fw` 一样扩展免登录云同步（KV）或拍照 OCR（Workers AI），只需补充 `worker/index.ts` 并在 `wrangler.jsonc` 中添加 `main`、`kv_namespaces` 和 `ai` 绑定即可无缝升级。
