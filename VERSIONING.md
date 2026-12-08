# 自訂版號與發行規則

此 fork 的自訂數字核心 `MAJOR.MINOR.PATCH` 依 Semantic Versioning 遞增，完整版號使用 `MAJOR.MINOR.PATCH.baseon.X.Y.Z`。
前面的 `MAJOR.MINOR.PATCH` 是自訂版號；`.baseon.X.Y.Z` 是官方基底，只有同步上游時才更新。
完整版號是本專案的自訂格式，不是標準 SemVer 字串；比較版本或填入原生 App 版本時，使用前面的自訂數字核心。每次正式發行都必須遞增自訂版號，不能只變更官方基底。

目前前端完整版號為 `1.5.3.baseon.1.2.81`，`package.json` 與 lockfile 必須儲存此格式，不能只在畫面轉換。舊版使用的 `+upstream.X.Y.Z` 停止用於新版本；此次格式遷移保留數字核心與官方基底，不另提高版本。已發行的 CHANGELOG 標題與 tag 保留原樣，版本檢查僅在核對歷史標題時接受舊格式。

| 變更範圍                                       | 遞增方式 | 範例                  |
| ---------------------------------------------- | -------- | --------------------- |
| 不相容的公開介面、後端需求、設定或資料格式變更 | 主版號   | `2.0.0.baseon.1.2.28` |
| 相容的新功能或重要使用者能力                   | 次版號   | `1.1.0.baseon.1.2.28` |
| 問題修正、文案、樣式、文件或維護，未新增能力   | 修訂號   | `1.0.1.baseon.1.2.28` |

先確認整個發行範圍，再決定遞增層級。不能因為最後一筆 commit 是修正，就把包含新功能的版本發成修訂版。
官方手機 App、後端 API 版本與此前端 fork 版本各自獨立；畫面顯示三者中的前端自訂版、官方前端基底與 API 版本，不能混用。

## 準備下一版

```bash
npm run bump:patch
npm run bump:minor
npm run bump:major
```

以上命令擇一執行，會保留官方基底，並同步更新 `package.json` 與 `package-lock.json` 的兩個根版號。
同步上游時可指定新的官方基底，例如：

```bash
node bump-version.js minor --upstream 1.2.29
```

只有建立第一個自訂版本或明確指定目標時使用 `--set`：

```bash
node bump-version.js --set 1.0.0 --upstream 1.2.28
```

此工具只接受正式版 `X.Y.Z.baseon.X.Y.Z`，不接受舊 `+upstream` 或預發版格式；`--upstream` 參數維持用來指定官方基底。
若同時準備 Android 原生版，可加 `--native`，將自訂數字核心寫入 Android 並遞增 versionCode。iOS 在 `ios:prepare`／打包時直接讀取本檔案所定義的自訂數字核心，Build 使用 `.env.ios.local` 的 `IOS_BUILD_NUMBER`，保留 Xcode 的環境變數設定；每次 TestFlight 上傳需提高該 Build。一般網頁／PWA bump 不會更動原生 App 專案。

## CHANGELOG 與提交邊界

1. 確定發行範圍；保留且排除未完成或未提交的其他工作。
2. 使用繁中更新 `CHANGELOG.md`，最新版本置頂，以使用者可見的變更說明結果，連結負責的 PR 或 commit。
3. 遞增版號，確認最新 CHANGELOG 標題的完整版本一致。已發行版本的內容與 tag 不可事後覆寫。
4. 執行 `npm run release` 與 `git diff --check`。`release` 只會檢查、測試並建置自架前端，不會自動選擇 bump、部署、提交或推送。
5. 僅提交本次發行檔案，主旨使用 `chore(release): publish frontend vX.Y.Z.baseon.A.B.C`。
6. 取得發行 commit 的完整 SHA，另建 `docs(changelog): link vX.Y.Z.baseon.A.B.C release commit`，將 CHANGELOG 標題連結到發行 commit；不能 amend 發行 commit 來填入自己的 SHA。
7. 發行 tag 使用完整版本 `vX.Y.Z.baseon.A.B.C`，指向發行 commit。依已授權的目標部署或推送，並確認線上版本與建置產物一致。

版本的唯一來源是 `package.json.version`，建置、回報與畫面都讀取此完整版號，畫面僅補上 `v` 前綴。Sidebar 使用兩行 `v1.5.3.baseon.1.2.81`、`API: v1.1.0.baseon.0.1.91`；設定頁使用 `v1.5.3.baseon.1.2.81 (API: v1.1.0.baseon.0.1.91)`。API 版本由伺服器獨立提供，前端相容舊 API `+upstream` 格式並轉為 `.baseon` 顯示。PWA 的 Service Worker 由 Vite 依資產雜湊產生，無須另維護手寫快取版號。
