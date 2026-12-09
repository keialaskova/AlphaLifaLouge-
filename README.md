# Alpha Lifa Lounge

A cozy, responsive daily dashboard designed for GitHub Pages. It uses the supplied cherry-blossom garden GIFs and the supplied morning, afternoon, and evening character GIFs.

## Run locally

Open `index.html` in a modern browser. No build step or dependencies are required. Google Fonts are optional; the app falls back to system fonts when offline.

## Publish with GitHub Pages

1. Create a new GitHub repository named `alpha-lifa-lounge` (or another name you prefer).
2. Upload the contents of this folder to the repository root. Keep `index.html`, `styles.css`, `app.js`, and the `assets` folder together.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site. The URL will appear in the Pages settings.

## Features in this starter version

- Automatic greeting and character GIF displayed in a soft-faded hero banner based on the device's local time: morning 5:00–11:59, afternoon 12:00–17:59, evening 18:00–04:59.
- Automatic garden background, plus a setting to choose one of the supplied scenes. The landscape layout keeps the original portrait garden artwork centered and sharp, with a softly blurred extension at the sides on wide screens.
- Add and complete tasks; add and complete habits; add and remove schedule items.
- Quick journal notes and a Time In action.
- JSON backup export.
- Browser localStorage persistence. Data stays in the current browser/device and is not synced between devices.

## Notes

This is a front-end starter app. There is no account system, cloud database, or cross-device sync yet. For shared accounts and syncing, connect a backend in a later version.

## Updating an already-published GitHub Pages site

If you already published an earlier version, extract this updated ZIP and replace the existing `index.html`, `styles.css`, `app.js`, and `assets/` folder in your repository. Upload the files themselves (not the ZIP as one file), commit the changes, and wait for GitHub Pages to redeploy.

## Display notes

- The garden artwork is portrait-oriented and relatively small, so on wide tablet screens the page now keeps the full artwork centered and sharp while extending the scene softly at the sides. This avoids the heavy zoom/crop caused by stretching a portrait GIF across a landscape screen.
- The character GIFs include their own illustrated backgrounds rather than transparent cutouts. The hero now fades the GIF edges into the cream panel, and the duplicate small character picture has been removed from Today's Focus.
- If the whole site still looks unusually small, reset the browser's page zoom to 100% (Chrome menu → Zoom → 100%, or Ctrl+0 with a keyboard).
