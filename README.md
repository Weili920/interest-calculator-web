# interest-calculator-web

The [interest-calculator](https://github.com/Weili920/interest-calculator) Windows app as a web
page: deposits, loans and withdrawals worked out the way Taiwanese banks do, with the 二代健保
premium and income tax on interest included. It runs in any browser, on a phone too, and works
offline once opened.

**Open it: <https://weili920.github.io/interest-calculator-web/>**

- **One page, nothing to install.** About 120 KB, no frameworks, no sign-in. It can also be
  added to the home screen and then opens like an app, without a connection.
- **Traditional Chinese and English.** It follows the browser's language; the link at the bottom
  of the inputs switches.
- **Same math and rules as the desktop app.** The premium rate, the 儲蓄投資特別扣除額 and the
  tax brackets come from the desktop app's [`rules.json`](https://github.com/Weili920/interest-calculator/blob/main/rules.json),
  so a rule updated there updates both.
- **Your inputs stay in your browser.** They are kept in its local storage, never sent anywhere.
  Reading `rules.json` from GitHub is the page's only request besides loading itself.

## Use

Open the link above, pick a tab, fill in the fields, and the results update as you type.
[docs/PLAN.md](docs/PLAN.md) describes every feature and the rules the math follows.

**As an app on a phone:** in Chrome on Android, open the menu and choose "Add to Home screen" (or
"Install app"). In Safari on iPhone, tap Share, then "Add to Home Screen". On a computer, Chrome
and Edge show an install icon at the right of the address bar.

**Removing it:** remove the home screen icon (or uninstall the app from the browser), and clear
the site's data in the browser settings to forget the inputs.

**Requirements:** a current Chrome, Edge, Safari or Firefox.

## What it works out

- **存款 (savings):** 零存整付, 整存整付 and 存本取息, with simple or compound interest (yearly to
  hourly), rate changes over the term, inflation, the 二代健保 premium and how to split a deposit
  to avoid it, income tax at your bracket, what closing early gives back, and what it takes to
  reach a target.
- **貸款 (loans):** equal payments or equal principal, a grace period, rate changes, prepayments
  (shorter term or lower payment), fees and the 總費用年百分率, or the most you can borrow on a
  monthly budget.
- **提領 (withdrawals):** how long a sum lasts at a monthly draw that rises with inflation, or the
  most you can draw each month for a number of years.

Every tab has a chart, a table by year or month that copies to Excel or saves as CSV, and a pinned
baseline to compare against.

## How it works

The whole page is [`site/index.html`](site/index.html): its styles and math are the desktop app's
`src/ui.html`, with the text in both languages, a phone layout and touch support added.
[`site/sw.js`](site/sw.js) keeps a copy for offline use, and
[`site/manifest.webmanifest`](site/manifest.webmanifest) makes it installable.

Every push to `main` runs the tests and, when they pass, publishes `site/` to GitHub Pages
([test workflow](.github/workflows/test.yml)). A weekly [check](.github/workflows/rules.yml)
fetches the live `rules.json` and fails if its `schema` no longer matches this page's math.

## Develop

There is no build step: edit `site/index.html` and open it in a browser. To try the offline copy,
serve `site/` from `localhost` (service workers don't run from `file://`).

Tests (Node.js 22 or later):

```powershell
node tests/math.test.js
node tests/page.test.js
node tests/rules-online.test.js
```

The PNG icons come from `powershell -ExecutionPolicy Bypass -File tools/make-icons.ps1`.

## Disclaimer

The results are estimates to plan with. Your bank's figures can differ by its own rounding, rates
for closing early, and fees.
