# CHANGELOG

本檔案依 Git 歷史整理，使用發行 commit 作為每一段的邊界，最新版本列在最上方。
自訂版數字核心依 Semantic Versioning 遞增，完整格式使用 `X.Y.Z.baseon.A.B.C` 保留官方基底版本；已發行標題保留原始版號，完整規則見 [VERSIONING.md](VERSIONING.md)。

## [**v1.6.0.baseon.1.2.86**](https://github.com/watain666/dt-frontend/commit/bb3d90d4c7755537fe51eaafcff53c1c0e835090) — 2026-12-22

### 新增

- 同步官方前端 [`v1.2.86`](https://github.com/donetick/frontend/tree/v1.2.86)（`5bdbef6b`）：導入新版行事曆檢視、整合任務檢視／建立與單一快速新增入口、重新設計的日常範本庫（新增 6 組日常範本，共 39 組／282 項任務，支援搜尋排序）、精簡設定導覽與搜尋、下拉重新整理、自架儲存空間用量顯示、搜尋包含已封存任務，以及子路徑／Ingress 部署支援。
- 補齊 363 項新版介面台灣繁體中文翻譯與 6 組新範本繁中內容，全站延續 Donetiaui 品牌名稱與台灣用語，並於範本瀏覽支援中文與英文關鍵字搜尋。
- 服務品牌與原生識別碼更名為 Donetiaui（[#19](https://github.com/watain666/dt-frontend/pull/19)），新增 iOS Fastlane TestFlight 手動部署工作流程（[#20](https://github.com/watain666/dt-frontend/pull/20)）。
- 導入 `.baseon.` 正式版本格式並於設定頁相容轉換舊 API `+upstream` 格式顯示（[#9](https://github.com/watain666/dt-frontend/pull/9)）。

### 修正

- 依圈子隔離離線任務快取與同步游標，並修正個人檔案 `circleID` 契約、損毀快取時的線上讀取備援與 PWA 更新崩潰問題（[#12](https://github.com/watain666/dt-frontend/pull/12)、[#13](https://github.com/watain666/dt-frontend/pull/13)、[#14](https://github.com/watain666/dt-frontend/pull/14)、[#15](https://github.com/watain666/dt-frontend/pull/15)）。
- 統一所有日曆格線以純數字顯示日期（[#10](https://github.com/watain666/dt-frontend/pull/10)），修正任務編輯器、看板與智慧洞察篩選標題的繁中翻譯（[#11](https://github.com/watain666/dt-frontend/pull/11)、[#16](https://github.com/watain666/dt-frontend/pull/16)、[#17](https://github.com/watain666/dt-frontend/pull/17)、[#18](https://github.com/watain666/dt-frontend/pull/18)）。

### 驗證

- 完整發行檢查 `npm run release` 通過（含版本檢查、`lint:ci`、版本／圈子快取／輪值／i18n 6,189 筆繁中翻譯與全部 39 組範本／快速提醒／通知測試、自架版建置與 PWA 檢查）。
- iOS 設定測試與同步新增之上游單元測試（`chore-card-helpers`、`task-templates`、`global-search-archive` 等）皆通過。

## [**v1.5.3+upstream.1.2.81**](https://github.com/watain666/dt-frontend/commit/819002afbaf994c1103cd3a8175ce0a5b39e9d33) — 2026-12-08

### 修正

- 全站繁中翻譯檔保留 Donetick 品牌原名，包含 Donetick Bridge、連線狀態、回饋及新手引導，移除音譯名稱。
- 首頁任務摘要、快速新增點數選項、編輯器摘要及點數圖表提示使用中文點數文字。
- 修正設定每週起始日時覆寫中文日期資料的問題，讓看板與其他任務卡片的相對日期持續顯示「5 天後」等繁中內容。
- 修正獎勵、兌換申請、標籤、物品及其他頁面殘留的簡體中文，統一使用台灣繁中用語。
- 翻譯全部 33 組內建範本及 253 項任務，涵蓋標題、說明、選配項目、預設物品名稱與排程顯示；支援中文搜尋及繁中任務匯入，保留原始排程與使用者輸入內容。

### 驗證

- 完整發行檢查與 12 項 i18n 回歸通過，包含全站品牌名稱、繁中文案、全部 33 組範本／253 項任務的匯入及日期設定呼叫流程。
- 11 項瀏覽器測試通過，涵蓋點數提示、相對日期、四種空白狀態、Donetick Bridge，以及範本選擇、星期調整與匯入預覽。

## [**v1.5.2+upstream.1.2.81**](https://github.com/watain666/dt-frontend/commit/4ba67c8b8f55b429c9004157bd8f00d29fe2bbe7) — 2026-12-08

### 修正

- 補齊任務清單內建分組的繁中名稱，包含今天、明天、進行中、待審核、已逾期、未來 7 天、本月稍後、優先順序及未知日期。
- 自訂標籤名稱維持使用者輸入，避免把名為 Today 等文字的標籤誤當成內建分組翻譯。

### 驗證

- 10 項 i18n 回歸、完整發行檢查與 8 項瀏覽器測試通過，包含內建優先順序名稱、自訂標籤保留，以及畫面上不再出現英文 Today 分組。

## [**v1.5.1+upstream.1.2.81**](https://github.com/watain666/dt-frontend/commit/fde42713eb127e7f53b1c2910b8962a3b879c5ba) — 2026-12-08

### 修正

- 搜尋框保留 Donetick 品牌原名，顯示「搜尋 Donetick」。
- 任務清單的 Anytime 分組改為「隨時皆可」，未設定截止日期的標籤也使用繁中；分組名稱隨介面語言切換更新。
- 首頁與任務卡片的當晚到期時間改為「今晚 09:00」，修正英文 Today 與中文時段混用；保留 24 小時制及僅指定日期的顯示方式。

### 驗證

- 10 項 i18n 檢查通過，包含正式 bundle 的品牌文案、分組、12／24 小時制、跨日、僅日期及中英切換回歸。
- 完整發行檢查及 8 項瀏覽器測試通過，新增首頁晚間時間與任務清單品牌／分組的實際畫面檢查。

## [**v1.5.0+upstream.1.2.81**](https://github.com/watain666/dt-frontend/commit/77c2d5d68824a4832410bbe15cd59a8fccd09d3e) — 2026-12-07

### 新增

- 同步官方前端 `1.2.81` 公開來源 [`9c2c38dd`](https://github.com/donetick/frontend/commit/9c2c38dd4006e55146de56eef8c09c8971a619a7)，加入自訂輪值順序、依完成次數／每週／每月交接、API 權杖的個別權限與共用頁面操作選單。
- 補齊輪值與 API 權限設定的台灣繁中文案，保留快速提醒、Telegram 提醒、版號資訊與既有自架設定。
- 側邊欄保留前端自訂版與官方基底版號，並顯示後端回傳的 API 自訂版本與 upstream 基底。

- iOS 打包改由 `.env.ios.local`／CI 環境統一提供 Team、Bundle ID、App Group、簽章描述檔與自架前端設定，提供 `.env.ios.example`、設定檢查、IPA 建置與 TestFlight 上傳指令。
- 主 App、Widget 與分享擴充功能共用原生版號及本機產生的 Xcode 設定；Google 回呼與 iOS client ID 由匹配 App ID 的 Firebase 設定讀取，私鑰與本機設定排除於 Git。

### 維護

- 開發伺服器阻擋 `.secrets`、本機 Xcode 設定及簽章檔下載，包含 raw import 與檔案絕對路徑請求。
- 自訂版以本 fork 的 `main` 為主幹，新工作使用 `feat/*` 並透過 PR 合回；部署指引限定已整合至主幹的來源，移除直接合併 `develop` 的舊指令。
- PR 翻譯檢查與 Crowdin 分支清理使用 `pull_request` 事件，避免公開儲存庫的事件政策阻止工作流程啟動；翻譯檢查維持執行 base 分支程式與唯讀權限。
- 修正導致 GitHub Build validation 失敗的 import、export 與解構排序；發行指令加入完整 CI 格式檢查，讓相同問題能在發布前被攔下。
- Build validation 改由 `main` 推送或 PR 觸發，避免同次發布因功能分支、版本 tag 重複檢查而寄出多封通知；同一分支的新提交會取消尚未完成的舊檢查。
- CI 依 lockfile 使用 `npm ci` 安裝相同版本的依賴。

### 驗證

- 完整發行檢查、10 項輪值指派、12 項 iOS 設定與 7 項瀏覽器檢查通過，包含快速提醒、Telegram 提醒與群組設定保留；PWA 已驗證快取 26 份英文／繁中詞庫。

- 12 項 iOS 設定／流程檢查（含實際開發伺服器存取阻擋）、Fastlane Ruby 語法與參數測試、既有 24 項客製回歸、自架前端建置與 PWA 詞庫檢查通過。尚未使用實際 Apple 憑證於 Mac 簽章或上傳 TestFlight。

## [**v1.4.3+upstream.1.2.78**](https://github.com/watain666/dt-frontend/commit/de3aba2d6fb3ff576bd907029f290ea13a978746) — 2026-12-04

### 修正

- 選好截止時間後，清除用的 X 收進日期按鈕內並預留文字空間，避免壓到旁邊的「重複」按鈕；維持獨立按鈕與鍵盤操作。
- 修正清除截止時間按鈕的繁中輔助標籤。

### 驗證

- 7 項瀏覽器檢查通過，新增桌面、390px 手機深色與 320px 窄螢幕的選取時間、X 與文字及相鄰按鈕間距、清除時間操作檢查。
- 24 項客製回歸、自架正式建置及 26 份 PWA 詞庫快取檢查通過。

## [**v1.4.2+upstream.1.2.78**](https://github.com/watain666/dt-frontend/commit/4a4e1a95e1f8581292c4d0c30a34d2389bad74bc) — 2026-12-04

### 修正

- 快速提醒時間按鈕與任務輸入框保留間距，窄螢幕換行時也不會貼住其他控制項。
- 「5 分鐘後」「30 分鐘後」「今晚／明晚」「明早」改用與既有截止時間等欄位一致的中性色外框、膠囊圓角與按鈕高度，並沿用淺色／深色主題。

### 驗證

- 7 項瀏覽器檢查通過，涵蓋既有任務操作，以及桌面、390px 手機與 320px 窄螢幕的快速提醒間距、樣式與邊界；另核對手機深色主題。
- 24 項客製回歸、自架正式建置及 26 份 PWA 詞庫快取檢查通過。

## [**v1.4.1+upstream.1.2.78**](https://github.com/watain666/dt-frontend/commit/d67dafd60e718a397fbeb5c42c27c33747ef11cf) — 2026-12-04

### 修正

- 補回 PWA 的英文與台灣繁中離線快取，涵蓋新版所有翻譯命名空間；避免重新整理或離線啟動時遺失介面文字。
- 發行流程加入建置產物檢查，確認每個英文／繁中詞庫都已列入 Service Worker 快取且內容與來源一致。

## [**v1.4.0+upstream.1.2.78**](https://github.com/watain666/dt-frontend/commit/7b08b97d57f447fd4a39bf292e8ef1e8c26b391c) — 2026-12-04

### 新增

- 同步官方最新發布標籤 [v1.2.78](https://github.com/donetick/frontend/releases/tag/v1.2.78)，加入「總覽」（`/home`）：查看逾期、今天到期、待審核、即將到期任務，以及群組、專案與篩選概況。
- 加入全域搜尋、新版導覽與可自訂首頁區塊；首頁可直接新增或操作任務。
- 補齊新版翻譯命名空間的台灣繁中詞庫，校對總覽與主要導覽用語。

### 保留與調整

- 將自架 Google 登入、Telegram 即時提醒與預設家庭群組接回新版介面；提醒傳送失敗時保留輸入，傳送期間避免重複提交。
- 保留快速提醒時間快捷鍵、台灣日期顯示與雙版號資訊。
- 網站、PWA 與原生 App 品牌圖示統一使用壁虎圖案，保留各平台所需尺寸。

### 驗證

- 自訂版號、繁中切換與日期、快速提醒、通知功能與錯誤處理共 24 項回歸測試通過；selfhosted 正式建置通過。
- 4 項瀏覽器測試通過，涵蓋自架總覽與搜尋、快速提醒儲存、Telegram 傳送路徑及通知編輯頁的既有群組設定；API 使用測試替身，沒有對真實任務或群組送出測試通知。
- 全套 Node 測試的 30 項失敗可在未修改的官方 v1.2.78 重現；合併後沒有新增失敗。基準與重現方式見 [tests/UPSTREAM_BASELINE.md](tests/UPSTREAM_BASELINE.md)。

## [**v1.3.0+upstream.1.2.28**](https://github.com/watain666/dt-frontend/commit/d436c7ad79f814bf57f8ccbbf80297c304676bb6) — 2026-12-04

### 新增

- 開啟任務通知時，自動勾選「指定群組」並帶入 `Donetick 家庭代辦`（`-5515932864`），不用再選群組或輸入 ID。
- 切換通知或指定群組時保留已輸入的其他群組 ID，仍可手動取消群組通知。

## [**v1.2.1+upstream.1.2.28**](https://github.com/watain666/dt-frontend/commit/448104949f6d5ee253247535fc2c39f87a01b533) — 2026-12-04

### 修正

- 指定 Telegram 群組的共用任務只通知群組，不再另外傳送私人提醒；私人任務保留個人收件位置。
- 更新即時提醒與任務編輯頁說明，指定群組時不再顯示個人提醒為已勾選。

### 驗證

- 後端測試涵蓋即時提醒、排程與完成通知的群組優先規則，以及私人任務、私人專案與未設定個人 Telegram 的情況。

## [**v1.2.0+upstream.1.2.28**](https://github.com/watain666/dt-frontend/commit/a7de27a80ab82212e30a339466a6cf66416d3629) — 2026-12-04

### 新增

- 自架站的「傳送提醒」可即時傳送至任務已設定的 Telegram 私訊與群組，也允許傳送給自己；不會改動任務到期時間或原本的排程。
- 依後端回報的 Telegram 功能狀態顯示可用操作，並在畫面說明收件對象與傳送結果。

### 修正

- 修正非同步檢查被當成布林值，導致自架站錯誤啟用官方 App 推播操作的問題。
- 顯示缺少負責人、未設定 Telegram 或傳送失敗等具體原因；失敗時保留自訂訊息，傳送期間避免重複提交。
- 私人任務僅傳送至有權查看任務的個人收件位置，不傳送到共享群組。

### 驗證

- 加入功能可用性與錯誤訊息測試；後端涵蓋私人及群組收件位置、權限、重複收件位置、供應商失敗與既有 App 推播行為。

## [**v1.1.0+upstream.1.2.28**](https://github.com/watain666/dt-frontend/commit/a6a035434c6cff46500601d924b6e5786405d551) — 2026-12-04

### 新增

- 快速新增任務可直接選擇「5 分鐘後」、「30 分鐘後」、「今晚」或「明早」，選好時間即啟用到期提醒。
- 將重複、指派、標籤及其他詳細設定收進「更多選項」，簡單提醒只需輸入名稱、選時間、建立。

### 修正

- 補上快速新增的提醒啟用旗標，避免已選提醒時間卻被後端忽略；預設只在到期時提醒一次。
- 日期與時間改為一起儲存，修正首次選擇自訂時間時遺失時間的問題。
- 日期快捷鍵保留本機日期，修正台灣時區按「明天」卻存成今天的問題。
- 建立失敗時保留草稿並可直接重試，送出期間避免重複提交。

### 驗證

- 加入提醒資料與跨日快捷時間測試；已驗證手機尺寸新增、首次自訂日期時間，以及失敗後重試。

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
