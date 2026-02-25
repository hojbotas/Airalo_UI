# Airalo UI Tests – README

## 1. Setup

### Prerequisites

- Node.js v18+
- npm (or yarn)
- Internet access to *https://www.airalo.com*

### Install dependencies and Playwright browsers

From the project root:

```bash
npm install
npx playwright install
```

---

## 2. Running the Tests

### Run all tests

```bash
npx playwright test
```

### Run only the Japan flow test

```bash
npx playwright test tests/ui/airalo-japan.spec.ts
```

### Run the Japan flow test in headed mode (debug)

```bash
npx playwright test tests/ui/airalo-japan.spec.ts --headed
```

> Playwright is configured via `playwright.config.ts` (for example: `baseURL` set to `https://www.airalo.com`, Chromium project, trace on first retry, etc.).

---

### Open the HTML report after a run

```bash
npx playwright show-report
```
This will open playwright-report/index.html in your browser

## 3. Project Structure (relevant files)

```text
.
├─ pages/
│  ├─ OverlayHelper.ts
│  ├─ AiraloHomePage.ts
│  └─ JapanEsimPage.ts
├─ tests/
│  └─ ui/
│     └─ airalo-japan.spec.ts
└─ playwright.config.ts
```

---

## 4. Approach & Test Design

This project uses a **Page Object Model (POM)** with a small helper for overlays:

- `pages/OverlayHelper.ts` – centralised handling for cookie / marketing overlays.
- `pages/AiraloHomePage.ts` – models the Link Directory page and the “search Japan” part of the flow.
- `pages/JapanEsimPage.ts` – models the Japan eSIM product page and the Buy Now dialog.
- `tests/ui/airalo-japan.spec.ts` – implements the end‑to‑end test.

### 4.1. Overlay handling (`OverlayHelper.ts`)

**Goal:** avoid flakiness from pop‑ups that can block interactions.

- Exposes a single method: `handleAll()`.
- Closes:
  - The cookie consent banner (clicks the *Accept* button if present).
  - The marketing / CleverTap modal (e.g. `#wzrk_wrapper`) if visible.
- Called in the page objects before important actions (clicks, reading prices, etc.), so test code remains clean and focused on behaviour.

---

### 4.2. Link Directory & search (`AiraloHomePage.ts`)

**Responsibilities:**

- `goto()`
  - Navigates to `/link-directory`.
  - Waits for the search input to be visible.
  - Calls `OverlayHelper.handleAll()`.

- `openJapanFromSearch()`
  - Focuses the search input and types `"Japan"`.
  - Navigates directly to `/japan-esim` to reflect the user’s intent without depending on autosuggest timing.
  - Waits for the Japan eSIM page to load and clears overlays again.

This encapsulates the entry part of the journey: *start from directory → go to Japan eSIM*.

---

### 4.3. Japan eSIM & price checks (`JapanEsimPage.ts`)

**Purpose:** represent the Japan eSIM product page and Buy Now dialog.

Key locators:

- `unlimitedTab` – the *Unlimited* tab.
- `japanUnlimited7DaysButton` – the card/button for  
  *“Select Unlimited - 7 days for 24.00 €.”*
- `buyNowButton` – the *Buy now* button.
- `buyNowPrice` – the price element inside the Buy Now dialog:  
  `page.getByRole('dialog').getByTestId('price_amount')`.

Helper:

- `extractPriceNumber(text: string)`
  - Extracts the numeric part from a price string (e.g. `"24.00 €"` → `"24.00"`), so card and dialog values can be compared consistently.

Main methods:

- `openUnlimitedTab()`
  - Handles overlays.
  - Clicks the *Unlimited* tab and waits briefly for content to render.

- `getSevenDayUnlimitedCardPrice()`
  - Handles overlays.
  - Ensures the 7‑day Unlimited button is visible.
  - Reads the price from the span with `data-testid="price_amount"` inside that button.
  - Uses `extractPriceNumber` to return a normalised value (e.g. `"24.00"`).

- `clickJapanUnlimited7Days()`
  - Handles overlays.
  - Clicks the 7‑day Unlimited button to open the Buy Now dialog.
  - Waits briefly for the dialog to appear.

- `getBuyNowPrice()`
  - Handles overlays.
  - Ensures the Buy Now button and the dialog’s price element are visible.
  - Reads the dialog price from `data-testid="price_amount"` scoped to the dialog.
  - Uses `extractPriceNumber` to normalise it in the same way as the card price.

Using `data-testid="price_amount"` locators scoped to the correct container (card vs dialog) avoids strict‑mode issues and keeps selectors stable.

---

### 4.4. Test implementation (`tests/ui/airalo-japan.spec.ts`)

**Test name:**  
`Airalo - Japan flow › searches Japan, selects 7 days unlimited, and verifies price vs Buy now`

**Flow implemented:**

1. **Navigate to Link Directory and open Japan**
   - `AiraloHomePage.goto()`
   - `AiraloHomePage.openJapanFromSearch()`
   - Assert that the URL contains `"japan"`.

2. **Open Unlimited tab & read card price**
   - `JapanEsimPage.openUnlimitedTab()`
   - `JapanEsimPage.getSevenDayUnlimitedCardPrice()` → card price (e.g. `"24.00"`).

3. **Select 7‑day Unlimited plan**
   - `JapanEsimPage.clickJapanUnlimited7Days()` to open the Buy Now dialog.

4. **Read Buy Now dialog price & compare**
   - `JapanEsimPage.getBuyNowPrice()` → dialog price (e.g. `"24.00"`).
   - Assertion:

     ```ts
     expect(buyNowPrice).toBe(cardPrice);
     ```

### 5. Cleaning the project
    In order to clean the project: npm run clean

This will delete everything that’s also ignored in your .gitignore (node_modules, reports, coverage, builds, etc.), so Git status shows only your source files and config.

**Goal:** verify that the **price displayed on the 7‑day Unlimited card** exactly matches the **price shown in the Buy Now dialog**, ensuring pricing consistency for the Japan eSIM 7‑day Unlimited package.
