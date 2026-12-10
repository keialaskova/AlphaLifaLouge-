# AlphaLifaLouge

A cozy, responsive personal dashboard designed for GitHub Pages.

## Included

- Automatic **Good morning / Good afternoon / Good evening** greeting based on the device's local time.
- Matching garden background and Bubu & Dudu animated GIF scene for each time period.
- Full-width animated character banner, translucent cream cards, pastel progress cards, and bottom navigation.
- Tasks, habits, schedule, journal notes, and Time In actions.
- Browser-local saving using `localStorage`.
- Background selector with automatic or manual garden selection.
- Responsive layout for phones, tablets, and desktop screens.

## Publish on GitHub Pages

1. Extract this ZIP.
2. Open your `AlphaLifaLouge` GitHub repository.
3. Upload/replace `index.html`, `styles.css`, `app.js`, and the complete `assets` folder at the repository root.
4. Commit the changes to the `main` branch.
5. In **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
6. Wait for GitHub Pages to finish deploying, then refresh the site.

If the old version remains visible, refresh the page or clear the browser's cached copy. The CSS and JavaScript include a version query (`?v=4`) to help avoid stale files.

## Local data

Tasks, habits, schedule items, journal entries, and Time In records are stored in the current browser on the current device. They do not automatically sync between devices. Use **More → Export** to download a JSON backup.

## Time periods

- Morning: 5:00 AM–11:59 AM
- Afternoon: 12:00 PM–5:59 PM
- Evening: 6:00 PM–4:59 AM


## AlphaLifaLouge visual refresh
This refresh changes the presentation to match the approved garden dashboard reference while keeping the existing app's data and interactions intact:
- Corrected the brand spelling to **AlphaLifaLouge**.
- Widened and enlarged the tablet/desktop dashboard.
- Kept the full-page animated garden background and time-based background selection.
- Enlarged the hero bear scene and redesigned the header, welcome strip, stat cards, Today's Focus, Quick Actions and bottom navigation.
- Preserved the existing task, habit, schedule, journal, Time In, export and garden-settings behavior.
- Kept the phone layout responsive.


## Asset quality
The three full-page garden GIFs were upscaled to approximately 800px wide with light sharpening while retaining their animation frames. This reduces the softness caused by enlarging the original small portrait GIFs across a wide tablet/desktop background. All character GIFs are kept unchanged.


## Approved Home visual update
- Matched the supplied Home reference with a centered branded header, a wide transparent Bubu & Dudu animation, compact greeting/date strip, three pastel progress cards, focus checklist, quick-action cards, and rounded bottom navigation.
- Replaced the three hero character GIFs with the user's newly supplied transparent animations: tea picnic (morning), reading together (afternoon), and beach-ball play (evening).
- Kept the existing garden background GIFs and existing app data/interaction logic.
- Preserved the `alphaLifaData` local-storage key and all existing Home, Plan, Journal, More, Settings, task, habit, schedule, record, and Time In behavior.


## v14 — corrected character scene order
- Morning: Bubu and Dudu reading together.
- Afternoon: Bubu and Dudu playing together.
- Evening: Bubu and Dudu having tea.
The user-provided character GIF files are stored with semantic filenames: `characters-reading.gif`, `characters-playing.gif`, and `characters-tea.gif`.


## v15 — character GIF path fix
Fixed a duplicated `assets/` prefix in the time-of-day character scene mapping. The helper already prepends `assets/`, so scene values now contain only filenames. This restores the hero character animation and the small focus illustration. The CSS and JavaScript query versions were bumped to refresh GitHub Pages browser caches.


## v16 — live-home visual correction
This update targets the approved second screenshot rather than changing app behavior:
- Expanded the centered tablet/desktop dashboard width and increased the proportions of the header, hero, greeting, progress cards, focus card, quick actions, and bottom navigation.
- Removed the outlined/empty hero panel treatment; the transparent time-of-day bear animation now sits directly over the full-page garden background.
- Kept all three character scenes mapped as morning reading, afternoon playing, evening tea.
- Enlarged the separate Today's Focus character illustration using the playing GIF.
- Kept phone layout compact and vertical.
- Preserved the existing `alphaLifaData` local-storage key, data model, views, dialogs, and action handlers.


## v17 — grounded character placement
- Added a soft garden-floor contact shadow beneath the hero animation and aligned the animated characters to the bottom of the hero region, so the picnic scene feels seated in the garden rather than floating.
- Removed sticky overlap from the tablet bottom navigation so the Today's Focus content is not hidden behind it.
- Kept the responsive phone navigation behavior and existing data/actions unchanged.


## v18 — visible ground and wider garden view
- Added a distinct grassy garden mound with layered green ground, highlight, and contact shadow directly beneath the Bubu and Dudu animation. The bears are aligned to sit on the mound rather than float.
- Added a centered, full-height background image layer over the existing cover layer. This reveals more of the garden composition while retaining a softly filled screen behind it.
- Updated cache query version to v9.


## v19 — supplied garden ground platform
- Added the user's illustrated grass platform as a transparent PNG overlay at the bottom of the hero scene.
- Removed the checkerboard background from the supplied platform while preserving its flowers, stones, foliage, and grass.
- Layered the platform behind the Bubu and Dudu GIF and aligned the characters to its grassy surface.
- Updated CSS/JS cache query version to v10.


## v20 — animated garden platform
- Added a very subtle, slow side-to-side sway and gentle breathing glow to the illustrated grass platform.
- Motion is deliberately small so the ground feels alive without making the bears look unstable.
- Respects the device's reduced-motion preference.
- Updated cache query version to v11.


## v21 — animated afternoon ground
- Added the user's newly supplied animated garden platform as `assets/garden-ground-afternoon.gif`.
- The animated flower-and-lantern grass platform is shown specifically with the Good afternoon scene.
- Morning and evening retain the previous ground illustration.
- The afternoon platform is layered behind the playing Bubu and Dudu artwork.
- Updated cache query version to v12.


## v22 — natural afternoon ground integration
- Removed the pale opaque matte from the animated afternoon ground GIF by making only the edge-connected near-white background transparent; isolated white flower petals remain.
- Preserved the GIF's nine-frame animation.
- Changed the ground overlay from a stretched full-width rectangle to a centered, proportional platform with transparent edges.
- Added a softer contact shadow and adjusted character/ground alignment for desktop and phone layouts.
- Updated cache query version to v12.


## v22 — afternoon ground blended into the garden
- Replaced the afternoon platform's GIF matte with a clean transparent PNG so the blurred background shows through instead of a white rectangular band.
- Kept the flower banks, lantern, grass, and stones intact.
- The platform now keeps its natural aspect ratio, is centered and slightly narrower, and has a soft contact shadow so it sits more naturally in the scene.
- The CSS sway remains enabled for subtle movement; the original Bubu and Dudu playing animation remains unchanged.
- Updated the afternoon asset reference and cache version to v12.


## v23 — afternoon platform visibility fix
- Replaced the CSS pseudo-element platform with a real `<img>` layer inside the hero scene. This avoids pseudo-element/background-variable stacking issues that could leave the afternoon platform invisible.
- Added an explicit `ground` asset to each time-of-day scene: the dedicated flowering lantern platform for afternoon, and the original green platform for morning/evening.
- Layer order is now deterministic: animated ground image behind the Bubu & Dudu GIF.
- Positioned the characters lower so their feet overlap the grassy surface naturally.
- Ground sway respects Reduce/Off and system reduced-motion settings.
- Updated CSS/JS cache query versions to v12.


## v24 — transparent natural afternoon platform
- Removed the remaining edge-connected pale matte from `garden-ground-afternoon.png` while preserving isolated white flower petals.
- Made the hero container fully transparent (no glass fill, border, or card shadow), so the animated garden background is visible through all transparent parts of the platform.
- Slightly widened and centered the platform so its leafy edges blend with the hero scenery without white side strips.
- Updated CSS/JS cache query version to v13.


## v25 — zoomed-out background and connected afternoon ground
- Adjusted the full-screen garden background to show more of the complete scene instead of the strongly cropped cover view.
- Increased the afternoon platform width slightly and tucked its lower edge behind the greeting strip.
- Layered the greeting strip above the platform so the scene visually connects without covering the text/date.
- Expanded pale edge-matte removal to include anti-aliased border pixels while retaining the white flower details.
- Bumped CSS/JS cache query versions to v14.


## v26 — continuous garden and clean hero spacing
- Removed the v25 forced `100% 100%` background stretch that caused the garden to look like mismatched repeated panels on wide screens.
- Restored one full-viewport, non-repeating `cover` background with centered positioning.
- Removed the negative overlap between the afternoon hero and greeting banner.
- Kept the afternoon ground platform and character art inside a properly sized transparent hero area.
- Reduced character art size slightly and anchored it lower to the grass platform.
- Bumped CSS/JS cache query versions to v15.


## v27 — remove duplicate garden panel
- Removed the extra `.scene::after` background image layer, which was rendering a second centered copy and creating a visible vertical rectangle.
- Restored a single fixed garden background using the active time-of-day scene image, centered and scaled to viewport height to show more of the full composition.
- Kept the light overlay subtle so the background remains visible behind the UI.
- Updated CSS/JS cache query versions to v16.


## v28 — seamless wide-screen background
- Removed the blank pink side areas caused by fitting portrait garden GIFs at `auto 100%`.
- Added a full-viewport blurred version of the active scene to fill the wide tablet screen.
- Kept the complete, slightly zoomed-out original garden centered above it, with feathered edges so there is no hard rectangular panel.
- The effect uses the same time-of-day GIF for both layers, so the background motion remains synchronized.
- Kept the phone layout more sharply centered with a softer edge transition.
- Bumped CSS/JS cache query versions to v17.


## v29 — one-piece animated garden backgrounds
- Rebuilt the three time-of-day garden GIFs as landscape animated panoramas.
- Each frame uses one softly enlarged garden fill and the full, correctly proportioned garden composition feathered into it; the transition is baked into the GIF so it cannot show a CSS rectangle edge.
- Replaced the two-layer CSS blur/detail background with a single animated background image.
- Kept scene filenames and scene selection logic unchanged, so morning/afternoon/evening switching remains automatic.
- Updated CSS/JS cache query versions to v18.


## v30 — integrated animated afternoon ground
- Added the newly supplied animated flower-and-grass platform as the afternoon hero ground.
- Removed the pale checkerboard background from the uploaded GIF using edge-connected background cleanup; isolated light flower details are retained.
- Kept the platform animated and placed it at the base of Bubu and Dudu, with the bears layered above it.
- Morning and evening retain their existing ground artwork and character scenes.
- Background panoramas remain zoomed out from v29.
- Updated CSS/JS cache query versions to v19.


## v31 — unified homepage composition
- Applied the approved garden dashboard visual direction to the existing homepage without replacing its working data hooks, task controls, dialogs, navigation, or settings.
- Made the afternoon platform and Bubu/Dudu artwork a transparent layered hero so the bears sit visually on the garden ground.
- Removed the separate hero background panel that could look like a rectangular image pasted over the page.
- Zoomed out the full garden background to show more of the environment across screen sizes.
- Refined the welcome strip, progress cards, focus panel, quick actions, and bottom navigation to match the reference.
- Updated CSS/JS cache versions to v20.


## v32 — complete garden homepage design
- Replaced the blurred-edge/center-panel background treatment with one clean, full-screen 3:2 illustrated garden panorama.
- Kept time-based greetings and character scenes: morning reading, afternoon playing, evening tea. The garden panorama stays cohesive behind all three.
- Refined hero proportions, ground/platform layering, welcome strip, progress cards, focus panel, and navigation spacing.
- Made Tasks, Habits, and Schedule overview cards clickable and keyboard accessible.
- Added restrained drifting-petal and slow background movement effects, respecting reduced-motion preferences.
- Preserved existing local data keys, task/habit/schedule interactions, journal, Time In, dialogs, export, and settings.


## v33 homepage and settings refinement

- Keeps the existing Home, Plan, Journal, and More navigation and existing task, habit, schedule, journal, Time In, and export behaviors.
- Uses the bundled animated garden backgrounds for morning, afternoon, and evening.
- Uses the tea character animation for the morning picnic, the reading/mug character animation in the afternoon, and the tea character animation with the sunset garden in the evening.
- Adds Light, Blue Sky, Green Nature, and Night theme choices.
- Adds Balanced, Reduce motion, and Off animation preferences.
- Scene, theme, and motion preferences are stored in this browser's local storage; they are not account-synced.
- The source was syntax-checked with Node.js. It has not been tested against a live Supabase account or on physical devices.
