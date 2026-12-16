# interest-calculator-web — plan

The [interest-calculator](https://github.com/Weili920/interest-calculator) Windows app as a web page
on GitHub Pages: the same math, rules and screens, in Traditional Chinese and English, usable on a
phone and installable as an app that opens offline. The feature sections below follow the desktop
app's plan; the names in them are the Chinese labels, and the English ones are in `TEXT.en` in
`site/index.html`.

## v0.1 (2026-12-16)

### Savings (存款)
- Three kinds:
  - 零存整付: initial principal plus a monthly deposit.
  - 整存整付: one deposit.
  - 存本取息: one deposit whose interest is paid out every month.
- Inputs: principal, monthly deposit (零存整付 only), annual rate, rate changes (up to 5: "from year N, rate R", as on the loan tab), inflation rate, term in years or months (switching the unit converts the value), compounding (not for 存本取息): simple / yearly / quarterly / monthly / daily / hourly, an optional target with what it measures (本利和: the amount back at maturity, or 利息: the interest alone; 存本取息 always the monthly payment), an income tax bracket (不計 or one of the rules' brackets, see Rules below), and whether to deduct the 二代健保 premium (on by default).
- Rules: every deposit goes in at the start of its month, the initial amount together with the first monthly one. Interest accrues monthly on the credited balance and is credited at the chosen frequency; any interest still uncredited is paid at maturity. Simple interest earns on the deposits only. Daily and hourly compounding grow the balance by 365/12 days (8,760/12 hours) each month. 存本取息 pays principal × rate ÷ 12, rounded to 元, each month. Each month uses the rate in force then. Other amounts are rounded to 元 only for display.
- 二代健保 premium: 零存整付 and 整存整付 pay all their interest at maturity in one payment, 存本取息 one payment a month. A payment of at least the rules' threshold (now 20,000 元) loses the rules' rate (now 2.11%) of itself, counting at most the rules' cap (now 1,000 萬元), rounded to 元.
- Shows:
  - 零存整付 and 整存整付: what comes back at maturity (after the premium), total deposited, interest, total return.
  - 存本取息: the monthly payment, the principal, yearly interest, total interest. With rate changes the monthly and yearly figures are the first year's.
- Facts under the summary:
  - The effective annual rate (quarterly, monthly, daily or hourly compounding), with one rate throughout.
  - 存本取息 with rate changes: each later payment change.
  - With a target: the monthly deposit (零存整付) or deposit (整存整付) that reaches it, the yearly rate the current plan needs (rounded up to 0.001%; only with one rate throughout), and how long the current plan takes. For 存本取息 the target is a monthly payment every month must reach: it shows the deposit and the rate needed. All of these count after the premium; where the premium starts, the search takes the smallest amount that still reaches the target.
  - With inflation above 0: what the maturity amount (or, for 存本取息, the principal) is worth in today's money, and the real annual rate (with one rate throughout).
  - The premium deducted, if any, and how to avoid it: split the deposit into k equal certificates (零存整付: k accounts each taking 1/k of the principal and the monthly deposit), with k the fewest that keep every interest payment under the premium's threshold. It saves the whole premium.
  - Income tax: with a bracket, the tax on each year's interest past the rules' 儲蓄投資特別扣除額 (now 270,000 元, taken to be unused by any other income) and the interest left after the premium and the tax. 零存整付 and 整存整付 count all their interest in the year they mature; 存本取息 counts each run of 12 months. The tax is not taken off the summary, since banks don't withhold it. With no bracket, a note when interest paid in one year passes the deduction.
- Comparison beside the chart: interest under every compounding mode, plus 存本取息 for a single deposit, with the difference from the current choice. Clicking a row switches to it.
- The line chart has two lines: total deposited and total value (for 存本取息, the principal and the principal plus interest received). The gap between them is the interest. It has one point per year end, or per month end when the term is 24 months or less. The table can show each year or each month.
- Closing early: a table column shows what comes back if the deposit is closed at the end of that row. The time it ran earns the rules' share of the rate (now 80%; banks use 80% of the posted rate for the shorter term, which is usually lower still, so this is an upper estimate). 零存整付 and 整存整付 return the deposits with that interest, less the premium (解約可領); 存本取息 returns the principal less what it was paid above that (解約退回本金). The last row is maturity, which pays in full.

### Rules (計算規則)
- The numbers that law or bank practice sets for savings: the 二代健保 premium's rate, threshold and cap, the 儲蓄投資特別扣除額, the income tax brackets, and the share of the rate a deposit closed early earns. None of them are fixed in the code.
- They live in `rules.json` at the root of the desktop app's repo, [Weili920/interest-calculator](https://github.com/Weili920/interest-calculator/blob/main/rules.json) (rates in %, amounts in 元, `updated`: the date they were last checked, `schema`: the shape of the math, now 1), so one file updates both. At start the page fetches it from `raw.githubusercontent.com` once; GitHub allows the cross-origin read. A copy of the last one fetched is kept with the saved state, and `BUILTIN_RULES` in `site/index.html` is the fallback for a first visit with no connection. Between the copy and the built-in ones, the later `updated` wins until the fetch answers; what the fetch returns always wins.
- A fetched file that fails the checks (`checkRules`: a missing field or a value out of range) is ignored. One with a higher `schema` is too, and the page says the math changed and to reload it: that is how a change in how a rule works (not just its numbers) reaches an old offline copy. This page's math then has to be updated from the desktop app's first.
- Under the savings inputs, 計算規則 folds open to two modes:
  - 依最新規定 (default) lists the rules in force and where they came from: up to date, no connection, a bad file online, or a newer schema.
  - 自訂 shows a field for each rule. A blank field follows the latest value, which shows in grey. The brackets are typed as a list (`5, 12, 20`); leaving the field tidies it to `5、12、20`. A wrong field turns red and opens the fold.
- The income tax choices follow the brackets in force. When they change, the choice moves to the nearest bracket.
- 恢復預設值 doesn't touch the rules (their ids start with `r-`, not a tab's prefix); switching back to 依最新規定 does that.
- `tests/math.test.js` checks that `BUILTIN_RULES` passes `checkRules`. `tests/rules-online.test.js` fetches the live `rules.json`, checks that this page accepts it, and prints a note when it differs from `BUILTIN_RULES`; a GitHub workflow runs it weekly.

### Loan (貸款)
- Two ways in:
  - Known amount: shows the payment.
  - Known monthly budget: shows the most that can be borrowed, so that no month's payment passes the budget. The last month is not counted, since it only clears rounding.
- Inputs: amount or budget, annual rate, rate changes (up to 5: "from year N, rate R"), term in years, grace period in years, optional fees (開辦費, 帳管費 and the like, paid up front), repayment method: equal payments (本息平均攤還) or equal principal (本金平均攤還), and prepayments (up to 5: "at the end of year N, amount A") with what happens after them: shorten the term (keep the payment) or lower the payment (keep the term).
- Rules: each month's interest = remaining principal × that month's rate ÷ 12, rounded to 元. During the grace period only interest is paid. When the grace period ends, the rate changes, or a prepayment lowers the payment, the payment is worked out again from the remaining principal and months. A prepayment in the grace period always lowers the later payment, since none is set yet. Equal payments: the payment is rounded to 元, and the last month clears what rounding left. Equal principal: principal per month = what is left ÷ the months left, rounded.
- Shows:
  - Known amount: the payment (equal payments) or the first payment (equal principal), counted after any grace period, plus total interest and total repaid. The third figure is the interest share (equal payments, no grace period), the payment during the grace period (equal payments with a grace period), or the last payment (equal principal).
  - Known budget: the amount, the payment, total interest, total repaid.
- Facts under the summary:
  - How much the payment drops each month (equal principal).
  - Each later payment change (equal payments with rate changes or prepayments).
  - With prepayments: the interest saved, how much sooner the loan ends, and that prepaying earns the loan rate, so it beats saving at any lower rate.
  - With fees: the 總費用年百分率, 12 × the monthly rate at which the payments (prepayments included) are worth the amount less the fees.
- Comparison beside the chart: both methods' first payment and total interest, with how much less interest equal principal costs. Clicking a row switches the method.
- The line chart shows principal repaid and interest paid each year, or each month for loans of 24 months or less. A last year shorter than 12 months shows as a drop at the end. Prepayments are not plotted: they show in the tooltip and as their own table column.

### Withdrawal (提領)
- Two ways in:
  - Known monthly draw: shows how long the money lasts (領不完 past 100 years).
  - Known number of years: shows the most per month (in 元) that lasts that long.
- Inputs: principal, monthly draw or years, yearly return, yearly raise of the draw (to keep up with inflation).
- Rules: each month the balance earns return ÷ 12, then the draw comes out; every 12 months the draw goes up by the raise. The last draw may be only what is left. No tax or fees.
- Shows: how long it lasts or the monthly draw (the first year's, with a raise), total drawn, interest earned, and what drawing only the interest would give each month.
- Facts: what the last month gets when it is short, that the money never runs out, and with a raise, the last year's monthly draw.
- Comparison beside the chart: draws 10% and 20% either side (rounded to 1,000 元) with how long each lasts, or 5 and 10 years either side with the most per month. Clicking a row switches to it.
- The line chart shows what is left and the total drawn, per year end, or per month end when it lasts 24 months or less. The table adds each period's draw and interest.

### Chart (all tabs)
- Lines are 2px with an 8px dot at the end, and the legend uses line keys. On hover, a vertical crosshair snaps to the nearest point, a dot marks each line there, and the tooltip lists every value at that point.

### All tabs
- Pin to compare: 釘選比較 keeps the current result as a baseline. The summary then shows how far each figure is from it, green when better and red when worse, until it is cleared with 取消比較. There is one baseline per tab.
- 複製 copies the table, as shown (each year or each month), as tab-separated text that pastes into Excel; if the browser blocks the clipboard, a message says so. 匯出 CSV downloads it as UTF-8 CSV with a BOM, so Excel reads the Chinese, named after the tab and the grouping (`存款明細-每年.csv`, in English `savings-yearly.csv`). Numbers go out without thousands separators.
- 恢復預設值 resets the current tab's inputs. It keeps the pinned baseline.
- Everything is remembered between visits: inputs, tabs, choices, rows, the pinned baselines, the rules mode and custom rules, the last rules fetched, and the language if it was switched. It lives in the browser's local storage (see Storage below); clearing the site's data starts fresh.

### Input
- Accepts commas, full-width digits, a 萬/億 or k/m (thousand, million) suffix, and % in rates. Leaving a field tidies it (100萬 → 1,000,000, 300k → 300,000). ↑/↓ change the value by one step, Shift by 10 steps. Focusing a field selects its text.
- A wrong field turns red and shows what is wrong; the results show — until it is fixed. In the rate-change and prepayment rows, the wrong cell turns red and the row's error shows on the list's label.

### Languages
- Traditional Chinese and English, with every word of the page in `TEXT` in `site/index.html` (the same keys in both; `tests/page.test.js` checks them).
- The first visit follows the browser: Chinese when the first language it asks for is any Chinese (`zh`, `zh-TW`, `zh-Hant`, `zh-CN`...), English otherwise. The link at the bottom of the inputs (English / 中文) switches, and the choice is remembered; until then each visit follows the browser again.
- Amounts: in Chinese `1,000 元` and the 萬/億 reading (`100 萬元`); in English `NT$1,000` and K/M/B (`NT$1M`). Money fields show 元 after the number in Chinese and NT$ before it in English. The chart's axis uses 萬/億 or K/M/B.
- The bank terms keep their Chinese names in the English tooltips of the savings kinds (Monthly = 零存整付, Lump sum = 整存整付, Payout = 存本取息).
- Switching keeps every input. A pinned baseline keeps the description it was pinned with.

### Phones and touch
- Under 760 px wide the inputs and the results stack into one scrolling column; the table scrolls inside its card, at most 70% of the screen high. Inputs use 16 px text so phones don't zoom in on them, and fields bring up the number pad.
- Touching the chart shows the nearest point's tooltip, which stays after the finger lifts; sliding sideways moves it, and a touch elsewhere hides it. A mouse works as on the desktop app.
- The page respects the safe areas of phones with a notch when opened from the home screen.

### Offline and install
- `site/sw.js` (a service worker) keeps a copy of the page and its icons. The page itself always comes from the network first, so a new version shows on the next visit; without a connection the copy opens. The rules then come from the saved state (see Rules).
- `site/manifest.webmanifest` makes the page installable (standalone, dark, the percent-sign icon). The icons are `site/icons/`: `icon.svg` and PNGs drawn by `tools/make-icons.ps1` (192 and 512 px, a 512 px maskable one, and a 180 px one for iOS).
- The version is `VERSION` in both `site/index.html` and `site/sw.js` (`tests/page.test.js` checks they match); changing it drops the old offline copy. It shows at the bottom of the inputs, with a link to this repo.

### Deployment
- Every push to `main` runs the tests; when they pass, the `deploy` job publishes `site/` to GitHub Pages: https://weili920.github.io/interest-calculator-web/. Pull requests only run the tests.
- A weekly workflow (`rules.yml`, also run by hand) runs `tests/rules-online.test.js`.

### Storage
- Local storage key `interest-calculator:state` (every github.io page of the account shares one origin, so the key carries the page's name). The value is JSON: `{ fields: { id: text }, checks: { id: bool }, segs: { id: value }, lists: { id: [[cell, ...], ...] }, pinned: { tab: { desc, hero, stats } }, rulesCache: <rules.json as last fetched>, lang: 'zh' | 'en' | null }`.
- It is written 300 ms after the last change. Nothing else is stored, and nothing leaves the browser.
