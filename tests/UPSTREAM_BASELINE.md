# v1.2.78 上游測試基準

2026-12-04 同步的上游版本為 `v1.2.78`（`ede1c38236358770a52c3cdff447abc39c6345bf`）。

在隔離目錄匯出原始 tag，使用與合併工作區相同的 Node 與依賴執行 `node --test tests/*.test.mjs`：

| 來源         | 測試數 | 通過 | 失敗 |
| ------------ | -----: | ---: | ---: |
| 原始官方 tag |    116 |   86 |   30 |
| 合併後版本   |    140 |  110 |   30 |

兩次失敗名稱逐項比對相同，包含測試檔啟動失敗；它們不是全數已通過的測試。既有問題包括主題／啟動畫面原始碼斷言、設定導覽的 templates 目的地、任務列及離線測試缺少新版 import 替身，以及任務編輯器測試與發布版實作不一致。

可用 `git archive v1.2.78` 建立不含本地修改的快照，安裝該版依賴後重跑上面的命令。對照本次環境時，將快照的 `node_modules` 連到本專案已安裝的依賴，確保差異來自原始碼而非依賴版本。

本次必要回歸另由 `npm run release` 驗證；`npm run test:overview` 以 Playwright 驗證正式建置的自架總覽、搜尋、快速提醒與 Telegram 通知流程。瀏覽器測試攔截所有 API，不使用真實帳號或發送真實通知。首次執行先用 `npx playwright install chromium` 安裝瀏覽器；也可用 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` 指定既有 Chromium。
