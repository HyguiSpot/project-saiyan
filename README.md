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


## v3.1 Stage 1 update
- First-launch Saiyan identity and preferences onboarding, stored locally in IndexedDB.
- Returning users skip onboarding; profile edits preserve training and progress records.
- Dashboard greeting uses the saved Saiyan name.
- Profile now includes experience level, units, optional current weight, animation intensity and sound controls.
- Animation Test Chamber previews transformations, level-up, achievement and quest effects.
- All profile and appearance settings remain on this device. No account, cloud database, analytics or remote food API is used.

Existing database name and version are unchanged; this update does not clear existing records. Export a JSON backup before updating as a precaution.


## v3.1 Stage 2 update
- Character artwork retained (male/female); inaccurate muscle-outline overlays hidden.
- Training date selector enforces the scheduled weekday, blocks future dates, and permits backdating to the correct weekday.
- Added an offline bundled food catalogue and gram-based calorie/protein/carbohydrate/fat calculations.
- Added date-range evolution summaries and weight/waist/nutrition visual summaries.
- Added touch-friendly plus/minus steppers for numeric exercise fields.
- Added personalized estimated daily targets and quest/achievement boards.
- All personal records remain in local IndexedDB. No account, server database, analytics or cloud sync.
Food nutrition values are estimates per 100 g; check product labels and adjust portions/entries as needed.


## v3.1 Stage 3 — meal-first nutrition
- Nutrition diary prioritizes complete meals from the existing four-week plan.
- Planned meal portions automatically estimate calories, protein, carbohydrates and fat.
- Common ingredients remain available inside a collapsed fallback section; the search list clears after an ingredient is selected.
- Daily macro targets now show calories, protein, carbohydrates and fat, estimated from profile height, weight, age, activity and goal; BMI is displayed as a screening indicator only.
- Target overrides remain editable and stored locally.
- Evolution dashboard includes training-session history alongside body and nutrition summaries.
- Meal macro values are estimates for the planned portions, not laboratory values. Verify quantities and labels when precision matters.
- No cloud storage, accounts, remote food APIs or personal-data transmission.


## Expanded offline food catalogue
- Expanded the ingredient fallback to include a broader set of proteins, fish, legumes, grains, fruit, vegetables, dairy and fats.
- Food data is bundled locally and remains available offline.
- Entries distinguish raw, dry, cooked and drained states where applicable; users should select the matching state before entering grams.
- Reference: Fit For Films, *Macros of Common Foods V3* (PDF; its own pages identify 2018 data), https://fitforfilms.com/wp-content/uploads/Macros-of-common-foods-V3.pdf
- Values are approximate reference data, not brand-specific labels. A few foods not listed in the PDF use existing generic estimates; check package labels where precision matters.


## v3.1 Stage 5 — Saiyan progression
- Expanded achievement milestones for 25/50 completed workouts, seven hydration days, ten recovery sessions and ten progress check-ins.
- Achievement awards remain protected by the local unlocked-achievement registry.
- Daily training and recovery quests and the weekly strength quest now award XP once per day/week when completed; hydration retains its existing daily completion reward.
- Quest cards visibly show completion states and XP rewards.
- Level-up events trigger a theme-aware transformation preview (Saiyan Rose for the Rose theme; level-up aura for other themes). Animation settings and reduced-motion preferences are respected by the existing preview function.
- No feature is locked behind XP; progression is cosmetic/motivational.
- All state remains in local IndexedDB settings; no network calls or server-side user data.


## v3.1 Stage 6 — Profile-tailored training
- Feminine body profile selects a glute- and core-emphasis weekly plan: two glute-focused strength days, an upper-body/core strength day, low-impact conditioning and active recovery.
- Masculine body profile retains the original Push / Lower Body + Core / Pull split with conditioning and recovery.
- Both profiles retain balanced whole-body training; the female-profile plan does not remove upper-body strength work.
- Training calendar weekday validation, future-date prevention, backdating rules, duplicate protection, workout history and XP continue to use the plan's scheduled weekday and name.
- Switching body profile or saving profile settings refreshes the displayed plan immediately. Existing workout history is untouched.
- Fat loss is supported through overall activity and nutrition; no spot-reduction claims are made.
- All profile settings and workout logs remain local in IndexedDB.


## Stage 10 — Exercise Library and Custom Plans
- Added separate Exercise Library and My Plans navigation tabs.
- Exercise Library includes offline exercise descriptions, target muscle groups, beginner level guidance and common technique mistakes. Video links are optional YouTube search links and require connectivity to view videos.
- My Plans lets users create a named plan, add and edit sessions across weekdays, choose session type, add exercises and prescriptions, activate a custom plan, rename and duplicate plans, remove sessions and delete plans.
- Custom plans are stored in the existing local IndexedDB `settings` store. No database version or object-store changes were made.
- The Training tab uses the active custom plan when selected; otherwise it retains the existing profile-based recommended programme. The Home next-workout summary follows the active plan. Workout logging, XP and history use the selected session.
- The Sleep log button follows the active Classic / Rose / Neutral theme accent and retains the once-per-day rule.
- No account, cloud database, analytics or personal-data sync was added. Existing images and icons are unchanged.


## v3.1 Stage 11 — minimal number-wheel refinement
- Reduced the number-wheel height and visual footprint by roughly one quarter.
- Replaced the heavy outer border with a quieter transparent surface and a thin accent-coloured selected-value outline.
- Reduced neighbouring-number emphasis and typography while preserving readable selected values.
- Made the selector modal and direct-entry field more compact for smaller Android screens.
- Preserved vertical swipe, tap-to-open, direct typing, keyboard controls and min/max limits.
- Service-worker cache updated to v41.
- No database changes, data migration, image changes or icon changes.


## v3.1 Stage 12 — Recovery Centre
- Added a seven-day recovery overview using existing local recovery records.
- Shows average sleep across logged nights, nights within the general 7–9 hour target, recovery session count and recovery minutes.
- Added a seven-day sleep consistency bar view; unlogged nights remain explicitly unlogged rather than being treated as zero sleep.
- Recovery summaries refresh after logging sleep or a recovery activity and when opening the Recovery tab.
- Uses the existing `recovery` object store and record format. No schema changes, migration, reset, account, cloud service or remote personal-data access.
- Updated the service-worker cache to v42.


## Stage 13 — Advanced Progress Dashboard
- Added period-based performance snapshot metrics for weight and waist change, workouts per week, and nutrition logging days.
- Added a four-week consistency view for completed workouts and nutrition logging.
- Progress dashboard refreshes when opened and when its date range changes.
- Uses existing local IndexedDB records only; no new stores, migrations, accounts, or network data services.


## Stage 14 — Advanced Custom Plans
- Seven-day weekly overview for each saved custom programme, with rest days clearly shown.
- Reorder exercises inside a session using the up/down controls.
- Add a default rest interval and optional coaching notes to each session.
- Session guidance is shown in the Training tab when the custom programme is active.
- Existing custom plans remain compatible; older sessions default to a 90-second rest display.
- All plan data remains in local IndexedDB. No database schema change or cloud service.


## Stage 15 — Workout Experience Upgrade
- The Training tab explicitly indicates when the built-in profile-based recommended programme is active.
- Exercise cards include an exercise-complete checkbox and completed-set count.
- A per-session rest timer can be started from each exercise using the session's configured default rest interval.
- Workout records now retain completed set counts, exercise completion flags and a concise completion summary.
- Training History displays the saved summary and per-exercise completion details where available; older records remain readable.
- Personal-best weight detection remains part of Training History.
- All changes use existing workout records and local IndexedDB; no schema migration or cloud services.


## Stage 15.1 — Recommended Programme Indicator Hotfix
- The Ready-made Programmes control now changes to “Using recommended programme ✓” and becomes non-interactive when the recommended profile-based programme is active.
- When a custom plan is active, the control returns to “Use recommended programme”.
- The active state card and button use the current profile theme accent (Classic orange/gold, Rose pink, or Neutral blue).
- No data structure or stored workout records are changed.

## Stage 16 — Smart Training Coach
- Added a training guidance panel showing a recent sleep average (last three logged days) and completed workouts in the last seven days.
- Added recovery-aware, non-medical guidance based on logged sleep, with a neutral baseline state when no sleep entries exist.
- Added exercise-level coaching based on the most recent earlier logged performance: previous working weight, completed sets, and a conservative prompt to consider a small increase only when all planned sets were completed with controlled technique.
- All guidance is generated locally from existing IndexedDB workout and recovery records. No new stores, schema changes, accounts, cloud services, or external APIs.


## Stage 17 — Advanced Nutrition Coach (v48)
- Added seven-day nutrition insight summaries using logged days only; missing food logs are not treated as zero intake.
- Added simple meal ideas based on remaining daily calorie targets, with protein context, using the bundled offline meal library.
- Added backdated water logging with date-specific totals; multiple entries are combined by day.
- Added backdated sleep logging and editing of an existing sleep entry for the selected date.
- Date controls prevent future-dated sleep and water entries.
- Uses the existing IndexedDB stores; no schema migration, account, cloud service, or external API.


## Stage 18 — Body Transformation & Measurements (v49)
- Expanded body check-ins to support optional waist, hips, chest, upper-arm and thigh measurements alongside weight.
- Added date selection to backfill or correct missed historical check-ins; selecting an existing date loads its values for editing.
- Added comparison insights against the previous recorded check-in and an expanded recent measurement history.
- Comparisons are descriptive only and do not estimate body-fat percentage or diagnose health.
- Existing measurements store remains in use; no database schema migration, cloud service, or external API.


## Stage 18.1 — Profile/check-in consistency (v50)
- Saving a check-in now synchronizes the Profile's current weight to the newest dated body check-in.
- Backdated edits remain in measurement history but do not overwrite a newer current profile weight.
- Refreshes the profile form and personal targets after a check-in so profile-based calculations use the current weight.
- No database schema changes.


## Stage 18.2 — Mobile refresh and Profile data tools (v51)
- Moved Backup & Restore (export, import and erase) into Profile & Settings; removed the standalone data-management section.
- Service worker cache version bumped to v51.
- Core app files now use network-first caching with offline fallback, so deployed updates are less likely to remain stale on installed mobile PWAs.
- The app requests a service-worker update check on startup and bypasses HTTP cache for service-worker script updates.
- Local-only data model and IndexedDB stores remain unchanged.


## Stage 19 — Balanced Body Check-ins (v52)
- Added optional shoulder circumference to body check-ins, bringing the optional circumference measures to six: waist, hips, chest, shoulders, upper arm and thigh.
- Shoulder measurements can be backdated and edited through the existing date-based check-in flow.
- Shoulder changes appear in the comparison insights and measurement history.
- Updated the measurement field layout to use a balanced three-column desktop grid and two-column mobile grid.
- No database schema migration; the existing measurements store accepts the additional optional field.


## Stage 20 — Visual foundation
- Introduces lighter graphite/charcoal surfaces and restrained glass styling.
- Adds profile-based default palettes: male = Classic Saiyan, female = Saiyan Rose, other/neutral = Saiyan Blue.
- Keeps manual palette selection available in Profile.
- Preserves existing data stores and app features; no database schema changes.
- Service worker cache version advanced to v53.


## Stage 21 — Home Command Centre
- Reorganises the Home screen into a character/progression hero, today's mission, compact daily stats, quests and transformation panel.
- Preserves existing data-bound element IDs and existing event handlers for hydration and navigation.
- No database schema changes. Service worker cache advanced to v54.


## Stage 22 — Training Command Centre
- Adds a visual training hero and clearer hierarchy for muscle coverage, training date, today's session and training history.
- Existing training, exercise, programme, logging and history elements retain their IDs and event wiring.
- No database schema changes. Service worker cache advanced to v55.


## Stage 23 — Nutrition Command Centre
- Adds Nutrition visual hero and clearer page hierarchy using theme-aware graphite and accent styling.
- Existing nutrition content, logging forms, food data, targets and event wiring remain in place.
- No database schema changes. Service worker cache advanced to v56.


## Stage 24 — Progress & Transformation Centre
- Adds a themed Progress hero and clearer page hierarchy for transformation tracking.
- Existing check-ins, measurements, charts, milestones and history remain in place.
- No database schema changes. Service worker cache advanced to v57.


## Stage 25 — Profile & Settings Centre
- Adds Profile hero, clearer settings hierarchy and theme-aware styling.
- Existing profile fields, palette controls, preferences, backup and restore remain in place.
- No database schema changes. Service worker cache advanced to v58.


## Stage 26 — Five-Destination Navigation & Interface Integration
- Replaces the eight-item top tab row with a floating five-destination dock: Home, Training, Nutrition, Progress and Profile.
- Exercise Library and My Plans are accessible from Training; Recovery Centre is accessible from Nutrition.
- Secondary pages remain intact and show the corresponding primary destination as active.
- No database schema changes. Service worker cache advanced to v59.


## Stage 27 — Adaptive Home Character Identity
- Replaces the Home hero emblem with a character illustration linked to the existing male/female body illustration assets.
- Home character updates through the existing applyBodyType profile/illustration selection path.
- Uses existing bundled artwork only; no external image requests and no database changes.
- Service worker cache advanced to v60.


## Stage 28 — Mobile Navigation Dock Fix
- Fixes conflicting mobile sticky navigation rules by explicitly clearing top and constraining dock height.
- Keeps five destinations in a compact fixed bottom dock with safe-area spacing.
- No database or application data changes. Service worker cache advanced to v61.


## Stage 29 — Original Saiyan Character Artwork
- Adds three original full-body warrior illustrations: Classic Saiyan (male), Saiyan Rose (female), and Saiyan Blue (neutral).
- Bundles locally optimised WebP artwork for offline use.
- Home hero character is selected from the saved profile identity; anatomical body diagrams continue to use their existing male/female artwork.
- Keeps Stage 28 compact fixed navigation and all local data. No database schema changes. Service worker cache advanced to v62.
- Transformation-stage variants and XP unlock logic are not part of this package; this stage integrates the base character identities.


## Stage 30 — Seamless Saiyan Hero Integration
- Removes the rectangular artwork backgrounds from the three bundled character assets using locally generated alpha masks.
- Refines Home hero composition with transparent character cutouts, theme-coloured radial aura, shadow integration and responsive sizing.
- Retains original artwork and Stage 28 fixed navigation. Assets remain local/offline. No database changes. Service worker cache advanced to v63.


## Stage 32 — Wide Cinematic Saiyan Home Art
- Changes the Home hero to use a full-width scene background with the live greeting and power card layered over a darkened left side.
- Uses bundled local wide artwork assets for Classic, Rose and Blue identities; no embedded UI text or controls in the scene assets.
- Responsive mobile composition uses a darker vertical overlay to preserve live text legibility.
- Preserves Stage 28 navigation and local data; no database changes. Service worker cache advanced to v65.


## Stage 33 — Android Hero Composition Fix
- Forces compact/tablet/mobile layouts to render the selected cinematic scene as the Home hero background.
- Hides the legacy inline character image container at responsive widths so it cannot appear as a small thumbnail beside the power card.
- Keeps the live greeting and power-level card above a dark readability overlay; navigation and local data unchanged.
- Service worker cache advanced to v66; no database changes.


## Stage 34 — Classic and Neutral Character Artwork Correction
- Replaces the damaged male Classic and neutral Blue scene assets with newly generated, complete wide cinematic compositions matching the approved Rose scene direction.
- Preserves the existing Rose artwork, Stage 33 Android hero layout, Stage 28 navigation fix, and all local data. No database changes.
- Artwork remains bundled locally for offline use. Service worker cache advanced to v67.


## Stage 37 — Navigation Foundation
- Preserved the five main destinations: Home, Training, Nutrition, Progress and Profile.
- Separated Profile (personal details, body metrics and goals) from Settings.
- Added a Settings hub with dedicated Appearance & Themes, Units & Preferences, and Data & Backups screens.
- Preserved existing setting controls and IDs so their current local save/load behaviour remains connected.
- Added nested navigation and back-to-hub links; nested Settings screens keep Profile highlighted in the five-item dock.
- No IndexedDB schema, store, record, workout, nutrition, progression or character-art changes.
- Service worker cache advanced to v68.


## Stage 46 — Evidence-informed 5-day default programme

The recommended programme now uses five resistance sessions (Monday, Tuesday, Wednesday, Friday and Saturday), Thursday active recovery, and Sunday full rest. It uses the same balanced split for all profiles. Existing custom plans and locally stored training history are not intentionally modified. Start with the listed beginner set counts and controlled technique; progress reps before load, and take an easier week when fatigue accumulates.
