# Alpha Lifa Lounge - V4

A standalone, responsive, static website for GitHub Pages.

## What's new in V4

- Uses one continuous, high-resolution garden scene behind the entire dashboard.
- Removes the duplicated landscape image from the hero banner.
- Uses the supplied transparent Bubu and Dudu animations as overlays:
  - Morning: reading together
  - Afternoon: playing with the beach ball
  - Evening: tea time
- Removes the checkerboard from the supplied garden foreground strip and uses it as a transparent animated layer in the hero.
- Changes greeting, background color mood, date, and character scene automatically using the device's local time.
- Keeps the original portrait garden GIFs for small portrait screens and includes landscape backgrounds for tablets and desktop screens.
- Keeps tasks, habits, schedule, journal entries, and time-ins in browser local storage.
- Includes working Home, Plan, Journal, More, Add Task, Quick Record, Time In, Settings, and Export actions.
- Includes tablet landscape, tablet portrait, mobile, and desktop layouts.

## Publish on GitHub Pages

1. Download and extract the ZIP.
2. Open your `AlphaLifaLounge` GitHub repository.
3. Upload the contents of this folder (the `index.html`, `styles.css`, `app.js`, and `assets` folder) to the repository root.
4. Choose **Commit changes**.
5. Open **Settings -> Pages**.
6. Under **Build and deployment**, choose **Deploy from a branch**.
7. Select the `main` branch and `/ (root)`, then save.
8. Wait for GitHub Pages to finish deploying, then refresh the site. If the old version remains, do a hard refresh or clear the site cache.

## Important notes

- This is a static website; it does not need a build step or a server-side database.
- Tasks, habits, schedule items, journal notes, and time-in records are saved in the current browser on the current device. They do not automatically sync between devices.
- Use **More -> Export** to download a JSON backup of your data.
- The time-based scene uses the device's local clock: morning 5:00 AM-11:59 AM, afternoon 12:00 PM-5:59 PM, evening 6:00 PM-4:59 AM.
- Keep the `assets` folder beside `index.html`; do not upload only the HTML file.
