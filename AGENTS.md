# ShopLedger

## Stack

- Node.js with CommonJS, Express 4, and body-parser for JSON requests.
- Static HTML, CSS, and vanilla JavaScript in `public/`.
- Synchronous JSON storage in `data/db.json`.

## Module map

- `routes/customers.js` — Lists customers and recent settlements, and records Khata payments.
- `routes/orders.js` — Lists, retrieves, places, and cancels orders.
- `routes/products.js` — Lists products and active coupons.
- `routes/reports.js` — Serves dashboard and GST reconciliation reports, pricing previews, and an admin export.
- `lib/coupons.js` — Normalizes coupon codes, validates coupons, calculates discounts, and lists active coupons.
- `lib/dates.js` — Formats today's date, converts date filter inputs, and calculates fiscal years.
- `lib/inventory.js` — Finds products, checks sellable stock, reserves and releases stock, and summarizes inventory.
- `lib/invoice.js` — Recalculates invoice figures and renders printable HTML.
- `lib/ledger.js` — Looks up customers, calculates balances, applies and reverses Khata charges, and records settlements.
- `lib/orders.js` — Creates, finds, cancels, and lists orders.
- `lib/pricing.js` — Calculates checkout subtotals, coupon discounts, line taxes, and totals.
- `lib/reports.js` — Builds dashboard summaries and GST reconciliation results.
- `lib/store.js` — Reads and writes the JSON database and appends audit entries.
- `lib/tax.js` — Resolves GST rates from item HSN data and splits GST into CGST and SGST.

## Commands

- Start the app with `node server.js` after dependencies are installed. It uses `PORT` or defaults to 3000.
- Run tests with `node --test`. The repo currently has no test files, and the package's test script is a failing placeholder.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the modules the ticket is about.
3. Use in-memory data in tests. Tests must never read or write `data/db.json`.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Order history sorting and date filtering are broken, and Khata settlements corrupt customer balances.

- Order history compares day-first date strings for sorting and date range checks.
- The settlement route passes the request amount through directly. Adding a string amount to `totalSettled` can concatenate it before the balance is calculated.
- Allowed files are `lib/orders.js` (`list()` only), `lib/dates.js`, `lib/ledger.js`, and `routes/customers.js`.
