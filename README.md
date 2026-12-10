# AlphaLifaLounge — Unified App (Starter Build)

This is a new single-page application that combines the main feature areas of Alpha Lifa Lounge, Learning Life, and LifeLog into one shared interface and one local data store.

## Included areas
- Home dashboard
- Tasks and habits
- Calendar and goals
- Focus and work sessions
- Daily log
- Health and sleep records
- Journal and notes (including Bible reflections)
- Money and wallets (income, expenses, transfers, savings)
- Debt tracker
- Reports and data backup/restore

## Run locally
Serve this folder from a static web server (GitHub Pages works). The service worker enables offline loading after the first successful visit. Entries are stored in browser localStorage and can be exported/imported as JSON.

## Important integration status
This is a fresh unified frontend and local-first data model. It does **not** yet connect to the original Supabase projects, migrate existing cloud records, or reproduce every specialized workflow from the source apps. Do not delete or replace the original deployments or databases. Before production use, configure a single Supabase project, design and test a safe migration, and verify authentication, cross-device sync, backups, and all workflows.
