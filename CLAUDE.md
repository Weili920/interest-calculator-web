# 利息計算器網頁版

桌面版 [interest-calculator](../Interest-Calculator) 的網頁版，放在 GitHub Pages（<https://weili920.github.io/interest-calculator-web/>），手機可用、可安裝成 PWA 離線開。功能與規則見 [docs/PLAN.md](docs/PLAN.md)。

共用規則在上一層的 [`CLAUDE.md`](../CLAUDE.md)，並行開發規則在 `../.automation/README.md`；這個專案是網頁，不是 C++ 桌面程式，例外如下：
- 沒有 exe、`build.ps1`、`src/version.h`，也不發 Release：push 到 `main`、測試過了就由 `test.yml` 的 `deploy` job 發布 `site/` 到 Pages
- 版號是 `site/index.html` 和 `site/sw.js` 兩邊的 `VERSION`（測試會檢查一致）；改了網頁要讓舊的離線快取失效就一起加
- 資料存瀏覽器的 localStorage（key `interest-calculator:state`），不是 `%LOCALAPPDATA%`

## 結構
- `site/index.html`：整個網頁（CSS／JS 內嵌）
  - 文字區 `// ---------- text (pure: no DOM) ----------`：`TEXT.zh`／`TEXT.en` 兩份字表，鍵要一致；`pickLang()` 依瀏覽器第一個語言判斷。HTML 裡的字用 `data-t`／`data-t-title`／`data-t-ph` 標鍵，`setLang()` 換語言時重填；HTML 裡寫的中文要和 `TEXT.zh` 一樣（測試會比對）
  - 數學區 `// ---------- math (pure: no DOM) ----------` 到 `// ---------- page ----------`：**原樣**取自桌面版 `src/ui.html`，不要在這裡改。桌面版數學改了就整段複製過來
  - 頁面區：和桌面版大致相同，差在文字全走 `T`（目前語言的字表）、金額格式走 `yuan()`／`amt()`、沒有 C++ host（複製用 Clipboard API、CSV 用下載）
  - 金額欄位：`prep()` 幫 `data-kind="money"` 的欄位加前後兩個單位（`.cur-before` NT$、`.cur-after` 元），CSS 依 `html[lang]` 顯示其中一個
- `site/sw.js`：離線快取；頁面 network-first，其他檔 cache-first。`FILES` 要列齊 `site/` 裡要離線用的檔（測試會檢查存在）
- `site/manifest.webmanifest`、`site/icons/`：圖示由 `tools/make-icons.ps1` 產生（設計同桌面版圖示）
- `rules.json` 不在這個 repo：頁面讀桌面版 repo 的那份（`RULES_URL`）。`BUILTIN_RULES` 要和它一致；`tests/rules-online.test.js` 會比對並提示

## 建置與驗證
- 沒有建置步驟。測試：`node tests/math.test.js`（數學，取自桌面版）、`node tests/page.test.js`（字表、數字解析、sw.js／manifest 檔案）、`node tests/rules-online.test.js`（要網路，每週由 `rules.yml` 跑）
- `tests/rules-online.test.js` 不用 `process.exit()`：Windows 上 fetch 收尾時呼叫會觸發 libuv assertion，改設 `process.exitCode`
- 看介面：headless Edge 的 `--window-size` 寬度有下限（約 500 px），手機寬度要用 CDP `Emulation.setDeviceMetricsOverride`（`mobile: true`）才準
  - 測 service worker／離線要從 `127.0.0.1` 的本機伺服器開（`file://` 不註冊），停掉伺服器再 reload 就是離線
  - CDP `Page.getInstallabilityErrors` 回空陣列 = 可安裝
  - 頁面在背景時 `focus()`／`blur()` 不會觸發 focus 事件：測整理輸入（100萬 → 1,000,000）要自己 dispatch `focusout`
  - 關 headless Edge 要對 `/json/version` 的 browser websocket 送 `Browser.close`，只 kill 啟動的行程會留下子行程佔著 profile 和連接埠

## 慣例
- 介面語言：繁體中文和英文（預設跟隨瀏覽器，頁面底部可切換，選了會記住）
- 圖表配色、金額捨入同桌面版
- 英文字串比中文長：新加的字要在 1120×760 和手機寬度都看一次，側欄一格（`.pair`）只有約 126 px
