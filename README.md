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
