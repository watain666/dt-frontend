# 自訂版主幹與功能分支

`origin` 指向 `watain666/dt-frontend`，其中 `main` 是自訂版唯一主幹、GitHub 預設分支與正式發行整合點。`upstream` 指向 `donetick/frontend`，供取得官方版本；官方的分支狀態不代表本 fork 的版本狀態。

## 1. 從主幹開工作分支

先檢查工作區與現有分支，保留其他未完成修改。乾淨工作區使用：

```bash
git fetch origin main
git switch main
git merge --ff-only origin/main
git switch -c feat/功能名稱
```

新功能、修正與維護都使用一事一支的 `feat/*`，完成後合回本 fork 的 `main`。需要平行工作時，從 `origin/main` 建立獨立 worktree。既有 `feature/global-i18n`、`feature/selfhosted-zh-tw` 與 `develop` 保留歷史參照用途，新工作依上述流程開始。

完成條件：工作分支名稱為 `feat/*`，基於最新自訂版主幹，且其他工作完整保留。

## 2. 驗證並建立 PR

依變更執行必要測試；程式碼修改包含 `npm run lint:ci`，發行另依 [CHANGELOG 指引](changelog.md)。純文件變更檢查格式與連結即可。

```bash
git push -u origin feat/功能名稱
gh pr create --repo watain666/dt-frontend --base main --head feat/功能名稱
```

工具操作一律明確指定本 fork 與 `main`，避免 fork 工具預設選到官方儲存庫。CI 的實際觸發條件以 `.github/workflows/` 為準。

完成條件：PR 的 head 為本次 `feat/*`，base 為 `watain666/dt-frontend:main`，修改範圍與驗證結果可供檢查。

## 3. 合回主幹

確認 PR 檢查通過且符合本次已授權的合併範圍，再以 merge commit 合入 `main`，保留功能分支的整合紀錄。合併後：

```bash
git fetch origin main
git switch main
git merge --ff-only origin/main
```

完成條件：遠端 `main` 已包含 PR、本機回到與 `origin/main` 一致的主幹、合併後的 CI 通過。正式上線另依 [部署指引](deployment.md)，從已整合至 `origin/main` 的 commit 發行；合併與部署分別驗證。

## 同步官方版本

先確認要同步的官方 release/tag，從本 fork 的 `main` 開 `feat/sync-upstream-版本`，再於該分支整合上游、保留客製功能、測試並建立以本 fork `main` 為 base 的 PR。版號沿用 [VERSIONING.md](../VERSIONING.md) 的自訂版本與 upstream 基底規則。
