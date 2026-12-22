# RL-33 Official — PWA + Android APK starter

This project preserves the existing RL-33 website and adds:
- Installable PWA manifest and app icons derived from the existing `assets/rl33-logo.webp`.
- Service worker with network-first caching and an offline fallback for the home page.
- Android APK GitHub Actions workflow for a WebView-based RL-33 Official app.

## PWA deployment
1. Commit/push the contents of this folder to the existing `main` branch.
2. Wait for GitHub Pages to publish.
3. Open `https://radhelakshmi.github.io/anshi/` in Chrome on Android.
4. Use Chrome menu → Install app / Add to Home screen.

## Android APK build
1. Push the updated repository to GitHub.
2. Open Actions → Build RL-33 Official Android APK.
3. Choose Run workflow.
4. Download the `RL-33-Official-APK` artifact after the workflow succeeds.

## Important
- The APK is currently a WebView wrapper for the public RL-33 website; it requires internet access.
- Existing Supabase and website code are preserved.
- Test login, uploads/downloads, external links, and all member roles on a real Android device before distributing.
- This is a debug APK artifact, not a Play Store-signed release.
