# Alpha Lifa Lounge - V5

A standalone responsive website for GitHub Pages.

## V5 visual refinements

- Uses a bright, high-resolution garden scene so the evening view no longer looks unnecessarily dim.
- Keeps the garden as one continuous page background instead of adding a separate opaque landscape inside the hero.
- Layers the transparent Bubu and Dudu GIFs over the same garden scene.
- Uses the same garden artwork in the page background and hero banner, with a wide crop of the scene behind the transparent character GIFs. This removes the separate hedge-strip look.
- Removes the short-viewport CSS rule that was shrinking the dashboard on landscape tablets.
- Enlarges the tablet/desktop dashboard proportions while retaining compact phone styling.
- Reduces panel blur so the garden remains visible and crisp behind the translucent cards.
- Keeps automatic greetings and character scenes: morning reading, afternoon playtime, and evening tea.

## Publish on GitHub Pages

1. Download and extract the ZIP.
2. Open the `AlphaLifaLounge` GitHub repository.
3. Upload the contents of the `alpha-lifa-lounge` folder to the repository root, replacing the previous `index.html`, `styles.css`, `app.js`, and `assets` folder.
4. Commit the changes.
5. Open **Settings -> Pages** and confirm **Deploy from a branch**, `main`, and `/ (root)`.
6. Wait for deployment, then refresh the site. The CSS and JavaScript use `?v=5` to avoid stale browser cache.

## Notes

- This is a static site and does not require a build step.
- Tasks, habits, schedule items, journal notes, and time-in records are stored in this browser on this device using local storage. They do not sync between devices.
- Use **More -> Export** to download a JSON backup.
- Automatic day periods use the device's local time: morning 5:00 AM-11:59 AM, afternoon 12:00 PM-5:59 PM, evening 6:00 PM-4:59 AM.
- Keep the `assets` folder beside `index.html`.
