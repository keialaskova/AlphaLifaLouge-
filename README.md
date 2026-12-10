# AlphaLifaLouge — Development Build 13.0.0

This package is the first implementation milestone using V12 as its source foundation. The approved homepage layout and artwork are retained.

## Included in this milestone

- A dedicated Settings page, opened from the homepage gear or More.
- Automatic local-time garden scenes (morning, afternoon, evening) and optional manual scene selection.
- Four shared color palettes: Light, Blue Sky, Green Nature, and Night.
- Balanced, Reduced, and Off settings for decorative background effects. The Off setting does not pause animated GIF artwork.
- Preferences saved locally and migrated from the older `alphaLifaBackground` setting.
- Data backup export and a clear on-device storage status notice.

## Current limitations

This package does not yet include user accounts, Supabase/cloud synchronization, cross-device sync, or the full set of planned application pages. Existing tasks, habits, schedules, journal entries, and preferences remain stored in the browser's local storage on the current device. Export a backup before clearing browser data or changing devices.

## Run locally

Open `index.html` in a modern browser, or serve this folder using any static web server.
