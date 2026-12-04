# 前端部署

正式站為 `https://dt.tiaui.co`，使用 Cloudflare Pages 直接上傳建置產物。Git 提交、推送與 Pages 部署是獨立動作；是否上線以正式環境驗證結果為準。

## 1. 確定來源與部署範圍

從專案根目錄操作。依 [分支流程](git-workflow.md)將工作整合至本 fork 的 `main`；執行 `git fetch origin main`，確認部署 commit 已包含於 `origin/main`。確認使用者要求的 commit、工作區差異，以及本次是否為新版本發行；新版本先依 [CHANGELOG 指引](changelog.md)完成發行準備。

部署乾淨、已提交的來源。若工作區有其他修改，使用隔離 checkout 建置指定 commit，並保留原工作區。完成條件：能明確列出來源 SHA 與本次部署包含的變更。

## 2. 自架建置

```bash
npm run release
git diff --check
```

`release` 的實際檢查與建置命令以 `package.json` 為準；部署所需的是 **selfhosted** 產物。設定由 `.env.selfhosted` 與本機 `.env.selfhosted.local` 提供；檢查正式 API 與登入轉址是否符合現有站台設定。

專案名稱與輸出目錄以 `wrangler.toml` 為準。完成條件：所有檢查成功，產物存在，且本次修改與自架環境設定已反映在產物中。

## 3. 上傳正式環境

先確認現有 Cloudflare Pages 專案的 `domains` 包含正式站、`production_branch` 為 `main`，並記下 `canonical_deployment` 的 ID 與 commit，供回復時使用。可透過 Cloudflare API 的 `GET /accounts/{account_id}/pages/projects/{project_name}` 查詢。

憑證使用環境中的 `CLOUDFLARE_API_TOKEN`，或父目錄 `../.env` 的同名欄位；只載入需要的欄位，將值留在程序環境。以下是已使用的帳號與部署方式：

```bash
node --input-type=module - <<'JS'
import { readFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { parse } from 'dotenv'

const local = existsSync('../.env') ? parse(readFileSync('../.env')) : {}
const token = process.env.CLOUDFLARE_API_TOKEN || local.CLOUDFLARE_API_TOKEN
if (!token) throw new Error('缺少 CLOUDFLARE_API_TOKEN')
if (execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim()) {
  throw new Error('請先在乾淨的來源 checkout 建置部署產物')
}
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
execFileSync('git', ['merge-base', '--is-ancestor', sha, 'origin/main'])
execFileSync('npx', [
  '--offline', '--yes', 'wrangler@4',
  'pages', 'deploy', 'dist',
  '--project-name', 'donetick-frontend',
  '--branch', 'main',
  '--commit-hash', sha,
  '--commit-dirty=false',
], {
  stdio: 'inherit',
  env: {
    ...process.env,
    CLOUDFLARE_API_TOKEN: token,
    CLOUDFLARE_ACCOUNT_ID: '6a4778c7a2318f9e1026ac9c4d20add3',
    WRANGLER_SEND_METRICS: 'false',
  },
})
JS
```

先用 `npx --offline --yes wrangler@4 --version` 確認 CLI 可用；尚未快取時，使用 `npx --yes wrangler@4 --version` 取得官方套件，再重試。若 npm 查詢卡住，可從 `~/.npm/_npx/*/node_modules/wrangler/package.json` 找到已安裝的 v4，以 `node` 執行該套件的 `bin/wrangler.js`，其餘參數相同。

`--branch main` 選擇 Pages 正式環境；Git 來源使用已整合至 `origin/main` 的本次核准 SHA。完成條件：上傳成功，取得部署 URL，且 Pages 回報本次部署成功。

## 4. 驗證正式站

重新查詢 Pages 專案，確認 `canonical_deployment` 的 `environment` 為 `production`、`latest_stage.status` 為 `success`，且 `deployment_trigger.metadata.commit_hash` 等於本次來源 SHA。

再直接讀取正式網域，核對以下結果：

- `/chores` 的 HTML 引用本次建置的 JS 檔名，該 JS 與本機產物一致。
- 本次修改的圖示、翻譯或其他公開資產與產物一致，回應的 Content-Type 正確；SPA fallback 回傳 HTML 時，即使 HTTP 200 也算失敗。
- `/manifest.webmanifest` 與 `/sw.js` 符合本次產物；圖示變更另核對 manifest 中各 icon 與 HTML 的 favicon、Apple touch icon、Safari mask icon。
- 有瀏覽器可用時，驗證本次改動對應的畫面或操作。

讀取受阻時，可使用 `curl --user-agent 'Mozilla/5.0'`；核對快取時同時比較一般 URL、加新查詢參數的 URL，以及部署專屬 URL。先確定線上產物，再判斷瀏覽器是否仍使用舊版 Service Worker。

完成條件：部署狀態、來源 SHA 與正式網域資產全部一致。回報已部署的 commit、正式站連結及驗證結果；需要載入新版時，提示重新整理或套用 PWA 更新。
