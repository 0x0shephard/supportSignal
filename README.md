# SupportSignal

SupportSignal is a self-contained React and TypeScript pilot for turning pasted customer
feedback into reviewable categories, urgency levels, themes, and JSON.

## Product ground truth

- Processing happens entirely in the browser.
- Classification uses deterministic English keyword rules.
- The app has no backend and makes no external AI requests.
- Demo state is stored in the browser with `localStorage`.
- There are no provider integrations, accounts, or team synchronization.
- Results can miss nuance, sarcasm, other languages, and specialized vocabulary. Human review
  is required.

## Routes

- `/`: supported positioning and product truth.
- `/analyze`: feedback input, sample data, and a live local preview.
- `/insights`: category and urgency counts, evidence ledger, and JSON export.
- `/methodology`: rules, privacy behavior, and limitations.

## Run locally

```bash
npm install
npm run dev
```

## Build and deploy

```bash
npm run build
```

Publish `dist/` to Netlify. The included `public/_redirects` file preserves client-side routes.

## Product and launch

Browser-local deterministic English feedback classifier. No backend, external AI, integrations, or team synchronization.

- Live product: [https://supportsignal.netlify.app/](https://supportsignal.netlify.app/)
- Product claims in launch material must match observed behavior.
