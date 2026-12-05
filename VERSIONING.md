# 自訂版號與發行規則

此 fork 自 `1.0.0+upstream.1.2.28` 起使用自己的 Semantic Versioning。
前面的 `MAJOR.MINOR.PATCH` 是自訂版號；`+upstream.X.Y.Z` 是官方基底，只有同步上游時才更新。
建置資訊不參與 SemVer 排序，因此每次正式發行都必須遞增自訂版號，不能只變更 `upstream`。

| 變更範圍                                       | 遞增方式 | 範例                    |
| ---------------------------------------------- | -------- | ----------------------- |
| 不相容的公開介面、後端需求、設定或資料格式變更 | 主版號   | `2.0.0+upstream.1.2.28` |
| 相容的新功能或重要使用者能力                   | 次版號   | `1.1.0+upstream.1.2.28` |
| 問題修正、文案、樣式、文件或維護，未新增能力   | 修訂號   | `1.0.1+upstream.1.2.28` |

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

此工具目前處理正式版 `X.Y.Z+upstream.X.Y.Z`；不把 `-tiaui.N` 當作正式版遞增，因為 SemVer 會將其視為預發版。
若同時準備 Android 原生版，可加 `--native`，將自訂數字核心寫入 Android 並遞增 versionCode。iOS 在 `ios:prepare`／打包時直接讀取本檔案所定義的自訂數字核心，Build 使用 `.env.ios.local` 的 `IOS_BUILD_NUMBER`，保留 Xcode 的環境變數設定；每次 TestFlight 上傳需提高該 Build。一般網頁／PWA bump 不會更動原生 App 專案。

## CHANGELOG 與提交邊界

1. 確定發行範圍；保留且排除未完成或未提交的其他工作。
2. 使用繁中更新 `CHANGELOG.md`，最新版本置頂，以使用者可見的變更說明結果，連結負責的 PR 或 commit。
3. 遞增版號，確認最新 CHANGELOG 標題的完整版本一致。已發行版本的內容與 tag 不可事後覆寫。
4. 執行 `npm run release` 與 `git diff --check`。`release` 只會檢查、測試並建置自架前端，不會自動選擇 bump、部署、提交或推送。
5. 僅提交本次發行檔案，主旨使用 `chore(release): publish frontend vX.Y.Z+upstream.A.B.C`。
6. 取得發行 commit 的完整 SHA，另建 `docs(changelog): link vX.Y.Z+upstream.A.B.C release commit`，將 CHANGELOG 標題連結到發行 commit；不能 amend 發行 commit 來填入自己的 SHA。
7. 發行 tag 使用完整版本 `vX.Y.Z+upstream.A.B.C`，指向發行 commit。依已授權的目標部署或推送，並確認線上版本與建置產物一致。

版本的唯一來源是 `package.json.version`，畫面從這個值拆出自訂版與官方基底。PWA 的 Service Worker 由 Vite 依資產雜湊產生，無須另維護手寫快取版號。
