# AlphaLifeLounge — Unified App (integration preview)

This package brings the AlphaLifeLounge V12 garden dashboard together with the supplied Learning Life and LifeLog applications.

## Structure
- `/` — AlphaLifeLounge home dashboard and module navigation.
- `/modules/learning/` — original Learning Life application, retained as a self-contained module.
- `/modules/lifelog/` — original LifeLog application, retained as a self-contained module.

## Integration approach
The two existing applications are hosted as same-origin modules inside the AlphaLifeLounge shell. This preserves their own HTML, styles, JavaScript, assets, authentication bootstrap, offline files, and service-worker paths while presenting one home screen and one top-level navigation. The module frame is cached after first visit according to each original app's own offline behavior.

## Deploy
Publish the **contents** of this folder to the root of a new GitHub Pages repository. Do not deploy only the `modules` folder. Keep all nested assets and files in place.

## Important validation
This is a first integration build. Before replacing any live site, test sign-in, Supabase sync, offline launch after visiting each module once, all module navigation, and data entry on Android and desktop. Existing data is not migrated or overwritten by this package. The original app files are retained unchanged inside their module folders.
