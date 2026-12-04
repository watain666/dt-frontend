# CHANGELOG

本檔案依 Git 歷史整理，使用發行 commit 作為每一段的邊界，最新版本列在最上方。
自訂版使用獨立的 Semantic Versioning，`+upstream.X.Y.Z` 保留官方基底版本，完整規則見 [VERSIONING.md](VERSIONING.md)。

## [**v1.0.0+upstream.1.2.28**](https://github.com/watain666/dt-frontend/commit/80e443fe26df352b9b558e107f94ca14aefeaa94) — 2026-12-04

這是此 fork 的第一個自訂正式版本，彙整自官方基底以來的調整；先前畫面上的 `1.2.28` 是官方版號，不代表這些調整沒有發生。

官方基底：Donetick Frontend **v1.2.28**（[commit 944d1b3](https://github.com/donetick/frontend/commit/944d1b34470971f5987c1a6dd9a28bc586147971)）。

### 新增

- [commit ed43e0c](https://github.com/watain666/dt-frontend/commit/ed43e0cf1f2a7844b507e770dbc23644369e9491)、[commit edc8160](https://github.com/watain666/dt-frontend/commit/edc8160c559083be816ee64c5be94ec16116c18e)：補齊全站台灣繁體中文，涵蓋登入、任務、排程、通知、群組、設定、統計、表單驗證與文字編輯器，採用台灣慣用字詞。
- [commit edc8160](https://github.com/watain666/dt-frontend/commit/edc8160c559083be816ee64c5be94ec16116c18e)：讓星期、月份、角色、時間單位、動態筆數及選項文字隨語言切換，保留使用者輸入與日期偏好，並將英文及繁中翻譯資源納入 PWA 離線快取。
- [commit cd76782](https://github.com/watain666/dt-frontend/commit/cd76782d81e364ef95432053783c9e5158af7ae1)：已設定 Google Client ID 的自架環境可使用 Google 登入。

### 修正

- [commit 3889e7d](https://github.com/watain666/dt-frontend/commit/3889e7d8398b7870b6f92ca77422adeb9190c95a)：修正正式版打包載入兩份 Moment，導致繁中介面仍顯示英文星期及 `2 days ago`；日期分組改為「12/2（星期三）」等台灣格式。
- [commit fbe5ca0](https://github.com/watain666/dt-frontend/commit/fbe5ca0a898fe08ad5cc0db149dd3d30a8736034)：行事曆日期格只顯示數字，移除重複的「日」。
- [commit 36b1a32](https://github.com/watain666/dt-frontend/commit/36b1a325e10af41ca0ea461db0ffa5a5ee51cfc2)：Telegram 通知設定改為自架 bot [@DonetickTiauiBot](https://t.me/DonetickTiauiBot)。
- [commit 8ce4ff5](https://github.com/watain666/dt-frontend/commit/8ce4ff504ce9ee888339797daca65abeb21f2b62)：補上 Cloudflare Pages 建置輸出設定，支援自架前端部署。

### 發行與驗證

- [commit 80e443f](https://github.com/watain666/dt-frontend/commit/80e443fe26df352b9b558e107f94ca14aefeaa94)：建立自訂 SemVer 與官方基底雙版號，側邊選單分別顯示「自訂版 v1.0.0」與「官方基底 v1.2.28」，另保留後端 API 版本資訊。
- [commit 80e443f](https://github.com/watain666/dt-frontend/commit/80e443fe26df352b9b558e107f94ca14aefeaa94)：新增版號檢查與遞增工具，同步更新 `package.json`、`package-lock.json` 的兩個根版號，依變更範圍選擇主版號、次版號或修訂號。
- [commit b0d976f](https://github.com/watain666/dt-frontend/commit/b0d976fd06cfc25be1c0bb51089b2e816e18132e)、[commit 3889e7d](https://github.com/watain666/dt-frontend/commit/3889e7d8398b7870b6f92ca77422adeb9190c95a)：加入翻譯鍵與插值檢查、語言切換測試、數字日期格測試，以及正式打包後的星期與相對時間回歸測試。

快速輸入的自然語言解析仍沿用英文語法；說明及解析結果會依介面語言顯示。
