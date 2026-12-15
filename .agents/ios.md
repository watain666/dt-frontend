# iOS 環境與 TestFlight

## 1. 準備環境與帳號

原生建置使用 macOS、Xcode 26+、Node.js 22+、Ruby/Bundler 與 CocoaPods；執行 `npm ci` 及 `bundle install`。Apple Developer 帳號需具備發行資格，App Store Connect 要先建立與 `IOS_APP_ID` 相同的 App。

在 Apple Developer 建立主 App、`${IOS_APP_ID}.widget`、`${IOS_APP_ID}.share` 三個識別碼與同一個 App Group。主 App 的簽章能力要符合既有 entitlements（Push、Sign in with Apple、Associated Domains、NFC、App Groups）；兩個 extension 也要加入相同 App Group。將 Apple Distribution 憑證及私鑰裝入建置機的 Keychain，安裝三份對應的 App Store provisioning profile。

完成條件：本機可使用該 Team 簽章，三份 profile 包含對應 App ID、憑證與能力。環境檔提供參數，不會代辦 Apple 帳號、建立憑證或安裝私鑰。

## 2. 填寫一份環境檔

```bash
cp .env.ios.example .env.ios.local
```

若 `.env.ios.local` 已存在，直接編輯原檔。欄位與範例以根目錄 `.env.ios.example` 為準；CI 可直接注入同名環境變數，其值優先於本機檔案。

`IOS_APP_ID` 用於主 App，Widget／分享 ID 自動追加 `.widget`／`.share`。App Group、Team、profile 名稱、前端 API／登入設定皆由同一份環境取得。`IOS_BUILD_NUMBER` 每次上傳遞增；三個 target 的版本同步使用 `package.json` 自訂版號的數字核心，保留 upstream 資訊於前端顯示。

Firebase 的 `GoogleService-Info.plist` 必須屬於本次 App ID，使用 XML 格式。腳本讀取其中的 iOS client ID 與 reversed client ID，分別供前端 Google 登入和 iOS 回呼使用。Web client ID 另填 `VITE_APP_GOOGLE_CLIENT_ID`，並確認自架後端接受該登入設定。Associated Domain 的網站仍需部署符合本 Team／App ID 的 Apple App Site Association。

`ASC_KEY_PATH` 指向本機 `.p8`；私鑰與 Firebase 檔可放 `.secrets/ios/` 或儲存庫外，路徑相對於專案根目錄解析。`.env.ios.local`、`.secrets/`、產生的 xcconfig 與複製到 iOS 工程的 Firebase 檔均排除於 Git。`VITE_*` 會進入前端資產，只填公開設定；簽章與 App Store Connect 欄位使用非 `VITE_` 名稱。

Vite 開發伺服器同時拒絕讀取私密環境、`.secrets`、本機 xcconfig 與簽章檔，包含直接下載、raw import 及檔案絕對路徑請求；新增其他本機密鑰存放位置時一併檢查此存取規則。

完成條件：`npm run ios:prepare` 通過，產生本機 `ios/App/Config.local.xcconfig` 與 Firebase 設定。這一步可在 Linux 驗證參數，不會建置或上傳。

## 3. 同步、封存與上傳

```bash
npm run ios             # 自架前端建置、設定準備及 Capacitor iOS 同步
npx cap open ios        # 在 Xcode 檢查或執行
npm run ios:build       # 重新建置並輸出 build/ios/Donetiaui.ipa
npm run ios:testflight  # 重新建置、簽章並上傳 TestFlight
```

四個命令按需要選用。`ios:testflight` 在建置前另檢查 ASC key ID、issuer ID 與私鑰路徑，接著建置 selfhosted 資產、同步 iOS、簽章，最後上傳。這些命令不會自行 bump、commit、合併或推送 Git；版本／發行來源依 [分支流程](git-workflow.md)與 [CHANGELOG 指引](changelog.md)。

舊 `scripts/release.sh` 的 iOS／雙平台流程不適用這套自架環境，iOS 使用上述 npm 指令；上游 Vaultwarden secrets 腳本亦不屬於此流程。

完成條件：實際 Mac 建置成功取得 IPA；上傳另確認 App Store Connect 處理完成並顯示正確 Bundle ID、Version、Build。現有 Fastlane 僅上傳，不會自動提交外部測試審核或邀請測試者。

## 4. 使用 GitHub Actions（無本機 Mac）

本儲存庫提供手動觸發的 [ios-testflight.yml](../.github/workflows/ios-testflight.yml)，在 GitHub Actions `macos-26` runner 上執行 Fastlane 打包與 TestFlight 上傳。

在 GitHub Repository Secrets 設定以下項目（base64 檔請使用 `base64 -w 0` 編碼）：

- `IOS_TEAM_ID`：10 碼 Apple Team ID
- `IOS_P12_BASE64`、`IOS_P12_PASSWORD`：Apple Distribution 憑證 `.p12`（可於 Linux 用 `openssl` 產生 CSR、上傳 Apple Developer 下載 `.cer` 後合成 `.p12`）與其密碼
- `IOS_PROFILE_APP_BASE64`、`IOS_PROFILE_WIDGET_BASE64`、`IOS_PROFILE_SHARE_BASE64`：三個 target 對應的 App Store `.mobileprovision`（workflow 會自動從檔案讀取 Profile 名稱並安裝）
- `IOS_GOOGLE_SERVICE_PLIST_BASE64`：XML 格式 `GoogleService-Info.plist`
- `VITE_APP_GOOGLE_CLIENT_ID`：Web Google OAuth Client ID
- `ASC_KEY_ID`、`ASC_ISSUER_ID`、`ASC_KEY_P8_BASE64`：App Store Connect API Key（僅上傳 TestFlight 需要）

公開設定（`IOS_APP_ID`、`IOS_APP_NAME`、`IOS_APP_GROUP`、`IOS_ASSOCIATED_DOMAIN`、`VITE_APP_API_URL`、`VITE_APP_REDIRECT_URL`）已內建本服務預設值，必要時可用 GitHub Repository Variables 覆寫。到 GitHub Actions 選擇 **iOS TestFlight → Run workflow** 即可建置並上傳；取消勾選 `upload` 可先只驗證簽章打包。

## 驗證範圍

`npm run test:ios-config` 驗證 dotenv／CI 優先順序、三個 target 共用設定、Firebase 一致性、私鑰預檢、建置順序與 Git 排除規則；Linux 的通過結果不代表 Xcode 簽章或 TestFlight 已成功。修改原生設定時仍需在 Mac 驗證 Xcode 建置、App Group 資料共享與登入回呼。
