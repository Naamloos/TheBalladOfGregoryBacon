# Development log

## 2026-12-16 — Design handoff

The workspace began empty apart from Git metadata. Added AGENTS.md, SPEC.md, ARCHITECTURE.md, ROADMAP.md, ASSETS.md and this log. Preserved the original boss image in assets/source/john-pork.png and verified matching SHA-256 hashes. No runtime, dependencies or setup commands yet. No builds, tests, lint or type checks run.

Latest decisions supersede early pitches. The silent player manages one branch alone. John is the wealthy boss. Days are for restaurant service, nights for delivery. No seven-day debt deadline. The story outline and additional memes will come later. Neither blocks starting the game.

### Proposed next plan awaiting approval

On "continue", scaffold TypeScript with Vite, Three.js and Rapier using npm. Add the entry page, source modules and setup instructions. Build the first explorable restaurant and parking lot with sleeping bag spawn, John Pork sign, dining area, kitchen and drive-through. Implement desktop and touch movement, jumping, crouching, physical prop handling, basic spoken interactions and a separate annotation editor with local IndexedDB storage and JSON export. Prioritize a playable space over detailed town scenery. Leave full world saves and the service economy for later. Record dependencies, controls, developer review steps and the next proposed plan here.

## 2026-12-16 — First playable implementation

Added Vite and TypeScript setup, Three.js with @types/three, Rapier (@dimforge/rapier3d-compat), src game modules, CSS and public/john.png. GPT-6 Luna agents worked on world, controls and notes. Claude Haiku contributed dialogue via claude. Gemini 4 Neon reviewed layout via agy. Integrated the work, corrected blocked paths and overlapping furniture, added kitchen prop shapes and signed the rear entrance.

Run npm.cmd ci on a fresh checkout, then npm.cmd run dev. Dependencies already installed here. For a phone on a trusted LAN use npm.cmd run dev -- --host and open the network address. Notes are local to the browser and origin.

Developer review pending. No builds, tests, type checks, lint or playthrough performed. Check clock-in, WASD/mouse, Shift crouch, Space jump, E use, G grab/drop, F throw, N annotate, Tab review/export, Escape pause and touch equivalents. Try annotating two different chairs then reloading. Check collision and touch feel. Props have simplified box colliders. Decorative details share parent targets or use scenery points. TTS currently covers instructions, interactions and note feedback, with full UI narration still pending. No cooking or customers yet.

### Proposed next plan awaiting approval

On "continue", implement the first ingredient order loop across desktop and touch. Add one original cutout customer, queue and counter behavior, a spoken ingredient ticket, physical prep and deterministic PNG meal selection. Check ingredient contents at handoff, react to mistakes and table jumping, pay once, track stock and allow another order. Source real meme effects where redistribution is clear. Leave full shift scheduling, world saves and the larger economy for subsequent work.

## 2026-12-16 — Counter service

Worked solo as requested. Added src/service.ts and src/shift.css, integrated with main, world, controls and index. No new dependencies. Added four original cutouts and two licensed audio files documented in ASSETS.md. Simplified queue uses the same pigeon for both customers. One active order, no shift clock. Prices are provisional. Restocking can incur debt.

Review with npm.cmd run dev. Walk in through the staff door. Follow the arrow and gold marker. G or left click grabs, E or right click uses. Touch has Grab and Use. Add bun and cheese individually to the striped grill, use empty-handed to cook, grab the result and use the counter. Repeat in reverse order to compare pictures. Try a missing ingredient, an extra, throwing props, jumping on tables, fridge recall, clearing via the bin and jukebox playback. Notes persist but the shift resets on reload. Code and asset headers inspected and edited files formatted. No build, test, type check, linter or playthrough run.

### Proposed next plan awaiting approval

Continue solo. Expand service to simultaneous dine-in and drive-through tickets, distinct arriving customers and cars, clear routing, order-specific payments and a stock purchasing screen with prices. Retain the easy recovery path. Defer world saves until the shift state is stable.

## 2026-12-16 — Two queues and throwable orders

Solo implementation. Added customers.ts, menu.ts, supplies.ts, surfaces.ts and effects.ts. Updated controls, main, world, service and shift styles. No new packages. Expanded the floor from 10.6 × 14 to 14.6 × 18, lowered counters and shrank props. Added Petrik and four other cutouts, four new dishes, the drive-through, stock purchases, count-aware requests, aim assistance, automatic cooking on final ingredient tosses, customer catches and all 11 supplied MP3s. NPC speech only. Existing notes persist but booth and seat identifiers changed with the new four-booth layout. Old snapshots retain their earlier coordinates.

Use npm.cmd run dev and open http://localhost:5173/?testing=1 for authorized checks. Drag to look in this mode. Click to grab then click again to throw. G drops, F throws, E uses a station, Q switches tickets and the wheel adjusts reach. On touch use Grab, Throw and Ticket. Buy or recall supplies at the fridge. The pause screen has look speed and effects sliders.

Developer authorized focused browser diagnosis of a temporary freeze. Chrome moved from the sleeping bag into the kitchen, looked around and paused/resumed with no console error observed. The original freeze did not recur. After the developer requested no mouse capture, repeated the focused check in testing mode with pointer lock blocked and counted zero requests. No builds, type checks, lint, full service playthrough or device checks. Developer should review throwing feel, both payment paths, sound levels and mobile layout. Dine-in customers still exit after payment. The car follows a fixed lane. No world save yet.

### Proposed next plan awaiting approval

Continue solo. Add actual booth dining, customer-specific reactions and a shift clock with a voluntary end-of-day summary. Let the player set a price markup, pay supply expenses and see net income. Keep the two service points and allow unlimited recovery from debt. Leave nighttime delivery and persistent world saves for their own pass.

## 2026-12-16 — Booth dining, floor plan and shifts

Solo implementation. Added layout.ts, grills.ts, shift.ts and jukebox.ts. Reworked world, controls, customers, main, shift styles and service. No new packages. The shared floor plan moves the car lane outside the left wall. Both order stops require manual acceptance. E or click at red stations, serve at green stations. Either grill can cook for either customer. Paid diners walk to a booth and eat before leaving. Existing notes keep their original coordinates, which can differ from the updated branch.

Use M, the Shift touch button, the shift terminal or sleeping bag to manage the day. One real second advances a game minute from 08:00. After 20:00 service continues in overtime. Price adjustment ranges from −25% to +75%. Higher markup slows subsequent arrivals. Purchases book an expense when paid. Negative balances are allowed. Confirming close clears active batches and tickets. Cash, stock and pricing carry forward until reload. Night deliveries and world persistence are pending.

Fixed a Vite reload crash caused by unregistered booth diners. With developer approval, checked local Chrome at ?testing=1 with pointer lock blocked and zero requests. Used browser-only instrumentation to position the player, advance simulation and exercise both lanes. Verified manual order capture, simultaneous throws and cooking, wrong-window recovery, duplicate payment prevention, booth occupancy, $22 from two meals and day rollover. Checked a $1 supply debit and a +75% change affecting a new $12 quote ($21) while keeping a $10 quote. Confirmed four audio sources playing via simulated track endings and inspected landscape touch emulation including the shift report. No real device, full-length shift, build, type check or lint run.

### Proposed next plan awaiting approval

Continue solo. Add local world saves with versioned IndexedDB snapshots for the active shift, player and objects, pricing, stock, tickets, booth visits and both grills. Keep notes independent. Include explicit save, resume and new-game controls with confirmation before replacing progress. Then move on to the nighttime delivery phase.

## 2026-12-16 — Kitchen and customer pass

Expanded menu, customers, layout, world, models and sky. Added 12 guests with dialogue, 24 new requests and dishes, eight shelf ingredients and two sprite sheets. Independent random draws keep queued faces and accepted tickets stable. Updated main, controls, service, grills, shift and HUD for explicit cooking, targeted removal, sprint, stronger gravity and a single receipt. No new dependencies. Developer reserved validation. No builds, tests, type checks, lint or browser checks run. No known blockers. Start with npm run dev and use ?testing=1 to avoid mouse lock. Next proposal is versioned local shift persistence with reload recovery and separate notes.

## 2026-12-16 — Overcooked-style service

Codex implemented most of this pass before running out of usage; Claude finished it. Orders now arrive automatically into six slots (three per lane), each with a shrinking patience timer. Speed tips, a ×5 combo, angry departures on expiry and lunch/dinner rushes. Grills moved to opposite ends of the kitchen. New src/tickets.ts compact strip: small icon cards with timer bars, only the selected ticket expanded, narrower on phones. New src/save.ts autosaves the shift to localStorage (not IndexedDB as first proposed). Claude fixed an undefined variable in diner animation that would have crashed booth dining. No new packages. No build, type check, lint or playthrough run. Developer should check ticket strip size on desktop and phone, expiry, rush pacing, reload resume and the localStorage choice.

### Proposed next plan awaiting approval

Night delivery phase: after closing, pack several meals into a bag, walk or scooter to addresses in a small town, then sleep until morning.

## 2026-12-17 — Night deliveries

Solo implementation. Ending a shift now starts night: walk-ins stop, 2 + day delivery orders (up to five) appear in the ticket strip as compact address cards. Cook each at either grill, pack it by serving or throwing it at a green pickup, then ride the scooter behind the branch to five new houses in the lot and use their front doors. Sleeping (bag or shift desk) starts the next morning and cancels undelivered orders. Delivery income appears in the report. Touched layout, world, shift, service, tickets, save, main and shift.css. No new packages or media. Save key moved to slopperia.shift.v2; earlier test saves are ignored, not deleted. Riding has no visible scooter model under the player yet. No build, type check, lint or playthrough run.

### Proposed next plan awaiting approval

Populate the town with wanderers and small interactive surprises along delivery routes, plus a visible scooter model and a simple delivery timer bonus.


## 2026-12-17 — WebAssembly TTS with male and female voices

Replaced the `window.speechSynthesis`-only `speak` helper with a Piper VITS WebAssembly TTS pipeline (`@mintplex-labs/piper-tts-web`, cached in OPFS) running in a background Web Worker, with automatic fallback to `window.speechSynthesis` while the voice models download/initialize or if WASM synthesis fails. Tagged all 18 characters in `src/customers.ts` as `'male'` or `'female'` (`Rita Rummage`, `Nancy Trash`, and `Iris Blink` use female voice `en_US-amy-low`; male characters use `en_US-ryan-low`), with matching gender-hinted voice/pitch selection in the `speechSynthesis` fallback. Also fixed synchronous `speechSynthesis.cancel()` + `speak()` swallowing fallback utterances and added `[TTS]` console diagnostics.

- **Files added:** `src/tts.ts`, `src/tts.worker.ts`, `vite.config.ts`.
- **Files updated:** `src/customers.ts`, `src/main.ts`, `src/service.ts`, `package.json`, `package-lock.json`, `ARCHITECTURE.md`, `DEVLOG.md`.
- **New dependencies:** `@mintplex-labs/piper-tts-web` (`^1.0.5`), `onnxruntime-web` (`1.18.0`).
- **Setup:** Run `npm.cmd ci` (or `npm.cmd install`) and `npm.cmd run dev`, then open `http://localhost:5173/?testing=1`. First load downloads and caches the Piper voice models in OPFS; dialogue falls back to `window.speechSynthesis` until the worker signals ready.
- **Validation status:** Not run (developer owns builds, type checks, lint, and browser verification).
- **Blockers:** None.

### Proposed next plan awaiting approval

Verify the Piper WASM worker, male/female voices, and fallback behavior in a live browser (`npm.cmd run dev` with `?testing=1`), then continue with the night delivery phase or any adjustments to voice quality/selection.

## 2026-12-17 — Developer notes pass

Worked through all in-game notes plus follow-ups. Sonnet subagents wrote src/phrases.ts, the town and routing rework (world.ts, layout.ts, customers.ts, new door.ts) and the model overhaul (new props3d.ts, world.ts, makeCar). Claude wrote the rest and reviewed their reports.

- Clear notes button (two clicks). Fridge and shift report no longer pause the world.
- Six single-ingredient requests served raw; raw ingredients thrown at customers get a reaction.
- Phrase pools for all 18 characters; NPC speech overlaps up to four voices.
- Automatic day cycle: close at 20:00, forced leave at 21:00, night begins when the floor is empty, sleep in the bag, pass out at 04:00. Manual end-shift removed.
- Full title screen with animated art, settings, how-to-play and credits pages; sidebar pause menu with notes and quit to title; New game erases the save after confirmation. Title music Pixel Peeker Polka (faster), see ASSETS.md.
- Guidance marker removed. Ticket cards list ingredient names with counts and crossed-off parts; tickets satisfied by the held meal are outlined.
- Town: roads, sidewalks, parking lot, monument sign; houses moved to roads. NPCs walk through the front door. Hip-height swinging kitchen door. Procedural models for counters, kitchen, booths, jukebox, cars, trees, houses, lamps, payphone and scooter.

Files: src/controls.ts, controls.css, game.css, shift.css, shift.ts, service.ts, menu.ts, notes.ts, tts.ts, jukebox.ts, tickets.ts, save.ts, main.ts, customers.ts, world.ts, layout.ts, new phrases.ts, door.ts, props3d.ts, public/title.mp3. No new packages. Nothing built, type-checked or playtested; expect a first-run TypeScript or visual fix pass. Uncertain: payphone and scooter facing, door tuning, door leaves blocking aim through the passage. Earlier test saves still load only if their shape matches; New game resets them.

### Proposed next plan awaiting approval

Fix whatever the first dev run reports, then tune pacing (walk speed, day length, delivery count) from playtest, and add town wanderers and small surprises along delivery routes.

## 2026-12-17 — Tutorial and larger tickets

Ticket cards grew from 104 to 132 px wide with 13 px text (104 px on phones). Added src/tutorial.ts and tutorial.css: a TUTORIAL title button reloads with ?tutorial, runs ten guided steps (enter, first order, grab, load grill, finish ticket, cook, grab meal, serve, raw soda order, running the place) in a panel above the prompt, with desktop and touch wording. Clock frozen and saves disabled during the lesson; afterwards play continues as practice until Quit to title. Touched service.ts, main.ts, controls.ts, shift.css. No packages. Nothing built or playtested; the previous pass is also still unvalidated.

### Proposed next plan awaiting approval

Fix first-run issues from the developer's playtest, tune pacing, then town wanderers and surprises along delivery routes.

## 2026-12-17 — Docker deployment

Added Dockerfile (Node 22 build stage, nginx 1.27 serving dist/), docker/nginx.conf (SPA fallback, wasm/mjs/onnx types, gzip, immutable caching for /assets/), compose.yaml (host port 8080 → 80, joins external uwu-weeb-network) and .dockerignore. No new packages. Not built or run.

Setup: `docker compose up -d --build`, then point the reverse proxy at `http://<host>:8080`.

### Proposed next plan awaiting approval

Fix first-run issues from the developer's playtest, tune pacing, then town wanderers and surprises along delivery routes.

## 2026-12-17 — Kitchen layout, visitors, taxes and junk

A Sonnet subagent rearranged the kitchen to the developer's drawing (grills at x ±5 on the rear wall, trash and fridge in the rear corners, pantry islands at x ±4.5, z 4.5 holding all bins) and added a lit JOHN PORK'S SLOPPERIA roof board beside the John cutout (layout.ts, world.ts). Claude added: tutorial delivery steps and sleep-to-start; src/junk.ts payphone shop with eight physics toys; src/visitors.ts John Pork inspections and IRS visits; taxes in shift.ts with a File taxes button; save validation for owned items. Touched main.ts, service.ts, shift.ts, save.ts, tutorial.ts, customers.ts (exported along). No packages or new media. Existing saves will not load (new shift fields); the title now shows New game in that case. Nothing built or playtested. Uncertain: roof sign sits beside John rather than under him, lower bin settling on islands, visitor timing.

### Proposed next plan awaiting approval

Fix first-run issues from playtest, tune visitor and tax pacing, then town wanderers and route surprises.

## 2026-12-17 — Signage pass

Removed the roadside monument sign by the lot (monument-base, monument-sign). Rebuilt the Main Street boss billboard in world.ts: 12 m black panel with gold frame, two posts (new id sign-post-east), John portrait, "JOHN PORK / OWNS THIS TOWN / NET WORTH: YES / YOUR TIPS BOUGHT HIS FOURTH YACHT", red strip "HE IS WATCHING. HE CAN AFFORD TO." and three floodlights. Kept sign-post and roadside-billboard ids. No packages or media. Not built or playtested.

### Proposed next plan awaiting approval

Fix first-run issues from playtest, tune visitor and tax pacing, then town wanderers and route surprises.

## 2026-12-17 — Panel audio fix

Closing the fridge, payphone or shift report briefly left neither the panel flag nor active set before pointer lock returned, so the main loop ran service.pause, cancelling speech and stopping the jukebox with nothing to restart it. Controls now keeps panel set until lock, drag-look or touch play resumes. Not yet verified in a browser.

## 2026-12-17 — Tutorial refresh and sign depth fixes

Tutorial text now matches the current kitchen (pantry islands, back-wall grills) and covers concurrent tickets, patience bars, ticket switching, the trash can, taxes, IRS, John Pork and the payphone. Roof sign and billboard text planes were given separate depths to stop z-fighting. Not yet verified in a browser.

### Proposed next plan awaiting approval

Fix first-run issues from playtest, tune visitor and tax pacing, then town wanderers and route surprises.

## 2026-12-17 — Ticket faces and unique customers

Ticket cards show a round portrait of the ordering customer, cropped from the same sprite sheets as the 3D cutouts. Orders.draw now excludes anyone in a slot or eating in a booth (guests.seated), refilling the shuffle bag only from people not on screen, so no customer appears twice. Not yet verified in a browser.

## 2026-12-17 — Tutorial in place, saved progress

The TUTORIAL title button no longer reloads with a query flag. The save is now read and validated at load but only restored when the player picks Continue; New game and Tutorial start from the untouched world and, after a REPLACE SAVE? confirmation if a save exists, overwrite it. The tutorial step is saved (game.tutorial, -1 when off) and Continue resumes the lesson. Sleeping after the final step removes the panel, resets the shift to a fresh day 1 with stock refilled, and play continues as the real game. Touched controls.ts, save.ts, main.ts, service.ts, tutorial.ts. Quit to title still saves and reloads. Not yet verified in a browser.

## 2026-12-17 — Bags, compass, tutorial visitors

Removed the scooter (world, layout, props3d model, service, main speed, save fields). Added a BAGGING table at (0, 6.4) between the pantries and five pooled delivery bag bodies; meals thrown or used on the table at night become a labelled bag to carry, and front doors only accept the matching bag. A compass pill at the top of the HUD points to the carried bag's house with distance. Tutorial now summons John Pork (with an order to serve while he watches) and an IRS agent (pay with E), mentions the payphone, and teaches bagging, grabbing the bag and following the compass. Touched layout, world, props3d, junk, main, service, save, tutorial, visitors, shift.css. Saves with old riding/scooter fields no longer validate. Not yet verified in a browser.

## 2026-12-17 — Mobile graphics, fullscreen, fps

Touch devices: no antialiasing or shadows, pixel ratio capped at 1, fog 18–46 m and camera far 52 m. All devices: adaptive render scale (down to 0.5 on mobile, 0.7 on desktop) from a smoothed frame time checked once a second; shadow map redrawn every other frame. Starting play by touch requests fullscreen and a landscape lock where supported. public/manifest.webmanifest (fullscreen, landscape) and mobile web-app meta tags let Add to Home Screen launch full screen, including on iPhone. Earlier fixes this session: duplicate `bag` declaration in world.ts renamed, crosshair CSS scoped to #hud > i so it no longer hijacks the compass arrow and ticket faces. Not yet verified on a device.

## 2026-12-17 — Sidewalk residents and README

Added Gail Mail and Jack Track in src/main.ts and src/visitors.ts with stable targets, sidewalk patrols, conversation and impact reactions. They reuse pigeon and rabbit art and restart their routes on reload. README.md covers setup, controls, saves and a first shift. Updated ROADMAP.md. No new dependencies or media. No builds or tests run. Interaction playtesting pending. No implementation blockers. Next proposal is desktop and touch karate with temporary IRS knockback.

## 2026-12-17 — IRS karate and first-person hands

Replaced the visiting boss portrait and procedural auditor with full-body cutouts. Face the waiting agent empty-handed and press F or tap KARATE to clear the bill, throw two punches and send the agent tumbling toward the exit. Added idle, guard, extended strike, glowing carry and release poses. Updated src/main.ts, game.css, visitors.ts, controls.ts, service.ts, tutorial.ts, README, ROADMAP and ASSETS. Five PNGs added, no new dependencies or save fields. Staged desktop screenshots with isolated visitor timing and placement. No builds or tests. Touch playtesting remains pending. No known blockers. Next proposal is a random delivery event.

## 2026-12-17 — README story and play link

README.md now introduces the manager's story and links to https://slop.naamloos.dev/. Documentation only. Reviewed the Markdown locally. No new dependencies, blockers or gameplay changes. The next gameplay proposal remains a random delivery event.

## 2026-12-17 — Doorstep encounters

src/service.ts stars the first shuffled delivery outside the tutorial. The saved customer determines air mail or quiet delivery. Jump or crouch within five metres carrying the correct bag to qualify for $10 on handoff. Qualification resets on reload before payment. src/main.ts supplies movement state and src/customers.ts shares existing art. Updated ROADMAP.md. No new media, dependencies or save fields. Staged desktop screenshots at 404 Gravy Court confirmed both prompts, actions and $30 payouts on $20 orders. Touch unverified. No builds or tests. No blockers. Next proposal is a featured ingredient lunch special.

## 2026-12-17 — Main Street and town limits

Moved all five houses opposite the restaurant without reordering saved doors. Added gables, gardens, shops, pine hills, tunnel scenery, fences and hazard signs. Crossing the street ends triggers a forward fall, blackout and return to the rear entrance with a hint. Updated src/layout.ts, world.ts, props3d.ts, main.ts, controls.ts, SPEC and ROADMAP. No new dependencies or media. Staged desktop views and walked over one boundary for screenshots. No builds or tests. Touch, carried-item recovery and old saves unverified. No blockers. Next proposal remains lunch specials.

## 2026-12-17 — Restaurant title view

src/main.ts uses a fixed front camera until clock-in. Removed the striped portrait backdrop in src/controls.ts and src/controls.css. Updated ROADMAP.md. Desktop screenshot captured at 1280×720. No builds, tests, new dependencies, assets or blockers. Mobile framing unverified. Next proposal remains lunch specials.

## 2026-12-17 — Surface textures and normals

Updated src/surfaces.ts, src/props3d.ts and src/main.ts with shared procedural finishes, normal maps and textured emissive fixtures. Preserved flat artwork and UI. Updated ASSETS and ROADMAP. Desktop screenshot session found 1,166 standard/physical meshes with both maps and UVs, none missing. No builds, tests or new dependencies. Mobile performance unverified. No blockers. Next proposal remains lunch specials.

## 2026-12-17 — Quieter HUD

Removed automatic control reminders from src/controls.ts and the unused callback in src/main.ts. Updated ROADMAP.md. Captured desktop resume screenshot. No builds, tests, new dependencies or blockers. Next proposal remains lunch specials.

## 2026-12-17 — Kitchen model pass

Updated src/props3d.ts, src/world.ts and src/junk.ts with detailed grill rigs, restock fridge, pantry fittings, two-sided packing station and folded delivery bags. Preserved collider shapes and IDs. Updated ASSETS and ROADMAP. Desktop screenshots used a staged full bench and revealed a signpost clearance issue. Moved the posts outward. No builds, tests, new dependencies or blockers. Touch performance unverified. Next proposal is the customer counter and dining booths.

## 2026-12-17 — Clearer kitchen sightlines

Removed station boards and hanging hardware in src/world.ts. Kept ingredient labels, exterior wayfinding and restaurant branding. Updated instructions in src/tutorial.ts, src/service.ts, src/controls.ts, README, SPEC and ROADMAP. Desktop screenshot pass only. No builds, tests, new dependencies or blockers. Next proposal is the customer counter and dining booths.

## 2026-12-17 — Customer counter and dining booths

Updated src/props3d.ts and src/world.ts with detailed furniture and fixed props. Cups, bell and caddies have individual interaction and annotation targets. Preserved the open sightlines and teal pickup area. Updated ASSETS and ROADMAP. Desktop screenshot pass only. No builds, tests, new dependencies or blockers. Touch performance and live service unverified. Next proposal is a bonus for serving orders featuring the daily lunch ingredient.

## 2026-12-17 — Daily lunch specials

src/shift.ts rotates six featured ingredients by day. src/customers.ts favors a matching request when available and absent from the queue. src/tickets.ts and src/shift.css mark qualifying tickets. src/service.ts adds $5 once on successful raw or cooked handoff during the lunch rush and corrects the raw serving prompt. Updated ROADMAP.md. No save changes or new dependencies. Staged desktop screenshots showed a $15 cheese sale including $5 bonus and expiry at 14:00. No builds or tests. Touch and drive-through payouts unverified. No blockers. Next proposal is a dinner rush streak challenge.

## 2026-12-17 — Dinner rush streaks

src/shift.ts and src/service.ts reuse the saved combo for repeatable $10 rewards every three correct dinner handoffs. Tips retain their cap. Updated README and ROADMAP. Desktop screenshots showed three staged raw counter orders, a $22 third sale including $10 and rollover to 0/3. Two texture warnings appeared during loading. No builds, tests, new dependencies or save fields. Other lanes and touch unverified. Next proposal is a rush recap in the shift report.

## 2026-12-17 — Shading and desktop anti-aliasing

Added src/shading.ts, integrated it in src/main.ts and adjusted src/sky.ts. Shared depth pass, environment reflections, warm work lights, camera-following sun shadows and desktop MSAA plus FXAA. Updated ARCHITECTURE and ROADMAP. Desktop screenshots captured at day and staged night. Chrome reported gradient and potential uninitialized variable warnings in Three.js FXAA. No builds, tests or new dependencies. Mobile performance unverified. Next proposal is the rush recap, with permission to break older saves.

## 2026-12-17 — Receipts and UI motion

Reworked order tickets as larger receipts (178px, monospace 16px, torn bottom edge, dotted leaders, countdown strip, tick marks for held items). TicketStrip now reuses nodes so only new tickets animate in and retired ones fade out. Added src/ui.css with shared HUD panel styling, button hover, press and focus states, receipt urgency shake, money counter flash on balance change (small hook in Shift.render), toast and prompt pop, dialog and menu entrances, and reduced-motion handling. Files: src/tickets.ts, src/shift.css, src/shift.ts, src/ui.css, src/main.ts. No new dependencies or media. Formatted changed files with Prettier. No builds, tests, type checks or browser playthrough run, so layout on narrow touch screens is unverified.

### Proposed next plan awaiting approval

Playtest the receipts at desktop and phone sizes at http://localhost:5173/?testing=1 and adjust widths or spacing from what you see. Then continue with the featured ingredient lunch special follow-up already proposed.

### Firefox black screen

The deployed build showed a black screen in Firefox only. A user-agent fallback that skipped all shading was rejected because it cost visuals. Per the developer, the contact-shading pass stays and only FXAA is removed: src/shading.ts no longer creates the FXAA target and material, and the contact pass draws straight to the screen as mobile already did. The FXAA shader produced the X3595 gradient-in-loop warning, which makes it the likeliest culprit, but this is unconfirmed. Desktop edges rely on 4x MSAA alone. Temporary diagnostic switches were tried and removed. The developer's Firefox Developer Edition showed black on a large viewport, then rendered normally in every variant, so it is treated as a local browser fault. Regular Firefox is untested.

## 2026-12-17 — Loading screen and sign fix

Added a loading screen (index.html, src/loading.ts, four stage calls and the done call in src/main.ts) so the hands and HUD no longer show raw while physics, fonts and the world load. Fixed the roof sign: the SLOPPERIA glyphs overlapped the lower fifth of JOHN PORK'S, so SLOPPERIA moved down and shrank from 190 to 175, and sign text planes now use depthWrite false with a render order (src/world.ts). No new dependencies or media. Checked in Chromium only: the sign reads whole and the loading card shows with its stage text. Touch and Firefox unverified. No tests run.

### Proposed next plan awaiting approval

Playtest the receipts, loading screen and sign, then continue with the featured ingredient lunch special.

## 2026-12-17 — Luckiest Guy display font

Replaced Anton and Impact with Luckiest Guy (public/LuckiestGuy-Regular.ttf, Apache 2.0, license beside it) for titles, buttons, headings, the loading screen and canvas signs. Arial body text and Courier receipts are unchanged. Weight 900 on display text became 400 because the font has one weight. Files: index.html, src/controls.css, shift.css, tutorial.css, ui.css, main.ts, world.ts, jukebox.ts, ASSETS.md. The jukebox credit now links the new license. Anton files are unused but kept. Checked in Chromium: menu, roof sign, wall signs and receipts render. Ledger, supplier dialog and tutorial text not viewed. No tests run.

## 2026-12-17 — Commissioner and Courier Prime

Standard text now uses Commissioner and receipts and the ledger use Courier Prime, both loaded through @font-face in index.html. The Commissioner download was 729 KB, so it was trimmed with fontTools to the weight axis and Latin glyphs (74 KB). No packages added. Files: index.html, src/controls.css, shift.css, tutorial.css, game.css, notes.css, ASSETS.md and the new files in public/. Checked in Chromium: menu and receipts. The ledger, supplier dialog, notes dialog and tutorial text were not viewed. Touch and Firefox unverified.

## 2026-12-17 — Eight new customers

Appended eight customers in src/customers.ts with 144 lines in src/phrases.ts and matching public/neighbors.png portraits in src/tickets.ts and the world. Existing indices preserved. No new dependencies or blockers. Diff inspected only. Next, playtest portraits and dialogue at the counter, drive-through and doorsteps.

## 2026-12-17 — Career mode v1

Added Career next to Endless. New src/story.ts (five original absurd chapters, Story engine); src/save.ts now has per-kind slots (Endless key unchanged, Career slopperia.career.v1 with a story block); src/controls.ts title has CAREER, NEW CAREER, ENDLESS and NEW ENDLESS; src/service.ts reports events and plays beats; src/visitors.ts reports John and trophy visits; index.html and src/ui.css add the objectives panel and chapter card (reduced motion shows the card still). Rewards are cash through shift.boss. No new dependencies or media. Chromium checks: title shows both modes, Career starts with chapter card, objectives panel and John's first line, the Career save persists and the title offers Continue Career. Not played through: objective completion, later chapters, the finale, John or IRS events, touch layout and the pause menu in Career. No tests run.

### Proposed next plan awaiting approval

Playtest Career through chapter two, then add story-flavoured random events and a few new townsperson lines per chapter, or replace the placeholder chapters once your outline arrives.

## 2026-12-17 — Cast page

Added a CAST button to the main menu (title and pause) opening a scrollable page of 30 characters: name, age, description, likes and dislikes, with portraits cropped from the existing sprite sheets by CSS. New src/cast.ts (data and list builder) and src/cast.css; src/controls.ts adds the button and page. All 26 customers plus John Pork, the IRS Agent, Gail Mail and Jack Track are included; the Payphone has no portrait and is left out. Descriptions, ages and tastes are original placeholder content. No new dependencies or media. Not run or viewed in a browser; touch layout and portrait crops unverified. No tests run.

### Proposed next plan awaiting approval

Check the Cast page on desktop and touch, then add new characters to `cast` in src/cast.ts as they are created.

## 2026-12-17 — Career conversations

Added src/talks.ts (speakers, four characters of chapter-aware topic trees, conversation panel), a talk event and seen topics in src/story.ts, talkTo in src/service.ts, and panel styles in src/ui.css. Each chapter has a new "talk to" goal. The Career save gained a seen list, so a Career save from before this change shows the older-version notice and restarts. Also restored .claude/launch.json to its committed content after changing its port earlier. No new dependencies or media. Checked in Chromium by opening the panel from the console: greeting, reply, ticked topic and layout work, and the title notice for the old Career save appears. Not checked: reaching and using the characters in play, the number keys, John and Jack and the payphone catalogue button, touch, and later chapters. No tests run.

### Proposed next plan awaiting approval

Playtest Career talking through chapter one, then add a few more topics and branching follow-ups, or add story-flavoured random events and neighbour dialogue.

## 2026-12-17 — Career daily briefing

Career no longer drops the player into service. A new career and each morning start on hold until the player talks to that day's contact; the shift clock, customers and visitors wait. Files: src/story.ts (contacts, waiting, dayStart, pickContact, briefed in StoryState), src/service.ts (frozen state, dayStart on sleep, morning message), src/ui.css (briefing line in the panel). Career saves from before this change restart. Checked in Chromium: clock stays at 08:00 after ten seconds and the panel names Gail Mail on the back street. Logic checked in isolation: only the first reply from the right contact lifts the hold, and the new state validates. Not checked: walking to the contact, the next morning, a mid-day reload before talking, touch. No tests run.

### Proposed next plan awaiting approval

Playtest the first Career day end to end, then add more contacts per chapter and short morning scenes, or tune the contact rotation.

## 2026-12-17 — IRS Agent named

The IRS Agent is now Beverly Talon in the Cast page, in-game prompts and captions, and Career dialogue (src/cast.ts, visitors.ts, story.ts, main.ts). The prop id `irs-agent` is unchanged so annotation targets stay stable. Not run or viewed. No tests run.

## 2026-12-17 — Resident art

Added public/gail-mail.png and public/jack-track.png and updated src/visitors.ts, src/talks.ts and src/cast.ts. No new dependencies or blockers. References checked only. Next, check sprite proportions and portrait framing in play.

## 2026-12-17 — Career story time and service time

Separated the two. Each Career day starts in story time: restaurant HUD hidden, clock, customers and management actions stopped, the panel shows only "Find <contact>", the compass points at the contact (payphone, Gail Mail or Jack Track, rotating by day and chapter), and the story beats play. Closing the contact's conversation starts service time, which shows only the chapter goals and plays no story. A finished chapter now ends the next morning in story time, so reward and ending lines never interrupt a shift. Removed the per-chapter talk goals, the payphone catalogue button in the panel, and John Pork's conversation tree, since the daily talk replaces them and John only appears during service. Files: src/story.ts, src/talks.ts, src/service.ts, src/visitors.ts (where), src/world.ts (payphoneSpot), src/ui.css. Career saves from before this restart. Checked in Chromium: new career shows the compass and the one-line state; story logic checked in isolation (contact, phase end, goals, deferred chapter advance with reward, save validity). Not checked: walking up and talking in play, the next morning in a real shift, touch. No tests run.

### Proposed next plan awaiting approval

Playtest one full Career day, then tune pacing (beat lengths, contact rotation) and add a short story scene per chapter ending.

## 2026-12-17 — Customers linger at the order station

After ordering, walk-in customers stand still at the order station and drive-through cars hold there for three seconds (`Ticket.linger` in src/customers.ts), the order is placed halfway through (1.5 s after they arrive), then they head to pickup. Patience starts when the order is placed. Type-checked only; not watched in play. No dependencies or media.

## 2026-12-17 — Bigger Cast art

Cast portraits are now 150px (104px on narrow screens), uncropped, and alternate left and right down the list with the text beside them (src/cast.css only). Not run or viewed in a browser. No tests run.

## 2026-12-17 — Cast list overflow fix

The Cast list overflowed its card in the narrow pause sidebar because its grid column sized to content. Columns now use minmax(0, 1fr) and the smaller art size follows the menu card's width (container query) instead of the viewport (src/cast.css). Not viewed in a browser. No tests run.

## 2026-12-17 — Payphone calls with John Pork

Story no longer uses the top caption pop-ups or the chapter card (removed from index.html and ui.css). Each working day starts in story time: the compass leads to the payphone and answering it plays a multi-message call with John Pork (chapter introduction on a chapter's first morning, otherwise an opener and a daily briefing, always ending with the day's goals; a finished chapter's ending plays first). Each message is spoken and advances with Next. Gail Mail and Jack Track keep optional chats, now several messages each, since greetings and replies are split into sentence-sized messages. The payphone's own chat tree and the story beat queue were removed. Files: src/story.ts, src/talks.ts, src/service.ts, src/visitors.ts, src/ui.css, index.html. Career saves keep the same shape as the previous change. Checked in Chromium: story-time state with compass and one-line panel, the call panel playing through four messages and closing, and every chat greeting splitting into two or more messages. Not checked: pressing Use at the payphone in play, touch, Gail and Jack chats in play, Endless regressions. No tests run.

### Proposed next plan awaiting approval

Playtest a full Career day, then add second callers (Petrik, the IRS) to later calls and write day-specific briefings.

## 2026-12-17 — Brainrot dialogue pass

Petrik Hop no longer speaks in the first payphone call; chapter one's introduction is John Pork alone (four messages). Rewrote dialogue to be more absurd and brainrot: all Career chapter lines, daily openers (now six) and the goals line (src/story.ts); Gail Mail and Jack Track chats (src/talks.ts, same topic labels and order so heard-topic save keys still match); every customer bark pool for all 26 characters plus the generic fallback (src/phrases.ts); John Pork inspection, Beverly Talon and resident lines (src/visitors.ts); delivery tip and wrong-bag lines (src/service.ts). Petrik's rabbit-lawyer barks now mention he managed the branch as a pigeon, matching the Cast page. The unused `line`/`thanks` fields in the src/customers.ts roster were left unchanged. SPEC.md notes the John-only first call. Not run, not type-checked, not listened to with TTS. No tests run.

### Proposed next plan awaiting approval

Playtest the first Career day and listen to the new lines through Piper, then trim any lines that run too long for TTS or the call panel.

## 2026-12-17 — Beverly Talon's call voice

Beverly Talon's Career call line now uses the female voice (src/story.ts), matching her in-world visitor voice in src/visitors.ts. Not run or listened to. No tests run.

## 2026-12-17 — More town residents and customers

Added four new talkable sidewalk residents (Brenda Loaf and Sidney Suds along the back-road shops; Marge Hedge and Carl Curb along Main Street south) with individual transparent ImageGen cutouts (`public/brenda-loaf.png`, `public/sidney-suds.png`, `public/marge-hedge.png`, `public/carl-curb.png`), per-resident patrol bounds, rotating Endless/service spoken lines, impact reactions, Career multi-topic chat trees and Cast profiles. Expanded the customer pool from 26 to 34 (appended indices 26–33, preserving existing saves) with a transparent 4×2 sheet (`public/locals.png`: Gary Grease, Donna Mop, Burt Bulb, Wanda Wick, Trevor Trolley, Tanya Tuba, Milo Microwave, Cora Coral), 9-mood dialogue pools, ticket portraits and Cast entries.

- **Files added:** `public/brenda-loaf.png`, `public/sidney-suds.png`, `public/marge-hedge.png`, `public/carl-curb.png`, `public/locals.png`.
- **Files updated:** `src/visitors.ts`, `src/talks.ts`, `src/main.ts`, `src/customers.ts`, `src/phrases.ts`, `src/tickets.ts`, `src/cast.ts`, `ASSETS.md`, `ROADMAP.md`, `ARCHITECTURE.md`, `SPEC.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Not run (no builds, type checks, lint or browser playthrough performed; visual cutout checks verified against a teal backdrop).
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest the new sidewalk residents (in Endless and Career story time) and the 8 new customers across counter, drive-through, night deliveries and the Cast page using `npm.cmd run dev` at `http://localhost:5173/?testing=1`, then tune any sprite scales, patrol paths or TTS line pacing.

## 2026-12-17 — The Ballad of Gregory Bacon rename and boss art

Replaced John Pork (not public domain) with original filthy-rich boss character **Gregory Bacon** across all player-facing UI, signage, dialogue, Career calls, tutorial, ledger, Cast, manifest and docs. Renamed the game to **The Ballad of Gregory Bacon** and the restaurant to **Gregory Bacon's Slopperia** (roof sign, billboard, Bacon Wholesale, 1 Bacon Plaza). Added original transparent ImageGen cutouts `public/gregory-full.png` (visits, Career calls, Cast) and `public/gregory.png` (facade, billboard, title backdrop, favicon, manifest). Preserved internal collider/event IDs (`john-visit`, `john`) and `slopperia.*` localStorage/IndexedDB keys so existing saves and notes remain compatible. Earlier `assets/source/john-pork.png`, `public/john.png` and `public/john-full.png` are unreferenced and kept until deletion is agreed.

- **Files added:** `public/gregory-full.png`, `public/gregory.png`.
- **Files updated:** `index.html`, `public/manifest.webmanifest`, `src/controls.ts`, `src/controls.css`, `src/world.ts`, `src/visitors.ts`, `src/story.ts`, `src/talks.ts`, `src/cast.ts`, `src/phrases.ts`, `src/tutorial.ts`, `src/shift.ts`, `src/service.ts`, `src/supplies.ts`, `src/junk.ts`, `src/layout.ts`, `src/notes.ts`, `src/main.ts`, `README.md`, `SPEC.md`, `ASSETS.md`, `ROADMAP.md`, `ARCHITECTURE.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Not run (no build, type check, lint or playthrough run; cutouts checked visually on teal).
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest the new title screen, loading card, roof sign, billboard, Gregory Bacon visits/calls, 4 new sidewalk residents, and 8 new customers via `npm.cmd run dev` at `http://localhost:5173/?testing=1`, and confirm whether to delete the unreferenced John Pork image files.

## 2026-12-17 — Title menu declutter, Gregory art fix, roof and save wipe

The title menu dropped from up to 9 stacked buttons to 3 main rows plus one compact row. Continue Career and Continue Endless each get a small NEW button beside them (the save-replace confirmation is unchanged). Settings, How to play, Cast and Credits share one smaller row, which becomes a 2×2 grid on narrow cards. Long Continue labels shrink to fit on one line instead of wrapping. Gregory Bacon's bust now fades out under the title instead of being hard-cropped behind the buttons. On wide screens (≥1000px wide, ≥520px tall) he stands whole beside the card using `public/gregory-full.png`. The pause menu keeps the same items.

Removed the Gregory cutout from the restaurant roof (he stays on the billboard and title) and centred the roof sign and its supports.

Settings now has **Delete all save data**. The first press changes it to a can't-undo confirmation, leaving Settings disarms it, and the second press removes the Career and Endless saves (`clear()` in `src/save.ts` disables autosave first so the reload can't write them back), then reloads to the title.

- **Files updated:** `src/controls.ts`, `src/controls.css`, `src/ui.css`, `src/world.ts`, `src/save.ts`, `src/main.ts`, `SPEC.md`, `ROADMAP.md`, `ASSETS.md`, `DEVLOG.md`, `.claude/launch.json` (added an alternate port 5174 config because a stale Vite process held the 5173 lock).
- **New dependencies:** None.
- **Validation status:** Browser-checked on `http://localhost:5174/?testing=1` at 1024×768 and 430×650: title layout, NEW buttons (simulated save labels), extras grid, wide-screen Gregory, centred roof sign, and Delete all save data clearing both keys. No build, type check or lint run. Pause menu and short landscape not checked.
- **Blockers:** A Vite process (PID 11340) holds the 5173 lock without answering.

### Proposed next plan awaiting approval

Check the pause menu and short landscape title, then continue the previously proposed Gregory Bacon / residents playtest.

## 2026-12-17 — Social embed metadata

Added a description, canonical URL, Open Graph tags and Twitter card tags to `index.html` so links to https://slop.naamloos.dev/ unfurl with the game title, description and Gregory Bacon image. The image is the existing `public/gregory.png` (1145×1373 portrait), declared with its dimensions and alt text, and the card uses the small `summary` format because a portrait cutout will not fill a landscape card.

- **Files updated:** `index.html`, `ASSETS.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Not run. No build, preview or social-debugger check. Confirm with the Facebook Sharing Debugger, the X Card Validator or a Discord/Slack paste once deployed, since crawlers only see the live site.
- **Blockers:** None. A dedicated 1200×630 card image would improve large previews but none exists yet.

### Proposed next plan awaiting approval

Once deployed, check the link unfurl in one chat app, then add a 1200×630 card image to ASSETS.md if you want a large preview.

## 2026-12-17 — Career order cap

When the current Career chapter has a "serve tickets" goal, no new orders are scheduled once the tickets already on the floor would meet it (`Story.servesLeft`, checked in `service.ts` before `orders.schedule`). Probation Arc therefore sees exactly 3 orders; an expired ticket frees a slot so another can arrive. Story then progresses on the next morning's call as before. Endless and the tutorial are unaffected.

- **Files updated:** `src/story.ts`, `src/service.ts`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Written, not run or browser-checked. Probation Arc's $40 cash goal may not be reachable from 3 orders alone; confirm in play.
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest Probation Arc; if $40 is out of reach with 3 orders, lower that goal or raise prices.

## 2026-12-17 — Story advances when goals are met

Playtest: with both goals done the chapter sat at 3/3 and waited for the next morning. Now `service.ts` calls `story.dayStart()` as soon as `story.ready` and every lane is idle (daytime only), so the payphone call and next chapter start immediately. Tickets already on the floor still finish first.

- **Files updated:** `src/story.ts`, `src/service.ts`, `DEVLOG.md`.
- **Validation status:** Written, not run.
- **Next plan:** Playtest Probation Arc end to end, then Chapter 2.

## 2026-12-17 — Faster service loop

Playtest feedback: the shift felt slow. New customers now arrive every 11 s (was 23 s) and every 6 s during rushes (was 10 s); the markup scaling is unchanged. Customers walk to the order station in 7 s (was 12 s), stand there 2 s (was 3 s) and leave in 6 s (was 9 s). Patience budgets and cooking time (2.4 s) are unchanged, so the six-ticket cap and higher prices are now the main pressure. Values live in `src/customers.ts` (`Ticket.walk`, `Ticket.linger`, `progress`, `Orders.schedule`).

- **Files updated:** `src/customers.ts`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Written, not run. Customer walk animation speed and dinner-rush/combo balance unchecked; tickets may now pile up at the six-ticket cap.
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest the new pace. If it is too hectic, raise the 11 s gap; if still slow, lower patience budgets or add more simultaneous lanes. Then continue the Probation Arc playtest.

## 2026-12-17 — Deadpan dialogue rewrite

Per the approved plan, all spoken and story dialogue was rewritten so characters take absurd situations far too seriously in plain, formal English. Internet slang (aura, rizz, skibidi, sigma, Ohio, gyatt, mewing and similar) was removed. Character gimmicks, names, mood keys, chapter goals and save shape are unchanged.

- **Customers:** `src/phrases.ts` rewritten (generic pool plus all 34 customers, 9 moods each, 2 lines per mood so lines still rotate). The earlier longer pools were reduced.
- **Career:** `src/story.ts` chapter intros, dailies and outros plus payphone openers. Chapter titles renamed (Probationary Period, Regulatory Compliance, The Noon Directive, Night Operations, The Inspection). `src/talks.ts` rewritten for Gail, Jack, Brenda, Sidney, Marge and Carl.
- **Visitors and delivery:** `src/visitors.ts` (Gregory, IRS, resident talk and hit lines) and the delivery star lines in `src/service.ts`.
- **Cast and docs:** Gregory's cast entry, SPEC.md tone lines, ROADMAP.md.
- **Left alone:** tutorial and prompt text (already plain), other cast bios, and meme sound effects. The `rizz` sound effect id is internal.
- **Files updated:** `src/phrases.ts`, `src/story.ts`, `src/talks.ts`, `src/visitors.ts`, `src/service.ts`, `src/cast.ts`, `SPEC.md`, `ROADMAP.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Written, not run. No build, type check or playtest. Lines use `’` escapes in a few strings; check that apostrophes render. Some lines were written quickly and likely need a read-through for humour and length against captions and TTS.
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest the new voice, flag lines that fall flat or run long, and then I will punch them up. After that, the pacing playtest and Probation Arc check.

## 2026-12-17 — More dialogue options

Expanded every dialogue pool in the same deadpan voice. Each customer mood now rotates through 4 lines instead of 2 (new `src/phrases-more.ts`, merged inside `phrase()` in `src/phrases.ts`; the no-repeat rule still applies). Gregory gained lines for arrival, idle, talk and hit, the IRS agent gained idle and hit lines, and each resident gained two lines in `src/visitors.ts`. Each townsperson chat now has one extra topic, appended after the existing ones so saved topic keys stay valid (`extras` in `src/talks.ts`, applied in `talkFor`).

- **Files added:** `src/phrases-more.ts`.
- **Files updated:** `src/phrases.ts`, `src/visitors.ts`, `src/talks.ts`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Written, not run. No build, type check or playtest. The talk panel now has four topic buttons plus Goodbye, so check it fits on touch layouts.
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest the new variety and the four-topic chat panel on touch. Flag weak lines and I will rewrite them, or I can add more payphone openers and chapter dailies next.

## 2026-12-17 — Mousebert, five new customers, and two random event visitors

Appended six new customers (indices 34–39, preserving existing saves) with 9-mood × 4-line deadpan dialogue pools, ticket portraits and Cast bios: **Mousebert** (vaguely Muisbertus-inspired older round-eared mouse-man who mostly deals to himself and always arrives with the munchies, favoring 3-ingredient orders in `Orders.draw`), **Barnaby Bucket**, **Patty Puddle**, **Vernon Vacuum**, **Mabel Mailbox**, and **Otis Ottoman**.

Added two new daytime random event visitors alongside Gregory Bacon and Beverly Talon in `src/visitors.ts`, with strict mutual exclusion (`activeVisitor` gate + 25-minute cooldown after departure + preemption in `summon`) so no two special visitors ever appear at the same time:
- **Sal Monella** (`health-inspector`, Atlantic salmon health inspector): bring or throw Dish Soap or Sponge for a +$35 grant, `Use` for a $15 administrative fee, penalizes standing on tables or thrown non-cleaning items, and grades on departure (+$20 clean / -$30 citation).
- **Francine Fork** (`food-critic`, swan food critic): announces a featured pantry ingredient; serve (`Use`, `Drop`, or `Throw`) a cooked meal containing it for +$45 and an active-ticket patience refill (or +$15 for another cooked meal), or take -$20 and a patience hit if ignored.

Generated and cut out transparent PNGs for **Sal Monella** (`public/inspector.png`), **Vernon Vacuum**, and **Mabel Mailbox**, then cut out the five developer-supplied artworks for **Mousebert**, **Barnaby Bucket**, **Patty Puddle**, **Otis Ottoman** (packed into `public/crowd.png`, 3×2 444×444 cells), and **Francine Fork** (`public/critic.png`, 1024×1536). All cutouts were visually verified against a teal backdrop with clean alpha edges.

- **Files added:** `public/inspector.png`, `public/crowd.png`, `public/critic.png`.
- **Files updated:** `src/customers.ts`, `src/tickets.ts`, `src/phrases.ts`, `src/phrases-more.ts`, `src/visitors.ts`, `src/service.ts`, `src/main.ts`, `src/shift.ts`, `src/cast.ts`, `SPEC.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `ASSETS.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Not run (no build, type check, lint or playthrough executed per developer validation rule; all eight new character cutouts visually verified against a teal backdrop).
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest the 6 new customers (including Mousebert's 3-ingredient munchies preference), Sal Monella's inspection (soap/sponge grant, $15 fee, table-jump violation), Francine Fork's cooked-meal review, special visitor non-overlap, and the Cast page via `npm.cmd run dev` at `http://localhost:5173/?testing=1`.

## 2026-12-17 — Player added to Cast

Cut out the developer-supplied portrait of **You (The Manager)** to transparent ARGB (`public/player.png`, 1024×1536, preserving the cyan psychic-hand glow and punching out the spatula slots) and added the entry right after Gregory Bacon in `src/cast.ts` (51 Cast entries total).

- **Files added:** `public/player.png`.
- **Files updated:** `src/cast.ts`, `ASSETS.md`, `ROADMAP.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Not run (cutout edge-checked visually against teal; no build, type check, lint or playthrough executed).
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest the Cast page (including You, Mousebert, the 5 new customers, Sal Monella and Francine Fork) and the new visitor interactions via `npm.cmd run dev` at `http://localhost:5173/?testing=1`.

## 2026-12-17 — Wider Cast menu and larger portraits

Both the title menu (`460px`) and pause sidebar (`400px`) had been narrower than the Cast container query (`480px`), keeping portraits stuck at `104px`. Widened `.slop-card` while the Cast page is open (`820px` on title, `780px` on pause, hiding the title Gregory overlay while Cast is open) in `src/controls.css`, and enlarged `.cast-portrait` to `240×240px` (`176px` below `600px` container width, `124px` below `420px`) with a taller scroll area in `src/cast.css`.

- **Files updated:** `src/controls.css`, `src/cast.css`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Not run (CSS diff inspected only; no build, type check or browser playthrough executed).
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest the wider Cast page (desktop and touch), the 6 new customers, Sal Monella, Francine Fork and visitor non-overlap via `npm.cmd run dev` at `http://localhost:5173/?testing=1`.

## 2026-12-17 — Cleaned regulars.png background haze

All 12 cells in `public/regulars.png` (Douglas Tusk through Patrick Fine) still carried semi-transparent white background pixels (`alpha` 16–223), which Three.js hid via `alphaTest: 0.91` but CSS rendered as pale boxes on the Cast page. Flood-filled and cleared the residual alpha haze across `public/regulars.png` and verified all 12 cutouts on both Cast-card cream (`#fff2cf`) and teal backdrops; checked all other Cast PNGs and sheets for background haze (none found).

- **Files updated:** `public/regulars.png`, `ASSETS.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Visually verified cleaned `public/regulars.png` on cream and teal; no build, type check or live browser check run.
- **Blockers:** None.

### Proposed next plan awaiting approval

Reload the Cast page via `npm.cmd run dev` at `http://localhost:5173/?testing=1` to confirm Douglas Tusk through Patrick Fine blend cleanly into the cards, then playtest the 6 new customers and 2 new visitors.

## 2026-12-17 — Positional ambience, enterable back-road shops, placeholder shopkeepers and fixture gags

Implemented Priority 5 audio atmosphere, enterable back-road shops with four new placeholder-art shopkeepers, and expanded branch/town fixture interactions while keeping existing Career and Endless saves compatible:

- **Positional ambience, dynamic music & audio controls (`src/ambience.ts`, `src/jukebox.ts`, `src/tts.ts`, `src/effects.ts`, `src/controls.ts`):** Added Web Audio interior fluorescent hum, distance-attenuated cooking grill sizzle, outdoor breeze/night crickets, distinct interior hums per back-road shop, and procedural mechanical fixture sounds (bell, switch, flush, dryer, clunk, arcade, vault, cash chime, coffee). `src/jukebox.ts` now attenuates and low-pass filters music outside the branch and shifts playback energy during rushes and night. Added independent **Speech** and **Ambience** sliders in Settings and persisted all five Settings sliders in `slopperia.settings.v1`.
- **Enterable back-road shops & placeholder shopkeepers (`src/shops.ts`, `src/placeholders.ts`, `src/world.ts`, `src/cast.ts`, `src/talks.ts`):** Rebuilt **The Loaf**, **Gravy Bank**, **Bait & Bytes** and **Suds** behind the restaurant as open-doorway enterable rooms with translucent windows, bespoke interiors and interactive activities, staffed by four new deadpan shopkeepers using procedural canvas placeholder cutouts (`PLACEHOLDER ART` badged, no generated images yet):
  - **Arthur Crumb** (The Loaf): deck oven, Mother #4 sourdough vat, bread slicer, and daily $8 bun inspection trade.
  - **Millicent Ledger** (Gravy Bank): spinning Gravy Vault wheel, tethered bank pen, and Gravy Bank ATM paying a daily $10 municipal gravy dividend.
  - **Chipper Hook** (Bait & Bytes): playable Slop-Man arcade cabinet ($1 play / $5 high-score jackpot), live worm cooler, vintage PC repair bench, and daily $10 battery/eyeball consultation.
  - **Dorothy Lint** (Suds): spinning Washer #3 ($4 daily forgotten pocket change), quarter changer, Lost Sock Board, and daily $8 soap/sponge formula trade.
  All four shopkeepers support prop-throw reactions, Career morning story-time chats, and appear on the Cast page (55 entries total).
- **Interactive fixtures & town gags (`src/fixtures.ts`, `src/world.ts`, `src/shading.ts`, `src/service.ts`, `src/main.ts`):** Added working interior **light switch** (toggles ceiling tubes and shading lights with deadpan NPC reactions), ringing **service bell** (with spam scolds), **Tuesday’s coffee urn** (12-second movement speed boost), **tip jar**, **Employee of the Month** plaque, **suggestion box**, **fire extinguisher**, interactive **cash register** drawer, **drive-through intercom**, outdoor **staff restroom** (flushing toilet + wall hand dryer), **Corporate Archives dumpster**, **Municipal Gazette** newspaper box, **fire hydrant**, and the **Ice Cube Vending Machine** / cross-street **Luxury Water Buyback Kiosk** loop using three transient physics ice cubes kept outside `loose` so existing saves stay valid.

- **Files added:** `src/ambience.ts`, `src/placeholders.ts`, `src/shops.ts`, `src/fixtures.ts`.
- **Files updated:** `src/world.ts`, `src/shading.ts`, `src/jukebox.ts`, `src/tts.ts`, `src/effects.ts`, `src/controls.ts`, `src/cast.ts`, `src/talks.ts`, `src/service.ts`, `src/main.ts`, `SPEC.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `ASSETS.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Setup:** Run `npm.cmd run dev` and open `http://localhost:5173/?testing=1`.
- **Validation status:** Not run (no build, type check, lint or browser playthrough executed per developer validation rule; changed files formatted and diff inspected).
- **Blockers:** Final cutout artwork for Arthur Crumb, Millicent Ledger, Chipper Hook and Dorothy Lint is intentionally deferred as placeholders.

### Proposed next plan awaiting approval

Playtest the new audio sliders/ambience, the four enterable back-road shops (Endless and Career story time), the light switch, the Ice Cube Vending Machine / Luxury Water Buyback loop, and all new fixtures at `http://localhost:5173/?testing=1`. Once verified, next proposed implementation is either generating/cutting out final art for the four shopkeepers or adding a shift-report rush recap and day-specific Career payphone briefings.

## 2026-12-17 — NPC-free 3D orbiting title screen

Moved all NPC visuals (customers, drive-through cars/drivers, booth diners, special visitors, sidewalk residents including Jack Track, shopkeepers and doorstep sprites) into a single `THREE.Group` inside `src/service.ts` that stays hidden while the title screen is active and becomes visible on start (`service.setNpcsVisible(true)`). Updated `titleCamera` in `src/main.ts` to orbit smoothly in 3D around the restaurant and town `(0, 3.8, 8)` with a gentle elevation sweep (`y = 8.2` front hero angle up to `13.4` over the rear lot and shops), staying stationary when `prefers-reduced-motion` is set.

- **Files updated:** `src/main.ts`, `src/service.ts`, `src/customers.ts`, `src/visitors.ts`, `src/shops.ts`, `ROADMAP.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Not run (diff inspected only; no build, type check or browser playthrough executed).
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest the orbiting NPC-free title screen along with the new ambience, enterable back-road shops and fixtures at `http://localhost:5173/?testing=1`. On `continue`, add shift-report rush recaps and day-specific Career payphone briefings (or generate final cutouts for the four shopkeepers).

## 2026-12-17 — Shop tree clearances, Employee of the Month placement, and wall poster placeholders

- **Trees clear of shops (`src/world.ts`):** Removed the three trees that sat inside or against The Loaf and Bait & Bytes (`[-15, -27]`, `[15, -27]`, `[8, -27]`), moved the outer back-road trees out to `x = ±34, ±39` with one tree in the open center gap `[0, -29.5]`, nudged the front tree at `x = -8` back to `z = 45.8` to clear the Luxury Water Buyback Kiosk, and pushed the rear perimeter pine grove farther behind the back fence (`offset = 7.5 + ...`) so branches no longer poke through shop rear walls.
- **Employee of the Month plaque (`src/world.ts`):** Moved `employee-plaque` from `z = 11.4` to `z = 10.1, y = 2.05` on the west dining wall so it sits cleanly clear of the `CHEW AT OWN RISK` wall sign (`z = 11.5..15.7`).
- **Placeholder wall posters (`src/placeholders.ts`, `src/world.ts`, `src/shops.ts`):** Added 9 framed, interactive, annotatable `512×640` canvas placeholder posters badged `PLACEHOLDER POSTER` with stable IDs for easy image replacement: `poster-kitchen-safety`, `poster-slop-pyramid`, `poster-combo-promo`, `poster-gregory-motivate`, `poster-health-grade` (inside the branch) and `poster-shop-loaf`, `poster-shop-bank`, `poster-shop-bytes`, `poster-shop-suds` (one per enterable back-road shop). Preserved the developer's updated shopkeeper PNG loading in `src/shops.ts`.

- **Files updated:** `src/placeholders.ts`, `src/world.ts`, `src/shops.ts`, `ASSETS.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Not run (diff inspected only; no build, type check or browser playthrough executed).
- **Blockers:** None.

### Proposed next plan awaiting approval

Reload at `http://localhost:5173/?testing=1` to confirm the back-road shops are tree-free, the Employee of the Month plaque is clear of wall text, and all 9 placeholder wall posters sit cleanly. On `continue`, wire generated poster PNGs once ready or add shift-report rush recaps and day-specific Career payphone briefings.

## 2026-12-17 — Wall poster sprite sheet wired

Converted the developer-supplied 3×3 poster sheet (`546×1024`) to `public/posters.png` and wired `placeholderPosterTexture()` in `src/placeholders.ts` to slice all 9 cells in reading order via `quadrants('posters', 3, 3)`. Matched the branch and back-road shop poster frames in `src/world.ts` (`1.07×2.0`, `0.99×1.85`) and `src/shops.ts` (`1.04×1.95`) to the sheet's `546:1024` (~`0.533`) cell aspect ratio so every poster renders cleanly without stretching.

- **Files added:** `public/posters.png`.
- **Files updated:** `src/placeholders.ts`, `src/world.ts`, `src/shops.ts`, `ASSETS.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Not run (converted image dimensions and diff inspected only; no build, type check or browser playthrough executed).
- **Blockers:** None.

### Proposed next plan awaiting approval

Reload at `http://localhost:5173/?testing=1` to inspect all 9 sliced posters across the branch and back-road shops. On `continue`, add shift-report rush recaps and day-specific Career payphone briefings.

## 2026-12-17 — Shift-report rush recap and day-specific Career payphone briefings

- **Shift-report rush recap (`src/shift.ts`, `src/shift.css`, `src/service.ts`, `src/save.ts`):** Added daily tracking for `bestCombo`, `lunchServed`, `lunchPay`, `dinnerStreaks` and `dinnerPay` on `Shift`, recorded on each payout in `service.ts` and reset each morning. `Shift.manage()` now shows a dedicated **Rush recap** block listing today's featured lunch ingredient, lunch bonus totals, 3-order dinner streak totals (with live progress during dinner rush), peak combo and total tips/bonuses. Added backward-compatible save backfilling in `src/save.ts` so existing Endless and Career saves load cleanly without resetting.
- **Day-specific Career payphone briefings (`src/story.ts`, `src/talks.ts`, `src/service.ts`):** Expanded Gregory Bacon's morning openers from 6 to 10, replaced each chapter's single repeating `daily` briefing with three day-rotating briefing variants featuring deadpan guest callers (**Arthur Crumb**, **Beverly Talon**, **Millicent Ledger**, **Francine Fork**, **Petrik Hop**, **Dorothy Lint**, **Sal Monella**), registered Sal Monella and Francine Fork portraits in `src/talks.ts`, and added live-state situational morning lines (overdue tax warning from Beverly Talon, negative-cash courtesy call from Millicent Ledger, or today's featured lunch ingredient from Gregory Bacon). Chapter 1's opening call remains Gregory Bacon alone.

- **Files updated:** `src/shift.ts`, `src/shift.css`, `src/save.ts`, `src/service.ts`, `src/story.ts`, `src/talks.ts`, `ARCHITECTURE.md`, `ROADMAP.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Not run (diff inspected only; no build, type check or browser playthrough executed).
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest the Shift Report rush recap (`M` during lunch/dinner rush and reload recovery on an existing save) and multi-day Career payphone briefings at `http://localhost:5173/?testing=1`. On `continue`, run a Priority 6 v1 readiness pass: touch layout & overflow audit across menus/dialogs/HUD, annotation target coverage review, and save-failure/recovery hardening.

## 2026-12-17 — Priority 6 v1 readiness pass (touch overflow, notes metadata, save & stuck recovery)

- **Touch & landscape overflow polish (`src/ui.css`, `src/shift.css`, `src/notes.css`, `src/controls.css`):** Added `max-height: calc(100dvh - 20px)` + `overflow-y: auto` and compact `@media (max-height: 520–540px)` rules to Career `.talk` (so 4 topics + Goodbye fit on landscape phones), Shift Report `.ledger` (with the Rush recap), `.slopperia-notes` (plus 44px touch targets and wrapping footer buttons), and Settings (5 sliders + wipe + back).
- **Annotation metadata & reliability (`src/notes.ts`, `src/service.ts`, `src/main.ts`):** Added `day`, `phase`, and `mode` to exported note snapshots, refined `area` names (`Kitchen`, `Dining Room`, `Drive-Through`, `The Loaf`, `Gravy Bank`, `Bait & Bytes`, `Suds`, `Staff Restroom`, `Main Street`, `Parking Lot`), guarded unavailable `indexedDB`, cleared the textarea after saving to prevent accidental duplicate taps, and deferred `URL.revokeObjectURL` for mobile JSON exports.
- **Save & stuck-player recovery (`src/save.ts`, `src/controls.ts`, `src/main.ts`, `src/service.ts`):** Deduplicated storage warning banners, validated shift day/minutes and finite player bounds, expanded restore collision checks to cover the new exterior fixtures (`restroom-*`, `ice-vending`, `water-kiosk`, `back-dumpster`) and out-of-bounds positions, added safe fallbacks in `service.restore()`, and added a pause-menu **UNSTUCK (BACK LOT)** button (desktop and touch) that teleports the player cleanly back to the sleeping bag spawn without losing progress.

- **Files updated:** `src/ui.css`, `src/shift.css`, `src/notes.css`, `src/controls.css`, `src/notes.ts`, `src/save.ts`, `src/controls.ts`, `src/service.ts`, `src/main.ts`, `ARCHITECTURE.md`, `ROADMAP.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Not run (diff inspected only; no build, type check, lint or browser playthrough executed).
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest the full v1 pass on desktop and touch at `http://localhost:5173/?testing=1` (checking Settings/Talk/Ledger/Notes dialogs in landscape phone sizes, Pause -> Unstuck, JSON note export, and save reload). On `continue`, confirm whether to remove unused legacy files (`public/anton.ttf`, `public/john.png`, `public/john-full.png`, `assets/source/john-pork.png`) and prepare a clean README/media-provenance release audit, or wait for your custom story outline and meme pack (Priority 7).

## 2026-12-17 — Touch controls overhaul

Replaced the 11-button touch grid, `•••` overflow drawer, duplicate buttons (`NOTES` already in Pause, `TICKET` redundant with direct receipt taps, always-shown separate `GRAB`/`THROW`/`USE`), hold-only crouch, and four conflicting `.slop-touch` CSS blocks spread across `controls.css` and `shift.css`:

- **4-button contextual thumb cluster (`src/controls.ts`, `src/main.ts`):** Explicit 2×2 bottom-right grid where every button keeps a fixed slot:
  - Large **Primary** button (`.touch-main`, color-coded): automatically adapts to `KARATE` (IRS nearby), `THROW` (holding item), `GRAB` (looking at loose prop or staged grill item), or `USE` (looking at fixture/NPC/station).
  - Conditional **Secondary** button (`.touch-alt`): appears ONLY when a real second verb exists (`PAY`, `COOK`, `USE` on drop-accepting stations, or `DROP` when carrying), hiding otherwise so two buttons never duplicate the same action.
  - **`JUMP`** button and **toggle `CROUCH`** button (stays crouched with active gold highlight while moving with both thumbs; resets on pause/unstuck).
- **Compact bottom-center utility bar (`SHIFT`, `NOTE`, `❚❚`):** Separated from the action thumb cluster and clear of top-left receipts and top-right cash/story HUD.
- **Floating movement stick & consolidated CSS (`src/controls.css`, `src/shift.css`, `src/tutorial.ts`):** Expanded left move zone to 45%, added gold `.stick.sprint` feedback at full deflection, removed all duplicate `.slop-touch` / `.stick` / `.secondary` rules from `src/shift.css` into one source of truth in `src/controls.css`, and updated touch prompts and tutorial wording.

- **Files updated:** `src/controls.ts`, `src/controls.css`, `src/shift.css`, `src/main.ts`, `src/tutorial.ts`, `SPEC.md`, `ROADMAP.md`, `DEVLOG.md`.
- **New dependencies:** None.
- **Validation status:** Not run (diff inspected only; no build, type check or device/browser playthrough executed).
- **Blockers:** None.

### Proposed next plan awaiting approval

Playtest the overhauled touch controls on a phone or touch emulation at `http://localhost:5173/?testing=1` (movement/sprint ring, toggle crouch, contextual Grab/Throw/Drop/Use/Cook/Karate transitions, direct ticket tapping, and bottom-center Shift/Note/Pause pills). On `continue`, audit `README.md` and `ASSETS.md` media provenance and confirm whether to remove unused legacy files (`public/anton.ttf`, `public/john.png`, `public/john-full.png`, `assets/source/john-pork.png`).

## 2026-12-17 — Shopkeeper artwork

Added four transparent public/shopkeeper-*.png cutouts for shops.ts, cast.ts and talks.ts. Updated asset and project docs. No new dependencies or blockers. Checked PNG dimensions and alpha. Developer playtest pending. Next, run npm.cmd run dev and check all four shops, conversations and Cast at http://localhost:5173/?testing=1.

## 2026-12-18 — Campaign

Implemented a 14-day branching campaign, field assignments, skippable cinematics, phone, reputation, property and economy, crime, combat, hospital and separate endings. Added src/chapters.ts, campaign.ts, district.ts, cinema.ts and campaign.css. Integrated main, controls, service and save. Updated SPEC, ROADMAP, ARCHITECTURE, ASSETS and README. Preserved classic Career resumes and Endless. No new dependencies.

Developer reported a missing tenant reference on the opening scene. Returned it from district and reviewed scene bindings. No automated checks or browser validation run by the agent. Runtime confirmation pending. No known external blockers.

Run npm.cmd ci if dependencies are absent, then npm.cmd run dev. Use the printed URL with ?testing=1. Next pass should address playthrough feedback and tune pacing, touch layouts and balance.

## 2026-12-18 — Story, soundtrack and phone

Added src/narrative.ts, fieldwork.ts, phone.ts, phone.css and six Kevin MacLeod tracks. Updated campaign, chapters, district, cinema, controls, main, service, jukebox and project docs. Story owns the morning from wake-up through the assignment. Earlier choices change objectives, character scenes and closing dialogue. Phone apps share the existing campaign save. No new packages or storage keys.

Reviewed the source diff and track metadata and sampled the music. No build, type check, tests or browser playthrough. No known external blockers. Run npm.cmd run dev and append ?testing=1 to the local URL for drag-to-look. Next, prioritize developer playthrough feedback on phase boundaries, alternate routes, audio balance and touch layouts.

## 2026-12-18 — Quest input

Removed the blanket input block and held-item reset in src/main.ts. Narrowed quest targeting and restored interior access in src/campaign.ts. Kept service actions paused separately from shops and fixtures in src/service.ts. No new dependencies or blockers. Source diff reviewed, developer playtest pending. Next, check a prop, a quest contact and a shop during the morning on desktop and touch.

## 2026-12-18 — Campaign right-click

Mapped right-click to right punch in src/controls.ts and src/main.ts. Updated src/campaign.ts prompts, SPEC.md and ROADMAP.md. No dependencies or blockers. Source review only. Next, playcheck E and both punches during quests.

## 2026-12-18 — Voices, resident stories and town buildings

Added speaker delivery and cutscene timing in tts, talks, service, chapters and cinema. Added three optional stories with decisions, follow-ups and epilogues in favors, phone, campaign and narrative. Added procedural landmarks, storefronts, house details and interactive interiors in architecture, district, main, shops and props3d. Updated SPEC, ROADMAP and ARCHITECTURE. No dependencies, imported media, save migration or known blockers. Reviewed sources and diffs only. Start with npm run dev. Next, playcheck desktop and touch with ?testing=1, including a saved favor and voice pacing.

## 2026-12-18 — Enter the restaurant first, plain story

After the daily decision the shift no longer starts at once. campaign.ts keeps a runtime awaitingShift flag that holds the clock, customers and kitchen until the player walks into the restaurant, with an objective and notice telling them to do so. Rewrote the opening, all 14 chapters, briefings, hearings, field clues and endings in chapters.ts and narrative.ts around one stated premise: Bacon owns the town except one inch per resident under Gravy Bank, and the last train brings a sale contract needing most of those inches. Randall explains this on day one. Votes, seen keys and structure are unchanged. Favors.ts side stories were left as they were.

Files: src/campaign.ts, src/chapters.ts, src/narrative.ts, SPEC.md, ARCHITECTURE.md, DEVLOG.md. No dependencies or save changes. Validation: not run; source only, runtime unconfirmed. Next: playtest a decision, walking in to start the shift, and reread day 1 and day 14 for tone, then review favors.ts for the same clarity.

## 2026-12-18 — District lots and grounds

Mercy General and Union Print sat across the back-road sidewalk, and the print shop door faced the flat's blank back wall. Moved the four district buildings in chapters.ts: Mercy x27 and Union Print x-27 with their fronts at z-1, Bacon Tower x40 and Your flat x-40 with their fronts at z17, so no door faces a wall. Added grounds() in architecture.ts (path, steps, hedges with flowers, lamp posts, picket fences, plus bales and a paper box, benches, brass planters and flagpole, window boxes and mailboxes) and a chimney and dormer on the flat. Moved the ballot-box stop in fieldwork.ts to the Tower door, and added district bodies to the save-restore stuck check in main.ts.

No dependencies or save format change. Validation: the page loads with no console errors and Mercy's back wall now clears the back road. The front doors, yards and map pins were not viewed. Next: walk to all four doors on desktop and touch with ?testing=1, enter each, and adjust yard details.

## 2026-12-18 — Cutscene mouse, blur pause, street-facing buildings

controls.ts: after a cutscene the first click or key press now retakes pointer lock when the automatic request was refused, and losing focus during a cutscene no longer opens the pause menu. It pauses when the scene ends only if the window is still unfocused (flushPause, called from main.ts). Mercy General and Union Print are turned to face the back road (district.ts rotates the facade and yard about the front wall, chapters.ts facesBack, cinema.play reverse flag, and campaign leave warp), standing at z-5 with their fronts at z-3.

No dependencies. Validation: not run; source only. Next: play a cutscene and click or press a key after it, alt-tab mid-scene, and walk to both doors with ?testing=1.

## 2026-12-18 — Open buildings

Removed the Trust 2 requirement. Every town building and back-road shop can be entered at any relationship level. Your flat still needs its purchased deed. Deleted the shop gate panels from district.ts and campaign.ts, simplified address() in campaign.ts, and dropped the trust wording from phone.ts and the main.ts prompt filter. Trust still affects dialogue and endings. No dependencies. Validation: not run; source only. Next: walk into a back-road shop and a house at trust 0, and confirm the flat refuses without the deed.

## 2026-12-18 — Dialog-free doors and desks

Doors now enter on E with no dialog (campaign.ts enterDoor); the flat still refuses without its deed and says so in the message line. The inspect panel, desk menu and optional-favor confirmation dialogs are gone. E at an exhibit plays its pending favor or shows its text as a message. E at a desk hears an offered favor, otherwise brings lunch, otherwise chats. Crouch + E takes the cash box, so touch uses its crouch toggle. Prompts come from Campaign.hint in the same E · verb style as other objects. The phone's map page keeps its own Enter button. Choices inside scenes and puzzles (the meter, ballot count, favor decisions) stay as decision panels. No dependencies. Validation: not run; source only. Next: try a door, an exhibit, a desk and the cash box on desktop and touch with ?testing=1.

## 2026-12-18 — Walk-in doors, room conversations, shared choice panel

Doors no longer take E: stepping onto a doorstep enters and walking into the interior door leaves (campaign.walkThrough, with the deed message for the flat). E on the person inside a building opens a conversation using the Endless-mode talk panel (new src/roomTalks.ts registered through talks.addTalk, opened with service.talkTo). Story decisions, the meter, last-ticket, ballot-count and favor choices now use a shared talks.openChoice panel instead of the handset dialog. The radio tuner stays a handset panel because it is a slider. No dependencies. Validation: the page loads with no console errors; the rest is untested source. Next: walk into each building and out again on desktop and touch, talk to each resident, and make a decision.

## 2026-12-18 — Open buildings with no transition

Replaced the teleport into a shared room with real walk-in buildings. district.ts shell() builds each of the five houses and four district buildings as a hollow shell with a doorway, floor, ceiling, furnishings, desk, exhibit and resident, like the back-road shops. Campaign.walkThrough sets p.room from the player's position each tick. Hospital collapse now wakes the player inside Mercy. houseDressing in props3d.ts is now ring-shaped siding with an open door frame and a separate door leaf, shown closed only at night when the delivery door is active. The flat's doorway stays blocked until the deed is bought. The shared suite is kept for the opening, favor scenes and the final fight. The radio tuner stays a handset panel. No dependencies. Validation: the campaign loads with no console errors; interiors, doorways and house exteriors were not viewed or walked. Next: walk through all nine doors, check house exteriors for gaps, and check night delivery doors.

## 2026-12-18 — Menu redesign and polish

Added src/menu.css (loaded after ui.css) to restyle the title, pause, settings, how-to-play, credits and cast screens in the HUD's navy-and-gold language: straight navy slab with a gold rail instead of the tilted cream card, full-height title panel, row buttons with a primary gold action, custom range sliders, keycap-style guide and navy cast cards. Markup is unchanged. Also raised house name plates 0.25 m, made the Gregory Bacon billboard double-sided so it reads from the main street, and made a character's new TTS line cancel their previous one (tts.ts). No dependencies. Validation: title, settings, how-to-play and cast pages viewed in the browser; the pause sidebar, touch layouts, credits and the billboard/name plates were not checked, and nothing was built or type-checked. Next: check pause and small-screen layouts, then walk all nine open buildings.

## 2026-12-18 — Cast roles match the story

Added an optional `role` to each cast entry (src/cast.ts), shown in red under the name, defaulting to Townsfolk and Shopkeeper for shop owners. Rewrote the entries for Gregory, the Manager, Beverly, Randall, Petrik, Rita, William, Glen, Douglas, Paul, Iris and Patrick to reflect their Career chapter parts (chapters.ts, narrative.ts) and tagged Sal and Francine as shift events. Styled `.cast-role` in src/cast.css. No dependencies. Not built or viewed in a browser; validation is yours.

### Proposed next plan awaiting approval

Give the remaining townsfolk and residents story roles or cameos where chapters already mention them, so every cast card says something true.

## 2026-12-18 — Open-building fixes and foliage

The story contact now stands inside the building where the player meets them and hides that room's resident (campaign.ts refresh, district.spot), so nobody appears twice. Interior furnishings take a centre offset so both side exhibits fit inside narrower rooms (architecture.furnishings X, district shell). House door leaves are hidden by default (open by day) and the closed leaf now fills the whole 1.6 x 2.6 m doorway. Night delivery customers are the house's resident (service.ts uses chapters.hosts). Added merged, collider-free shrubs and flower clumps around trees and between houses (world.ts). No dependencies. Validation: campaign loads with no console errors; the interiors, doors at night, foliage placement and the contact swap were not viewed in play, and nothing was built or type-checked. Next: walk every building, check a night delivery, and tune foliage density.

## 2026-12-18 — Story buildings in Endless

main.ts now builds the district once at startup (district.ts) and passes it to Campaign, so the four district buildings, the open houses, their residents and the flat exist in every mode. Endless refreshes the town with a fresh Progress and the flat unlocked, and drives night door leaves and colliders through the new town.tickDoors. Story actors (marker, contact, cast) start hidden. Endless residents are scenery only; desk, exhibit and conversation interactions remain Campaign mechanics. No dependencies. Validation: Endless loads with no console errors and the restaurant view is intact; the buildings were not walked in Endless, nothing built or type-checked. Next: walk Endless interiors, test a night delivery there, decide whether residents should talk in Endless.

## 2026-12-18 — Shop wares and upgrades

Back-road keepers now sell. Shopping is a dialog option: E on a keeper or counter opens their talk panel (talks.ts gained an optional extra topic), and Browse the counter opens the buy panel with five goods per shop rotating by day (24 new physical props: bread, safes, CRTs, laundry gear, armchairs, desks) plus six one-time upgrades (bun contract, Gravy Gold, wholesale credit line, overclocked grills, parts bench, coin-op rewiring). Goods arrive at the payphone drop; owned items redeliver free. Files: src/wares.ts (new), shops.ts, service.ts, junk.ts, grills.ts, main.ts, save.ts, plus SPEC, ARCHITECTURE, ASSETS, ROADMAP. No dependencies. Saves: new `upgrades` list and a body reorder in save.ts keep older saves loading. Validation: not run; source only, runtime unconfirmed. Blockers: none known. Next proposed scope: playtest purchases and upgrades on desktop and touch, then tune prices.

## 2026-12-18 — Game-style title screen, open-air menus, cast rail

Dropped the pasted Gregory PNG. The title is now a low camera in the parking lot (main.ts updateTitleCamera) that drifts side to side, with a yaw-billboarded Gregory cutout and blob shadow standing beside the roof sign (titleStage, hidden on start). Menu rewritten in menu.css as type-only rows on a scrim: gold angled Campaign slab, glass Endless slab, red NEW tags, text links for Settings/How to play/Cast/Credits, staggered entrance and a logo shine (off under reduced motion). The tagline is removed. Arrow keys move through menu rows (controls.ts); key hints show on desktop only. Sub pages and the pause menu lost their navy slab and use the same open-air style, with Resume as the gold row. The cast page is a horizontal rail of tall cards (cast.css) that scrolls with the wheel, mouse drag, swipe or arrow keys. Fixed: losing window focus on the title screen no longer switches it to the pause menu (controls.ts onBlur). No dependencies. Validation: title, settings and cast viewed in the browser at 1440x810 and a phone width, blur and drag checked by script; the pause menu, How to play, Credits and touch swipe on the cast were not viewed, and nothing was built or type-checked. Next: view the pause menu and the remaining sub pages, and check landscape phones.

## 2026-12-18 — House siding no longer crosses the doorway

The front siding boards and baseboard in houseDressing (src/props3d.ts) were full-width, so they showed through the open door. The front run is now split around the 1.6 m doorway for rows below the door header. Files: src/props3d.ts. No dependencies. Validation: not run; source only, runtime unconfirmed. Next: look at an open house door in game and check the porch-side baseboard.

## 2026-12-18 — In-game UI matches the new menus

Removed scroll snapping from the cast rail so dragging no longer jumps. Added src/hud.css (loaded after menu.css) to reskin the in-game interface in the title's language: navy glass with gold rails and angled corners for the money chip, prompt, caption, compass, objectives and tutorial; dark order tickets with a gold number and timer strip instead of torn paper; one shared navy dialog style for the supplier, ledger, conversations, notes and radio handset, with glass buttons and a gold slab for the primary action; round glass touch keys. The loading card in index.html now uses the same palette. The pause menu lost its ghost bust and Resume is a full-size gold slab. The in-game phone (mobile-os) keeps its realistic smartphone look. No layout rules changed. No dependencies. Validation: HUD and tickets viewed in Endless at 1024x768, notes and the pause menu viewed, a mock conversation panel viewed; the supplier and ledger dialogs, campaign story panel, tutorial, touch controls and small phone widths were not viewed, and nothing was built or type-checked. Next: open the supplier and ledger, a campaign conversation and the tutorial, and check touch controls on a phone.

## 2026-12-18 — Bigger house doors

House doorways widened to 1.8 x 2.8 m (district.ts shell and header, world.ts night collider) and the frame, leaf, panels and siding gap in props3d.ts houseDressing resized to match, with the frame overlapping the wall edge so no gap shows. No dependencies. Validation: not run; source only, runtime unconfirmed. Next: view an open and a shut house door in game.

## 2026-12-18 — Story contact shown inside their building

Inside a building, Campaign.destination is empty, so refresh hid the story contact and left the resident showing. Randall's own house showed the resident Randall instead of the story one. refresh and contactHint now treat the building you stand in as the meeting place when it is the chapter's destination, so the contact replaces the resident. Files: src/campaign.ts. No dependencies. Validation: not run; source only, runtime unconfirmed. Next: walk into Randall's house in chapter 1 and meet him.

## 2026-12-18 — Cutscene staging in houses and themed cutscene buttons

Scenes started while standing in a walk-in house now play at the resident's spot in that room (campaign.ts scene, using town.spot), so the backdrop matches where you talked. The old suite staging remains for non-house buildings and the opening. Cinema buttons (cinema.ts button gained a class) are restyled in hud.css: gold angled Next slab, quiet glass Skip, 44 px tall, Luckiest Guy type. Files: src/campaign.ts, src/cinema.ts, src/hud.css. No dependencies. Validation: not run; source only, runtime unconfirmed. Next: view a house scene and a bank scene, check camera clearance in portrait.

## 2026-12-18 — Tab opens the phone

Tab now opens the phone (controls.ts) and closes it again (phone.ts), like P. Notes stay on N and the title-screen Notes button. How to play text updated and the touch bar's P key is labelled PHONE. Files: src/controls.ts, src/phone.ts. No dependencies. Validation: not run; source only, runtime unconfirmed. Next: press Tab in game, with the phone open and closed.

## 2026-12-18 — No shrubs inside houses

The "shrubs between houses" in world.ts were centred on the house x positions (-32, -16, 0, 16, 32), so they grew inside the now walk-in houses. They now sit at the real gaps (-24, -8, 8, 24) and skip any spot inside a house footprint. Files: src/world.ts. No dependencies. Validation: not run; source only, runtime unconfirmed. Next: walk through each house to confirm nothing green remains inside.

## 2026-12-18 — Shop panel no longer frees the mouse

"Browse the counter" ran from the talk dialog's async close event, so one animation frame could pass with no dialog open. The main loop then re-locked the mouse and the shop's pause() released it again, leaving look control unlocked or paused. talks.ts now runs the extra topic in the same task as the close. Files: src/talks.ts. No dependencies. Validation: not run; pointer lock cannot be exercised with ?testing=1, so this is an unconfirmed diagnosis. Next: open a shop counter, buy, leave, and check look control returns.
## 2026-12-18 — Qwen3-TTS voice clips replace Piper

Replaced the Piper WASM worker with pre-generated Qwen3-TTS-12Hz-1.7B-VoiceDesign clips. `npm run voices` (tools/voices/voices.mjs) extracts 2,500+ NPC lines by parsing the source (extract.mjs), creates a Python venv with CUDA PyTorch and qwen-tts on first use, downloads the model, then generate.py voices each line from the speaker's description in voices.json (57 characters, VoiceDesign only, fixed seed per speaker) and encodes 16 kbps mono Opus to public/voices/<id>.ogg with an index.json. src/voiceId.ts hashes speaker + text into the clip id for both tool and game. src/tts.ts rewritten: plays the whole-line clip, else per-sentence clips for composed lines, else browser speech per sentence; dev logs uncovered lines and exposes voiceMisses(). Removed src/tts.worker.ts and the vite optimizeDeps/worker config; nginx now serves .ogg with long caching. Files: src/tts.ts, src/voiceId.ts, tools/voices/*, package.json, vite.config.ts, docker/nginx.conf, .gitignore, docs. Dependencies: none added in package.json; Python packages (torch, qwen-tts, soundfile, huggingface_hub) install into the git-ignored tools/voices/.venv. `@mintplex-labs/piper-tts-web` and `onnxruntime-web` are now unused: run `npm uninstall @mintplex-labs/piper-tts-web onnxruntime-web` to drop them and update the lockfile. Known gaps: lines built from live values (order requests such as "Can I get ...?", prices, a witness's line) fall back to browser speech for the dynamic sentence. Validation: extract.mjs was run (2,518 lines, 56 speakers); generation, playback, the build and type checks were not run. Next: run `npm run voices -- --limit 12`, listen, tune voices.json, then generate everything and commit public/voices.

## 2026-12-18 — Voice cloning and composed order lines

generate.py now designs one reference take per character with VoiceDesign (saved in tools/voices/refs, with a shared reference sentence in voices.json), frees that model, then loads the Base model and clones the take for every line, so each voice is identical across lines. The Base model is downloaded on first run too (about 8 GB total). Order lines are composed from clips: extract.mjs adds the pieces "Can I get", "Where is my", "please.", "and", "two", "three" and every ingredient label for each customer (lines.json is now 3,558 lines), and src/tts.ts orderParts splits "Can I get X and Y?", "X, please." and "Where is my X?" into them. tts.ts also now plays the longest run of sentences that has a clip rather than whole line or single sentences only. Files: tools/voices/*, src/tts.ts, docs. No dependencies. Validation: extract.mjs run; generate.py compiled only; nothing generated, built or listened to. Single-word pieces may sound clipped or run on, so listen first. Next: `npm run voices -- --limit 12`, then the full run and commit public/voices and tools/voices/refs.

## 2026-12-18 — Speed: 0.6B cloning, batch 4

Generation with the 1.7B Base model ran about 4 s per clip on the shortest lines, so the clone step now uses Qwen3-TTS-12Hz-0.6B-Base (references are still designed with the 1.7B VoiceDesign model). Batches mix speakers and default to 4 (6 to 24 were slower on an 8 GB card). generate.py uses flash-attn when importable; the prebuilt community wheel (mjun0812/flash-attention-prebuild-wheels v0.9.6, torch 2.11 cu128) was installed into tools/voices/.venv only and gave no clear speedup. About 200 clips were made with the 1.7B Base model before the switch; delete them from public/voices and re-run for a uniform set. Validation: not run to completion.
## 2026-12-20 — Single-character voice reset

Added standalone --reset-voice to tools/voices/voices.mjs and generate.py. Updated README.md, ARCHITECTURE.md and ROADMAP.md. No new dependencies or blockers. Diff reviewed only. No generation or tests run. Next, stop any active generation, run npm run voices -- --reset-voice "Gregory Bacon", audition the FLAC and run npm run voices -- --speaker "Gregory Bacon".

## 2026-12-20 — Restaurant pacing and feedback

Changed service, customers, shift, menu, tickets, main, grills, wares, world, save, ambience, tts, shift.css and ui.css. Added tray.ts and serviceFeedback.ts. Updated README, SPEC, ARCHITECTURE, ASSETS and ROADMAP. Added shorter daytime shifts, calmer arrivals, bell invitations, early closing after five sales, higher payouts, four bonus requests, tray prep, editable meals, ingredient guidance, throw bonuses, diner conversation, animated feedback, awards and persistent records. Preserved Classic Career clock rates and existing actor and recipe indices. No new packages or external assets. Voice generation files untouched.

Diff reviewed only. No builds, tests, type checks, linting or browser checks run. No known blockers. With Node 24 run npm ci and npm run dev. Append ?testing=1 to the local Vite URL for drag-to-look. Next proposed pass is to tune stock, earnings and rush windows using desktop and touch playtest feedback.

## 2026-12-20 — Cast voice previews

Added play/stop buttons in src/cast.ts and src/cast.css. Controls in src/controls.ts stop playback on exit and preserve button clicks during rail interaction. src/tts.ts exposes the Speech setting. Updated ROADMAP.md. Vite includes existing FLAC references from tools/voices/refs as asset URLs. No new media, packages or known blockers.

Diff reviewed only. No automated or browser checks run. With Node 24 run npm ci and npm run dev. Use ?testing=1 on the local Vite URL. Next pass is to check preview switching, volume and exit behavior on desktop and touch.

## 2026-12-20 — City, nineteen floor plans and CC0 scenery

Implemented the approved layouts in src/world.ts, shops.ts, district.ts and interiors.ts. Added street fronts, a skyline and elevated line in city.ts. Added 61 local CC0 models and licenses under public/models. Updated catalog.ts, surfaces.ts, fieldwork.ts, filmProps.ts, main.ts, service.ts, customers.ts, campaign.ts, cinema.ts and favors.ts for model loading, placements, floor travel, service paths and dialogue framing. Updated SPEC, ARCHITECTURE, ASSETS and ROADMAP. No new packages or save format changes.

Read-only diff and asset metadata review only. No builds, tests, type checks, lint or browser validation. No known setup blocker. With Node 24 run npm ci and npm run dev. Use the local URL with ?testing=1. Next pass should address any developer-reported clipping, upstairs saves, camera framing, interaction reach and mobile performance after a full walkthrough.

## 2026-12-20 — Staircases, tunnel clearance and Kenney replacements

Updated src/interiors.ts, district.ts and main.ts for walkable switchback stairs, pitched collision and save restoration. Updated city.ts and world.ts for four illuminated tunnels. Adjusted furnishings, vehicle variants and collision clearances across world.ts, shops.ts, customers.ts and catalog.ts. Added 30 CC0 models under public/models. Updated SPEC, ARCHITECTURE, ROADMAP and ASSETS. No new packages.

Browser inspection with ?testing=1 covered all floor layouts and tunnel approaches. Walked both directions using the game movement controller through four tower transitions and the apartment transition. Temporary inspection code removed. No builds, lint, type checks or automated test suite. No known blockers. Node 24, npm ci, npm run dev. Next check touch controls, carrying items on stairs, save restoration and driver alignment.

## 2026-12-20 — Placement, carrying and vehicles

Adjusted lights, furniture, ground collision and landscaping in interiors.ts, shops.ts and world.ts. Updated district.ts and main.ts to shorten reach on stairs and sweep held shapes. Aligned driver planes, car colliders and queue spacing in customers.ts. Updated ROADMAP and ARCHITECTURE. No dependencies or new media.

Used a temporary local Vite inspection overlay with ?testing=1 to review model bounds throughout town and four vehicle profiles. Reproduced a dropped tray on tower descent, then completed 30 loaded floor transitions with the tray, beans and cup. Bounds checks exclude hidden inventory and cannot establish every viewing angle. No builds, lint, type checks or automated suite. No blockers. Run with Node 24, npm ci and npm run dev. Next inspect busy queues, touch carrying and saves on landings.

## 2026-12-20 — Nine voice resets

Updated tools/voices/voices.json and regenerated nine FLACs in tools/voices/refs with generate.py --reset-voice. Removed 542 matching OGGs from public/voices and refreshed index.json. Updated ASSETS and ROADMAP. Inventory comparison confirmed 2,514 remaining clips match the index and all other references were preserved. No new dependencies or blockers. No listening checks or tests. Next, audition the references and resume with `npm run voices`.

## 2026-12-20 — Soundtrack swap

Downloaded five Kevin MacLeod tracks (scp-x7x, bummin-on-tremelo, miami-viceroy, ethernight-club, mistake-the-getaway) into public/ and repointed all six cues in src/jukebox.ts. Story and cinematics share Ethernight Club, and the credits line now lists each track once. Updated ASSETS.md. No new dependencies. Old tracks remain on disk.

Downloads checked for MP3 headers and sizes only. No builds, tests, type checks, lint or browser checks run, so playback is unconfirmed. Night still plays at 0.94x speed in jukebox.ts; Miami Viceroy may sound better at 1x. Next proposed scope: confirm the cues by ear, then decide on the night playback rate and whether to delete the unused old MP3s.

## 2026-12-20 — Story cue change

Story cue now plays Life of Riley (public/life-of-riley.mp3, downloaded unmodified from incompetech.com, CC BY 4.0) because Ethernight Club felt too dark. Ethernight Club stays on the cinematics cue. Updated src/jukebox.ts and ASSETS.md. No dependencies added. File checked for an MP3 header only; no builds, tests or playback checks run. Next proposed scope: confirm the story cue by ear.

## 2026-12-20 — Story cue: Evening

Story cue now plays Evening by Kevin MacLeod (public/evening.mp3, unmodified from incompetech.com, CC BY 4.0), replacing Life of Riley, which stays on disk unused. Updated src/jukebox.ts and ASSETS.md. No dependencies added. File checked for an MP3 header only; no builds, tests or playback checks run. Next proposed scope: confirm the story cue by ear.

## 2026-12-22 — Visual and model pass

Done: bloom, grading, sun shadows, sky with lit clouds and stars, night lamp glows and windows; procedural trees, lawns, ingredients and parked cars; menu boards, neon, clock, ceiling tiles, drive-through walls, facade brickwork. Fixed grass gaps at tunnel mouths, grass inside buildings, the viaduct ending in mid air, striped paving, texture seams and the road line across the driveway. New annotation targets: menu-board-0..2, neon-slop, neon-open, wall-clock.

Files: src/{decor,foliage,food3d,glow,vehicles}.ts (new), src/{city,main,shading,sky,surfaces,world}.ts. No new dependencies.

Validation: browser screenshots before and after on desktop, a tutorial start and one mobile-viewport title screen. No builds, type checks or tests run. In sampled views draw calls were about level and triangles rose by roughly half. Real-device frame rate unmeasured.

Next: developer playthrough; tune bloom and grass density from phone results; add detail to the blank backs of town buildings.

## 2026-12-22 — Interiors, props and road markings pass

Done: drive-through lane now has one-way arrows, edge lines, a stop bar and ORDER/SLOW/EXIT lettering; rebuilt ingredient models (toothpaste, tyre, lava, clock, snail, cactus, void orb, soap, sponge, battery, eyeball); Employee of the Day certificate replaces the status slab; new payphone and street lamps; Slopperia kitchen and dining room relaid with prep run, storage, queue rail and pictures; shops, district buildings, houses and the Career suite given wall, floor and ceiling finishes, shelving and props; new rotary press.

Files: src/rooms.ts (new), src/{decor,district,food3d,interiors,props3d,serviceFeedback,shops,world}.ts. src/models.ts is now unused and left in place. No new dependencies.

Validation: desktop browser screenshots before and after, and an Endless start. No builds, type checks, tests, touch checks or frame-rate measurements. Walking routes around the new colliders are untested.

Next: developer playthrough of the kitchen, shops and district buildings for snagging; delete src/models.ts if agreed.

## 2026-12-22 — Visual pass 3

Replaced box furniture with 54 procedural pieces. Added cased doorways, skirting, pleated curtains and baluster rails. The tower lift is now a panelled cab behind a scissor gate in a full shaft. Gave the four district buildings and the houses proper rear walls. House windows are dark by day and lit at night. Moved the boardroom chairs in because they blocked its doorway, and adjusted the claims cabinet, flat shower and two shelves around the shaft.

Files: src/furniture.ts (new), architecture, catalog, district, interiors, props3d, rooms, shops, surfaces and vehicles. No new dependencies.

Checked in the browser with ?testing=1: matched screenshots, no console errors, and a player-sized collision sweep showing the main rooms on all 14 district floors connected. Frame times over eight views at 1080p stayed within 0.8 ms of the previous version (4.3 to 8.8 ms), with up to 60% more triangles. Not checked: live walking, riding the lift, touch play or mobile frame rate. No builds, tests, type checks or linters run.

### Proposed next plan awaiting approval

Playtest the lift, stairs and doorways on desktop and touch, measure a phone, then replace the flat character billboards or give them contact shadows. Decide whether to delete the unused GLBs.

## 2026-12-22: Foliage culling and mobile detail

- Instanced planting is split into 24 m cells so frustum culling can skip it (`src/foliage.ts`).
- Touch devices: sun shadows (1024 map), pixel ratio up to 1.5, more grass and bush cards, more contact-shading samples, longer view distance (`src/main.ts`, `src/shading.ts`, `src/foliage.ts`).
- No new dependencies. Not built or tested; mobile frame rate needs checking on a real device.
- Next: if phones run slow, lower shadow cost first.

## 2026-12-22: Upright characters

- Character sprites now turn only horizontally (`src/upright.ts`, used by `district.ts`, `shops.ts`, `visitors.ts`, `service.ts`).
- No new dependencies. Not built or tested.

## 2026-12-22 framed artwork
- src/rooms.ts loads seven public/gallery PNG sheets with existing captions and procedural fallback. Includes Gregory's childhood photo, anime lunch and all-seeing eye. Updated ASSETS and ROADMAP. No dependencies or blockers. Reviewed sheets and mappings only. Next check framing and loading on mobile.

## 2026-12-22 district notes
- Updated src/interiors.ts, district.ts, rooms.ts, architecture.ts and world.ts for the tower layout, entry clearance, artwork, flat door, planting and tunnel signs. Added public/exhibits.png. No new dependencies or known blockers. Reviewed diff and image sheet only. Next walk the annotated locations in Career and check exhibit interactions.

## 2026-12-22 artwork follow-up
- src/rooms.ts keeps fallback art until sheet load completes. src/district.ts combines exhibit captions and pictures and moves the bank exhibit onto a partition. src/interiors.ts adjusts wall placements and frames Glen's prints. No new media or dependencies. Diff reviewed only. Next check cold-load rendering and walk past the frames in game.

## 2026-12-22 browser artwork and layout review
- Reviewed the rendered frames, exhibits, entrances and cutaway plans with temporary cameras at ?testing=1. Removed camera code after review. All 51 paintings and ten exhibits displayed artwork. Adjusted sign clearance in src/shops.ts, world.ts and decor.ts and residential furniture, floor coverings, shelving and press placement in interiors.ts. No new dependencies or blockers. No build or automated tests. Next walk the routes with player collisions enabled.

## 2026-12-22: Worldbuilding, interactions and Golden Gregory

- New: src/curios.ts, curioList.ts, curioModels.ts, dressing.ts, goldenGregory.ts. Edited: main.ts, chapters.ts, phone.ts, city.ts. No new dependencies.
- Checked in browser with ?testing=1: title and Endless load without console errors, fixed-camera screenshots of the objects, one E interaction, and the token order summoning the ghost.
- Not checked: walking to each object, touch, Campaign purchases, old-save loading, reward pickup, phone frame rate. No builds, tests, type checks or linters.
- Screenshots: additions-screenshots.png (not a game asset).
- Next proposed: developer playthrough, then fix placement and reachability problems.

## 2026-12-22 UI redesign

- Receipt order tickets, bottom speaker textbox with portraits, diner-style HUD and dialogs.
- New: src/dialogue.ts, src/dialogue.css, src/portraits.ts, src/receipts.css, tools/portraits/PROMPT.md. No new dependencies.
- Validation: browser look at Endless HUD, receipts, remarks, a town chat, warehouse and shift report, at desktop and 812x375. Not seen: phone, cutscenes, delivery receipts, Career. No build or type check.
- Next: check the portrait sheets once generated (grid order and crop).

## 2026-12-22 Menu restyle

- Title, pause, settings, how to play, credits and loading screen now match the diner HUD (src/menu.css, index.html).
- Validation: browser screenshots of title, pause (also 812x375), settings and loading. Not seen: cast, how to play, credits, narrow portrait. No build or type check.

## 2026-12-22: Placement fixes

- Moved objects that floated, clipped, or covered windows, doors and wall art (src/curioList.ts). Removed coat hooks, tower price notices, columns and money bags (src/dressing.ts). Rug resized.
- Gregory wall plaque now reads Employee of the Millennium (src/world.ts, src/fixtures.ts).
- Checked with a temporary geometry checker (removed) and screenshots in the browser. Not checked: walking to and using each moved object, touch.
- Next proposed: developer playthrough.

## 2026-12-22 Favicon

- public/favicon.png: Gregory from portrait sheet 7, backdrop removed; index.html points to it.

## 2026-12-22 Portrait check

- All 10 sheets present; all 58 speakers crop to the right character in the browser. Dial a Deal came out as a pig saleswoman, not the opossum in the prompt. Sheets total about 36 MB, not yet compressed.

## 2026-12-22 Sheets shrunk, phone map redrawn

- Portrait sheets converted to WebP (36 MB to 2.5 MB); originals in tools/portraits/originals/.
- New src/townMap.ts draws the phone map to scale from the town layout; pins and player sit on real positions. Checked in the browser with a test phone, not during play. No build or type check run.

## 2026-12-22 Asset compression

- public/ PNG art converted to WebP quality 88 (97 MB to 13 MB). favicon.png and gregory.png (link preview, app icon) stay PNG.
- Music re-encoded to 128 kbps MP3 (130 MB to 58 MB); cover art dropped, tags kept. public/ total 255 MB to 109 MB.
- Image masters in tools/originals/ are tracked, music masters ignored. Image references in src/ updated to .webp.
- Browser check: Endless shift loads with no failed requests; three tracks decode. Not every sprite was viewed; no build or type check run.

## 2026-12-22 — Sleeping bag model

- Replaced the parking-lot bag with a quilted mummy bag: foam mat, hood rim, pillow, lined collar, zipper and rolled blanket (`src/sleepingBag.ts`, `src/world.ts`). Target IDs kept; pillow and zipper colliders follow the new shape.
- Dependencies: none. Validation: checked visually in the browser at ?testing=1; no build, type check, touch or sleep-interaction test. Developer acceptance pending.
- Next proposed scope: adjust the bag to feedback.
