AlphaLifaLouge service-worker cache fix

Upload these files to the ROOT of the existing GitHub repository, replacing index.html and sw.js:
- index.html
- sw.js

Do not upload this folder as a nested directory. Keep your existing styles.css, app.js, assets/ and manifest.webmanifest. The manifest included here matches the current repository manifest.

After GitHub Pages finishes deploying: close every normal tab for this site, reopen the site, and refresh once. The updated worker uses cache name alphalifa-v2, checks the network first for HTML/CSS/JS, and retains cache-first behavior for media files.
