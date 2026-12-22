# Priorities

## 2026-12-22 worldbuilding pass

Written: 88 interactive objects, home/tower/street dressing, five flat upgrades and the Golden Gregory secret. Screenshot-checked. Awaiting developer playthrough: walk to every object on desktop and touch, confirm nothing blocks doorways, buy upgrades in Campaign, complete the secret, and measure phone frame rate.

## 2026-12-22 visual pass

Written; awaiting developer playthrough. Checked only with fixed-camera screenshots and a tutorial start. Verify frame rate on a real phone, ingredient grabbing, night deliveries and Campaign interiors.

## 2026-12-18 town and character pass

Written for developer playthrough. Check voice consistency across encounters, optional Tasks from day 3 onward, saved decisions, room exhibits and storefront readability on desktop and touch.

## 2026-12-18 campaign handoff

Campaign right-click punch mapped. Check both pointer lock and drag-to-look during playthrough.

The fourteen-day Campaign supersedes the older story plans below for fresh saves. Written and awaiting developer playthrough on desktop and touch. Covers assignments, cutscenes, permanent choices, a social and banking phone, additional locations, housing, trust, crime, hospital recovery, two-handed combat and multiple outcomes. Legacy Career continues separately from the fresh-start rules. Endless stays independent.

Next, prioritize any progression blockers from the playthrough, then tune timing and economy. Verify cold resumes, shop exits and phone layouts across landscape sizes.

## Earlier milestones

Priorities 1 and 2 are written and awaiting developer review. Priority 3 has concurrent tickets, drive-through cars, a stock cart and credit purchases. Automatic timed ordering with two tickets and a third during rushes or on demand, rushes and combos, two separated grills, booth dining, pricing, supply expenses, shift clock and daily accounting are implemented. Local shift autosave is implemented. Payphone purchases and on-foot deliveries are implemented. Reorder based on developer feedback and dependencies. Combine work when practical. These are observable outcomes for developer review, not mandatory release gates. Track implementation separately from validation.

1. **Explore and cause trouble.** Wake behind the signed branch, walk inside, jump on a table, crouch, drag, stack and throw props. Use desktop and touch controls. Annotate two identical chairs separately, reload and export both notes. Keep TTS limited to NPC lines.
2. **Serve one ridiculous meal.** A cutout customer enters, orders ingredients, reacts to antics and accepts a physically prepared meal. Reversing ingredient order produces the same image. Wrong orders get a reaction. Payment happens once. Introduce sourced meme effects and stock consumption.
3. **Run a shift.** Serve concurrent dine-in and drive-through tickets. Restock, change prices, cover expenses and make questionable personal purchases. Recover from debt or an empty kitchen. Save and resume without losing items or duplicating cash.
4. **Complete a day.** Transition to night deliveries, pack several meals, reach different addresses on foot and sleep until morning. Populate a small town with wanderers and interactive surprises. Allow skipping work.
5. **Make the town ridiculous.** Add John visits, random events, tax trouble, karate, exaggerated reactions, dynamic music and positional ambience. Expand fixture interactions. Make every incident recoverable.
6. **Prepare v1 for the developer's content.** Review touch usability, performance, spoken text coverage, save recovery, annotation exports, interaction coverage and media provenance. Document any missing assets. Keep free play working while awaiting story input.
7. **Integrate supplied content as it arrives.** Cut out memes, connect them to behavior and build the campaign from the developer's outline. Endless now has its own independent slot.





Current handoff covers randomized guests and orders, explicit cooking, reversible staging, expanded pantry, quieter HUD, sprint and dynamic sky. Developer playtesting pending. Automatic timed tickets, compact ticket strip, separated grills and local shift autosave are written, awaiting playtest. Night deliveries with packing, five addresses and sleep are written, awaiting playtest. Two sidewalk residents now react to conversation and thrown props. The IRS visit now supports an empty-handed karate combo on desktop and touch. One starred night delivery offers an optional jump or crouch challenge for a $10 tip. Daily lunch specials pay $5 per matching ticket served from noon until 14:00.


Developer notes pass written, awaiting playtest: automatic day and night cycle, title screen and pause menu with title music, non-pausing panels, raw single orders, phrase pools and overlapping speech, readable ticket cards with held-meal highlight, reworked town with roads and parking, front-door NPC routing, swinging kitchen door and procedural models. Arrows removed.

Tutorial mode and larger ticket cards written, awaiting playtest.

Kitchen relayout, roof sign, John Pork visits, taxes and IRS visits, payphone junk shop and tutorial deliveries written, awaiting playtest.

Town pass written. All five homes face Main Street. Added gardens, back-road shops, wooded hills, perimeter fences and trip recovery at either road end. Desktop screenshots captured. Touch review pending.

Title screen now orbits smoothly in 3D around the restaurant and town (static under `prefers-reduced-motion`) with all NPC cutouts hidden until play starts.

Procedural color and normal maps cover the loaded lit 3D meshes. Desktop rendering reviewed. Mobile performance remains unverified.

Control instructions stay in How to Play and the tutorial. Start and resume no longer display control reminders.

Kitchen visual pass includes detailed grills, fridge, pantry drawers, packing bench and delivery bags. Next proposed model pass covers the customer counter and dining booths.

Removed oversized station signs and their supports. Ingredient labels remain. Tutorial directions use fixture colors and locations.

Counter and dining booth model pass written. Added inset panels, a customer-facing register display, service bell, cups, padded seats, placemats, condiment caddies and stool footrests. Dinner rush awards $10 every three consecutive correct handoffs from 18:00 to 20:00.

Lighting pass adds contact shading, material reflections, warm work lights and moving shadow coverage. Desktop uses MSAA; FXAA was removed after a Firefox black screen. Shift-report rush recap (lunch specials, dinner streaks, best combo, with backward-compatible save migration) and day-specific Career payphone briefings with guest callers are now written, awaiting playtest.

UI pass written: order tickets are paper receipts with a torn edge, countdown strip and dotted item list. src/ui.css adds shared HUD panel styling, button states and motion (receipt entrance and exit, urgent shake, money flash, toast pop, dialog and menu entrances) with reduced-motion support. Developer playtest pending, touch unverified.

Loading screen written: a branded card with a progress bar and stage text covers the page from first paint until the world draws its first frame. The roof sign no longer clips "JOHN PORK'S". Desktop checked in Chromium, touch unverified.

Customer roster expanded from 18 to 26 with portraits and dialogue for all nine moods. Awaiting playtest.

Career mode v1 written, awaiting playtest: separate Career and Endless saves and title entries, five placeholder chapters with soft objectives and cash rewards, spoken NPC story beats, objectives panel and chapter cards. Objective counting, chapter transitions and the finale are untested in play. Touch layout unverified.

Career calls and chats written, awaiting playtest: src/talks.ts plays the daily payphone call and optional Gail Mail and Jack Track chats as multi-message panels, with ticked topics saved in the Career save. Checked in Chromium by opening the call from the console; walking to the payphone and pressing Use, touch and later chapters are unverified.

Career story time versus service time written, awaiting playtest: each Career morning is story time (restaurant hidden and stopped, compass to the payphone, John's call) and service time shows only the chapter goals. Verified in Chromium: compass and one-line panel on a new career, and the call panel plays through and closes. A real full day and touch are unverified. The Career save shape changed, so older Career saves restart.

Gail Mail and Jack Track now have dedicated art across town, conversations and cast profiles.

Added four more talkable town residents (Brenda Loaf, Sidney Suds, Marge Hedge, Carl Curb) with dedicated cutouts, rotating lines, impact reactions and Career chat trees, and expanded the customer pool from 26 to 34 with public/locals.png portraits, 9-mood dialogue and cast entries. Awaiting playtest.

Renamed the game to The Ballad of Gregory Bacon, the restaurant to Gregory Bacon's Slopperia, and the boss to Gregory Bacon with original wealthy-mogul artwork (public/gregory-full.png, public/gregory.png). Internal IDs and save keys preserved. Awaiting playtest.

Dialogue rewritten in a deadpan, sincere tone with no internet slang (customer phrases, Career story and chats, resident and visitor lines), awaiting playtest. Title menu decluttered (Continue plus a small NEW per mode, minor pages in one compact row), Gregory shown uncropped on the title, the roof cutout removed with the roof sign centred, and Settings gained Delete all save data. Title layout and save deletion checked in the browser; roof seen only from the title view.

Added Mousebert plus five new customers (Barnaby Bucket, Patty Puddle, Vernon Vacuum, Mabel Mailbox, Otis Ottoman; 40 total) and two new random event visitors (Sal Monella the salmon health inspector and Francine Fork the swan food critic) with mutual exclusion across all four special visitors. Added You (The Manager) to the Cast page (`public/player.png`, 51 cast entries total). All new cutouts are finished and edge-checked on teal. Awaiting playtest.

Positional ambience, dynamic jukebox filtering, independent audio sliders (Speech, Effects, Ambience, Music), expanded branch/town fixture gags (working light switch, ringing service bell, caffeinated coffee urn, Ice Cube Vending Machine + Luxury Water Buyback Kiosk, staff restroom, dumpster, newspaper box, tip jar, suggestion box, Employee of the Month plaque) and four enterable back-road shops (The Loaf, Gravy Bank, Bait & Bytes, Suds) with four shopkeepers with final cutouts (Arthur Crumb, Millicent Ledger, Chipper Hook, Dorothy Lint; 55 cast entries total) written, save-compatible. Awaiting developer validation and playtest.

Priority 6 v1 readiness pass written, awaiting playtest: landscape-phone/touch overflow polish across `.talk`, `.ledger`, `.slopperia-notes`, and Settings; richer annotation metadata (`day`, `phase`, `mode`, granular area names including all four back-road shops, mobile-safe JSON export, IndexedDB guard, duplicate-save clearing); hardened save validation/deduplicated warnings/scenery-overlap restore; pause-menu `UNSTUCK (BACK LOT)` recovery; and a full touch controls overhaul replacing the 11-button grid and `•••` overflow drawer with a 4-button contextual thumb cluster, toggle crouch, sprint-lit floating stick, and compact bottom-center `SHIFT / NOTE / ❚❚` bar.

## 2026-12-18 follow-up

Written for developer review: full morning story isolation, contextual soundtrack, six phone apps, expanded character arcs, branching objectives, interactive fieldwork and personalised closing scenes. Next, check saves made before and after the first meeting, automatic sleep, the transition to service, phone navigation on landscape touch screens and alternate story outcomes.
Quest interaction fix written. Verify desktop and touch prop handling, contacts and shop access while service stays paused.

## 2026-12-18 shop wares

Shopkeeper counters with daily goods and permanent upgrades are written, awaiting playtest on desktop and touch. Check buying, redelivery, each upgrade's effect, and saves from before this change.

NPC voice generation is underway. The single-character `--reset-voice` command is written and awaits developer validation. Audition a fresh reference, regenerate that speaker with `--speaker` and check playback alongside an unchanged character.

## 2026-12-20 restaurant pacing

Shorter daytime shifts, capped arrivals, early closing, tray prep, meal editing, oddball bonuses, trick shots, guidance, reactions and shift records are written. Awaiting desktop and touch playtests. Compare cash after five orders against restocking costs and check afternoon pressure, conversation pauses, saved trays and pending early closes.

Cast voice previews are implemented and awaiting desktop and touch playtesting.

## 2026-12-20 city pass

Written, awaiting developer validation. The 14 buildings now have 19 layouts, including the two-storey flat and five-storey tower. Added district glazing, street details, distant blocks, elevated rail and a local CC0 model catalog. Next review the walk from the branch to each address, test stair and lift returns, check save restoration upstairs, and inspect customer routes, mission staging and mobile frame times.

## 2026-12-20 — Staircases, tunnel clearance and Kenney replacements

Rebuilt four road tunnels, cleared adjacent skyline geometry and added walkable stairs in the flat and tower. Inspected 19 floor layouts and four tunnel approaches with ?testing=1. Next pass should focus on carried objects on stairs, touch play and drive-through service.

## 2026-12-20 — Clearance pass

Checked placement across 19 floors. Corrected lighting, furniture, landscaping, floor collision, loaded stair turns and drive-through spacing. Next inspect live rush-hour queues, touch carrying and saves on stair landings.

## 2026-12-20 voice reset

Nine character references refreshed. Developer to audition the takes and resume missing clips with `npm run voices`.
- 2026-12-22: interiors, ingredient, payphone, street lamp and drive-through marking pass written; awaiting developer playtest.

- 2026-12-22: visual pass 3 written: procedural furniture, cased doorways, walk-in-depth lift cab and shaft, detailed rear walls. Awaiting developer playtest.

- 2026-12-22 generated artwork wired into all 51 framed pictures. Awaiting in-game review.

- 2026-12-22 implemented the 15 district notes. Check tower circulation, art sightlines, doorway clearance and tunnel signs in play.

- 2026-12-22 revised print loading, exhibit mounting and interior artwork clearance. Awaiting visual confirmation.

- 2026-12-22 browser review completed for 51 framed prints, ten exhibits and house layouts. Adjusted bank and restaurant signs, furniture, rugs, storage and press clearance. Player collision walkthrough remains separate.

## UI redesign (2026-12-22)

Written: receipt tickets, speaker textbox, HUD and dialog restyle. Waiting for portrait sheets and developer validation.
