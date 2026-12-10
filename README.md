# AlphaLifaLouge V32 — Cross-platform PWA preparation

## Compatibility improvements
- Added PWA manifest icons (192px and 512px) and an Apple touch icon.
- Added iOS standalone web-app metadata and a proper mobile viewport safe-area configuration.
- Manifest now uses the exact AlphaLifaLouge product name, a scoped start URL, and standalone display.
- Improved service-worker offline fallback for versioned CSS/JS URLs.
- Added reduced-motion support and mobile touch/text-size refinements.
- Retained the fixed bottom navigation and last-opened-page restoration from V31.

## Installation
### iPhone
1. Publish the app to an HTTPS website.
2. Open the website in Safari (not an in-app browser).
3. Tap Share, then Add to Home Screen.
4. Confirm the name and tap Add.

### Android
1. Publish the app to an HTTPS website.
2. Open the website in Chrome.
3. Use Install app / Add to Home screen from the browser menu or install prompt.

## Important limitations
- This source package cannot install itself onto a phone. It must be hosted on HTTPS first.
- Device-specific QA on physical iPhone and Android hardware has not been performed.
- Browser storage is local to each device; no Supabase/cloud account sync is included.
- iOS Safari may manage service-worker updates and install prompts differently from Android Chrome.


## V33 opening screen update (based on V32)
- The only visual addition is a temporary opening/loading overlay.
- It uses the same active morning, afternoon, or evening garden background as the homepage.
- Bubu and Dudu walk together and wave hello using a transparent animated GIF.
- The existing V32 homepage markup, scene art, cards, navigation, and app behavior are otherwise unchanged.
