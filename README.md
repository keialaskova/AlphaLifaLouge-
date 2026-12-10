# Alpha Lifa Lounge - V7

A standalone responsive website for GitHub Pages.

## V6 evening and atmosphere updates

- Replaced the daytime evening image with a true moonlit night garden. The scene has a crescent moon, stars, glowing lanterns and warm cottage windows; there is no visible sun.
- Uses one fixed page-wide garden background. The hero banner no longer paints a second, separately cropped copy of the garden, so the scene flows naturally behind the transparent Bubu and Dudu GIF.
- Adds time-synced sakura petals and leaves drifting gently across the garden.
- Adds soft fireflies in the evening scene.
- The animation changes with the device's local time: morning, afternoon, and evening.
- Respects the device's reduced-motion accessibility preference by disabling decorative particles.
- Keeps the user's tasks, habits, schedule, journal and time-in features.

## Publish on GitHub Pages

1. Download and extract the ZIP.
2. Open the `AlphaLifaLounge` GitHub repository.
3. Upload the contents of the `alpha-lifa-lounge` folder to the repository root, replacing the previous `index.html`, `styles.css`, `app.js`, and `assets` folder.
4. Commit the changes.
5. Open **Settings -> Pages** and confirm **Deploy from a branch**, `main`, and `/ (root)`.
6. Wait for deployment, then refresh the site. CSS and JavaScript use `?v=7` to avoid stale browser cache.

## Notes

- This is a static site and does not require a build step.
- Tasks, habits, schedule items, journal notes, and time-in records are stored in this browser on this device using local storage. They do not sync between devices.
- Use **More -> Export** to download a JSON backup.
- Automatic day periods use the device's local time: morning 5:00 AM-11:59 AM, afternoon 12:00 PM-5:59 PM, evening 6:00 PM-4:59 AM.
- Keep the `assets` folder beside `index.html`.


## V7 grounding and motion refinement
- The hero banner uses a lower crop of the same time-synced garden, putting visible grass and path behind Bubu and Dudu rather than open sky.
- Added a soft contact shadow under the hero picnic characters.
- Anchored the small Today’s Focus character art to the bottom of its panel and added a subtle ground shadow.
- Petals and leaves now travel more clearly downward with less sideways wandering; leaves tumble gently.
- Reduced evening firefly drift so only fireflies have a subtle hovering motion.
