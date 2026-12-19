# PROJECT SAIYAN — Android-first PWA

## What's included
- Home dashboard with XP, hydration and quick stats
- Beginner 5-day weekly plan (3 strength + 2 easier conditioning/recovery days)
- Workout session logging (sets, reps, weight, notes)
- Four-week economical meal rotation and daily calorie/protein log
- Recovery and sleep logs
- Weight and waist check-ins
- IndexedDB local database
- JSON export/import backup
- PWA manifest, service worker and install icons

## Run locally
1. Open this folder in VS Code.
2. Ensure the Live Server extension is enabled.
3. Right-click `index.html` → Open with Live Server.
4. Use the local URL opened in your browser. Do not open `index.html` with `file://`.

IndexedDB and service workers work on `localhost` for development and on HTTPS when hosted.

## Install on Android
1. Host the folder on an HTTPS static host (GitHub Pages or Netlify).
2. Open the hosted URL in Chrome on Android.
3. Use Chrome menu → Install app / Add to Home screen (wording varies).
4. Open the installed app and test it online once, then test offline.

## Important data notes
- User data is stored locally in the browser's IndexedDB database named `ProjectSaiyanDB`.
- Export a JSON backup regularly. Browser data clearing can erase local records.
- Import replaces the existing app records after confirmation.
- The service worker caches the app shell; it does not sync data to a server.
- This is a working starter version. Test backup/restore and your own workflow before relying on it as your only record.

## Fitness notes
The calorie and protein numbers shown are provisional estimates, not medical advice. Reassess using several weeks of bodyweight trend, waist and training performance. Start conservatively, prioritize technique, and leave around 2–3 reps in reserve.


## Training history update
Completed workout sessions are retained in IndexedDB and shown in Training History, grouped by Monday–Sunday week. Exercise personal bests are calculated from the highest numeric logged working weight for each exercise. The weekly muscle tracker is a separate current-week view and does not delete history.


## Version 3.0 — Saiyan Journey and personalization
- Added a profile page with optional display name, age, height, activity and goal settings.
- Added Classic Saiyan, Saiyan Rose and Neutral colour themes. Themes change presentation only; features and progression remain identical.
- Added rank progression, Power Level and achievement milestones. Progress is derived from existing XP and saved activity.
- Added an optional reduced-motion setting.
- Existing IndexedDB database name, version and stores are preserved. No database reset or migration is required.
- The profile and appearance settings are saved in the existing `settings` store.
- The app remains offline-first; the service-worker cache was incremented to v9 so updated files replace the previous shell.
