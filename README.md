# AlphaLifaLouge — Home & Settings Prototype (Design Refinement)

A fresh, standalone front-end prototype for the new AlphaLifaLouge project. This is not a modification of Learning Life or LifeLog source code.

## Design reference followed
- Warm, friendly garden-inspired pastel interface.
- Bubu and Dudu are the main visual focus on Home.
- Header controls: menu, notifications, and Settings gear.
- Bottom navigation: Home, Plan, Journal, More.
- Settings is opened from the upper-right gear and has its own back button; it is not a bottom-navigation destination.
- Home includes greeting/date, Tasks/Habits/Schedule summaries, Today's Focus, and three Quick Actions.
- Settings includes Appearance, Animation, Time & Greeting, Notifications, Offline & Sync, Account & Privacy, and About.

## Selected scene GIFs
- `assets/morning.gif`
- `assets/afternoon.gif`
- `assets/evening.gif` (the selected evening scene)
- Still frames are included for Reduced and Off animation modes.

## Run
Unzip and open `index.html` in a modern browser. No build step is required.

## Prototype limits
This is a front-end visual prototype. Sample task/habit/schedule figures are illustrative design content. Task creation, Quick Record, Time In/Out persistence, account login, Supabase, cross-device synchronization, notifications, and offline data sync are not connected yet. The Plan, Journal, and More destinations show a prototype notice because this phase is focused on Home and Settings.

Appearance, motion preference, and automatic-scene preference are saved locally in the browser.


## Wide-screen presentation
On tablet/desktop widths (900px and above), Home and Settings are displayed side-by-side as two coordinated phone-like screens, matching the approved reference board. On phone widths, the app returns to one screen at a time; Settings opens from the gear button and returns with the back button.


## Page navigation clarification
Home and Settings are two separate pages in one app, not a side-by-side layout. The gear in the top-right opens Settings; the Settings back arrow returns to Home. At every screen size, only the active page is displayed. Wide screens use a wider single-page layout rather than showing both pages at once.


## Continuous garden background refinement
The Home and Settings pages now sit over a full-screen illustrated garden backdrop. The backdrop changes with the automatic morning, afternoon, and evening scene selection. The selected original Bubu and Dudu GIF remains animated in the large Home hero panel, so the characters stay prominent while the garden scenery continues behind the cards. Floating petals are subtle and respect Reduce/Off motion preferences.


## v8 visual refinement
- The full-page garden background now has a very slow, subtle pan/zoom movement, in addition to drifting petals.
- The Bubu and Dudu GIF in the Home hero uses `object-fit: contain` and a small inset scale so the complete square animation is visible rather than cropped/zoomed in.
- The AlphaLifaLouge header mark and wordmark are larger and clearer.
- Reduce mode slows the garden movement; Off mode and system reduced-motion preferences stop it.


## v9 motion and branding update
- Added animated flowing-current highlights over the river area of the garden background.
- Added four drifting/falling leaf overlays with rotation.
- Reworked the header logo into a floral alpha mark and the Alpha / Lifa / Louge wordmark into distinct colors and a larger type treatment.
- River and leaf movement respects Reduce/Off and operating-system reduced-motion preferences.


## v10 approved reference refinement
- Header now centers the larger AlphaLifaLouge wordmark, with green leaf marks and the tagline underneath; menu remains left and notification/settings remain right.
- Home hero GIF is now a wide animated banner rather than a small centered square. It fills the frame, with a softened version of the same animation behind it.
- Phone sizing has a dedicated compact header and wide hero treatment.


## v11 — user-selected animated garden backgrounds
The continuous page background now uses the three animated garden GIFs supplied by the user:
- Morning: bright blue-sky cherry-blossom garden (`garden-morning.gif`)
- Afternoon: bright spring garden (`garden-afternoon.gif`)
- Evening: sunset mountain garden (`garden-evening.gif`)
The background image source switches with the existing automatic/manual time-of-day scene selection. The animated GIF itself supplies the water, blossom, and environmental motion; the existing subtle pan and petal effects remain layered above it.
