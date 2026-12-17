# Technical direction

The first playable scope is implemented and awaits developer validation. Agreed stack is Three.js for rendering and Rapier for physics in a single-player desktop and mobile browser game. TypeScript and Vite are installed. See package-lock.json for exact versions. No backend, accounts or networking. Co-op and cloud saves are future possibilities only.

## Simulation

- Use one world with a fixed physics step and rendered frames. Cap catch-up after interruptions. Pause on loss of focus and release held inputs. Use simple colliders independent of visual meshes. Keep static geometry cheap and let idle bodies sleep.
- Map keyboard, pointer lock and multitouch to the same gameplay actions. Handle touch cancellation and simultaneous look, movement and actions. Opening UI releases gameplay controls. Restore focus deliberately.
- Give the player a collision capsule and grounded movement. Check headroom before standing. Grab with a physics constraint or bounded force toward a point ahead of the camera. Preserve collisions and momentum. Keep held props from launching the player.
- Use camera-facing planes for people and food, separate colliders for contact and a shared targeting query for use, grab and notes. Let the closest solid surface block selection. Give otherwise inert scenery a location target.
- Keep gameplay state separate from meshes, physics handles and DOM nodes. Add modules as behavior arrives. Avoid a general engine or event framework. Reuse geometry and textures, bound mobile render resolution and limit dynamic lights.

## Identity and notes

Use stable authored IDs for fixtures and locations, unique persisted IDs for spawned objects and separate IDs for their type. Never use array indices or transient physics handles as persistent identity.

Proposed notes export is a versioned JSON object with a notes array. Each entry contains an ID, timestamp, note text, target ID and type, readable name, area, target position, hit point, player position and view direction. Include game day, phase and build identifier when available. Capture context when opening the editor. Store the snapshot even if the object is later removed. Keep notes independent of game resets. Allow reviewing and exporting without a server. Never upload automatically or narrate private note contents.

## Food and orders

At preparation time collect stable ingredient IDs, retain duplicates, sort canonically and serialize unambiguously. Hash with a fixed, documented seed and algorithm to select from an ordered food image pool. Same inputs and pool version produce the same result regardless of insertion order or reload. Store the resolved food ID and ingredient list. Keep prior mappings stable when expanding the pool by retaining versioned pools or saved mappings. Use separate randomness for events and orders.

Match requested ingredient counts against actual contents, ignoring extras. Keep one order identity from request through payment. Prevent double payment. Associate tickets with customers, service channel and destination. Treat bag contents as stored items so the same meal cannot also remain loose in the scene.

## Persistence and audio

Use versioned browser-local saves. Proposed storage is IndexedDB for world snapshots and notes. Save logical state including time, money, stock, spawned items, bag, active orders, player, scooter, progression and relevant seeds. Restore references by ID. Surface storage failures and preserve recoverable data. Decide exact autosave points before implementing persistence.

Only the NPC dialogue path calls speech synthesis. Other feedback stays visual. Keep text visible if speech is unavailable. Use available device voices with a robotic delivery. Unlock audio on user interaction. Separate speech, music, ambience and effects. Limit simultaneous gags so tickets remain intelligible.


## Current implementation

index.html loads src/main.ts for rendering, fixed-step simulation, player, targeting and narration. src/world.ts builds the branch using the shared box registration callback. Keep IDs stable for note exports. src/controls.ts pools desktop and touch actions. src/notes.ts owns the dialog, version 1 JSON export and slopperia-notes IndexedDB database. World state resets on refresh. Each UI module imports its CSS.

### Counter service

src/service.ts tracks two parallel tickets. Each src/grills.ts instance owns its ingredients, timing, meal body and sprite. Either batch may fulfill either ticket. src/customers.ts handles the counter queue, driver, car and ticket transitions. src/menu.ts provides 40 requests, 20 ingredients and 19 meal images for 31 named outcomes. The ordered version 1 pool uses FNV-1a on JSON-serialized sorted ASCII IDs including duplicates. Match the requested ingredients independently of the picture. Each ingredient has a reusable physical representative, replenished on addition until stock reaches zero. All additions are visible in layers. Removing a staged piece restores a stock unit and transfers the physical representative to the player. Only explicit Use starts cooking. The full batch counts toward the result. Serving consumes the batch and transitions a successful ticket to departure before the next payment can occur. Cash, tickets and stock last for this page session only.


The four new food results use a separate deterministic pool for mixtures containing any new ingredient. Earlier combinations keep their results. Q or Ticket changes guidance. Either station checks its own unpaid order. Drop and throw handoffs use the same service logic. src/main.ts tracks in-flight bodies after each physics step and src/service.ts resolves nearby catches. src/supplies.ts provides credit purchases and free recovery. src/surfaces.ts generates shared tiling textures. src/effects.ts imports the supplied MP3s directly. No game state is persisted beyond annotation data yet.


### Layout and shifts

src/layout.ts defines the branch coordinates, bin homes and grill positions. Looking through the staff door, +Z is forward and +X is on the left. The wall is at x=11 and the car center follows x=12.65. Instantiate one diner collider per booth and one dynamic meal per grill before constructing service. Diners leave the active order queue when paid. Their meal becomes a visual prop while they visit a booth.

src/shift.ts tracks opening funds, supply spending and per-lane counts and receipts. The accepted price is fixed on Ticket.take. Higher markup delays subsequent arrivals. Only active simulation advances time. End-of-day confirmation clears unserved tickets and prepared food and advances opening cash to the last closing balance. Current persistence remains in memory. src/jukebox.ts starts playback inside the clock-in gesture and advances on track end.

Shared random draws in customers.ts reserve both active guests and the visible queue. The request draw is independent and each ticket retains its choice through departure. Save the pending draws and reservations alongside active tickets when adding persistence. New ingredient combinations use exact multiset specials first and seeded fallback otherwise. models.ts builds ingredient details. sky.ts drives the camera-centered sky, fog and lights from shift minutes.


src/customers.ts Orders runs six slots, three per lane, scheduled automatically with rush and markup pacing. Each accepted Ticket counts down patience from 120 or 150 seconds and departs on expiry. src/tickets.ts renders the compact strip: icons and a timer bar per ticket, with only the selected ticket expanded. src/save.ts autosaves the shift, bodies and player to localStorage key slopperia.shift.v1 every two seconds of play and on pause or hide, validating shape and indices before restoring. It refuses to overwrite a save changed by another tab. Notes stay in IndexedDB. The earlier IndexedDB proposal for world saves was replaced by localStorage in this pass, pending developer review.

src/tts.ts and src/tts.worker.ts run Piper VITS (`@mintplex-labs/piper-tts-web`, WASM) in a module Web Worker for NPC dialogue with separate male (`en_US-ryan-low`) and female (`en_US-amy-low`) voices per character in src/customers.ts (cached in OPFS), falling back to `window.speechSynthesis` (with gender-matched voice/pitch) while voices download or if WASM synthesis fails.

Night deliveries live in src/service.ts. Shift.night switches the end-of-day button to start night, then to sleep. Deliveries store house, person and request indices with state 0 cooking, 1 packed, 2 delivered, and are saved with the riding flag and scooter position. Houses, door IDs (door-N) and the scooter home come from plan.houses and plan.scooter in src/layout.ts. Save format version 2 uses key slopperia.shift.v2.

Notes pass: src/phrases.ts holds per-character pools (order, thanks, wrong, expired, raw, hit, table, empty, chat) and phrase() avoids immediate repeats. src/tts.ts plays up to four overlapping Piper clips; cancelSpeech is pause-only. Controls.suspend/release run gameplay panels without pausing; the main loop simulates while controls.panel is set and releases when no dialog is open. The overlay is a title screen (class title) that becomes a sidebar pause menu (class paused); quitting saves and reloads, New game clears slopperia.shift.v2 and reloads. Service drives the day/night cycle from Shift.minutes; Shift.manage is a read-only report with pricing. src/door.ts adds two Rapier revolute-jointed leaves with position motors at the staff passage. src/props3d.ts builds the procedural models; world.ts hides each collider box mesh and places the model at the same transform, so IDs and colliders are unchanged. src/customers.ts routes walkers through the front door along polylines; arrival takes 12 s and leaving 9 s. Single-ingredient requests are appended to requests so saved indices remain valid.

src/tutorial.ts defines ordered steps with completion checks over a TutorialView that service.ts fills each tick. The ?tutorial URL flag creates it; main.ts then skips localShift so nothing is restored or saved, and Quit to title drops the flag. While unfinished, service freezes Shift time, skips scheduling, starts the step's scripted request on the front counter slot and holds patience at full.

src/junk.ts holds the payphone catalogue; main.ts registers one dormant dynamic body per item so the saved body list stays fixed, and service.ts enables bought items (saved as owned). src/visitors.ts runs Gregory Bacon (stable collider ID `john-visit`) and the IRS agent along the front-door route using customers.ts along(); visitors are not saved and are rescheduled on load and each morning. Shift gained personal, boss, taxes (daily) and taxOwed, unpaidDays (persistent); older saves fail validation and the title offers New game. Tutorial steps can request night with one delivery; sleeping in tutorial mode leaves to the real title.

Save flow: localShift validates at load and exposes begin(fresh) and save(); Controls.onStart(mode) runs once per page for continue, new or tutorial, onResume on every return to play. Tutorial progress is game.tutorial in the save; the ?tutorial flag is gone.

main.ts registers one dormant bag body per house (bag-N) on the bagging table (plan.bagging). service.ts enables a bag when its delivery is packed, saves packed state through deliveries (state 1) and re-enables bags on restore; delivering requires holding the matching bag. The compass is a HUD element updated in service.tick from the held bag. visitors.ts exposes summon and away for tutorial steps that set visitor; the IRS step guarantees a small tax bill.

src/shading.ts renders the live world into a color and depth target sized to the adaptive drawing buffer. A depth-based ambient occlusion pass shades nearby geometry. Desktop uses up to 4× MSAA before shading and draws the shading pass straight to the screen, with no FXAA because Firefox rendered black with it. Mobile skips MSAA and uses six depth samples. The DOM HUD is unaffected.

src/ui.css is imported last in src/main.ts and holds shared interface polish and motion. TicketStrip keeps live receipt nodes between renders so entrances play once, and fades retired ones out. Motion uses individual transform properties where an element already has a transform, and every animation is disabled under prefers-reduced-motion.

The loading screen is plain HTML and CSS in index.html so it paints before any script runs. src/loading.ts exposes loadingStep, which sets the stage text and bar and waits for a paint, and loadingDone, called after the first rendered frame in src/main.ts. While body.loading is set the HUD is hidden. Text planes in src/world.ts use depthWrite false and a render order so overlapping lines blend in a fixed order.

Career: src/story.ts holds the chapter data and the Story engine. Goals count events (served, delivered, lunch, star, taxes, john, trophy, irs) reported by service.ts and visitors.ts, or poll the shift for cash held and day reached. Chapters queue spoken beats that service plays through dialogue() as NPC-only TTS, and completing one pays its reward through shift.boss. The fileTaxes hook is defined non-enumerable so shift snapshots stay unchanged. src/save.ts now keeps two slots: Endless at slopperia.shift.v2 as before and Career at slopperia.career.v1, which is the same Save plus a story block validated by validStory. localShift.begin(kind, fresh) picks the slot and returns saved story state for Career. Controls.onStart receives the kind, and titleFor takes a Career progress label.

Conversations: src/talks.ts holds the optional chat trees (Gail Mail, Jack Track, Brenda Loaf, Sidney Suds, Marge Hedge, Carl Curb), openTalk, and openCall for the daily payphone call. Both play messages one at a time through one panel; chunks() splits a speech into short messages. Story text never goes through dialogue() captions.

Story time: Story.waiting is true until the payphone call is answered. service.tick treats it like the tutorial for the clock, visitors and ordering, use() ignores everything but talking, and Story toggles body.story-time to hide the restaurant HUD. Story.dayStart (each morning) builds the call (chapter ending, introduction or daily briefing, then goals); chapter endings defer to it. The compass (service.ts compassTarget) points at payphoneSpot from world.ts. StoryState.briefed is saved.

Customers and visitors: src/customers.ts appends six customers at indices 34–39 (using public/crowd.png, 3×2 grid) so existing saves remain valid; Mousebert favors three-ingredient orders in Orders.draw. src/visitors.ts runs four special visitors (`john-visit`, `irs-agent`, `health-inspector`, `food-critic`) with mutual exclusion in tick() (plus a 25-minute cooldown after each departure and preemption in summon()) so no two special visitors appear at once. service.ts passes cooked-meal, prop-return, ingredient-selection and patience callbacks to visitors.ts and routes Use, Drop and Throw interactions for both desktop and touch.

Ambience, shops and fixtures: src/ambience.ts drives Web Audio positional ambience (interior fluorescent hum, distance-attenuated cooking grill sizzle, outdoor wind/night crickets, per-shop interior hums) and mechanical fixture sound cues without synthesizing voice/meme clips. src/jukebox.ts attenuates and low-pass filters music outside the branch and nudges playback speed during rushes and night. src/tts.ts exposes connectSpeech(), and src/controls.ts persists Look, Speech, Effects, Ambience and Music sliders in localStorage key `slopperia.settings.v1`. Shop sprites, conversations and Cast share public/<shopkeeper-id>.png. src/shops.ts builds the four enterable back-road shops (The Loaf, Gravy Bank, Bait & Bytes, Suds) and runs Arthur Crumb, Millicent Ledger, Chipper Hook and Dorothy Lint (also registered in src/cast.ts and Career src/talks.ts). src/fixtures.ts runs the branch light switch (driving shading.ts setLights and ceiling light materials), ringing bell, caffeinated coffee urn, restroom, dumpster, newspaper box, tip jar, suggestion box, plaque and the Ice Cube Vending Machine / Luxury Water Buyback Kiosk loop. The three reusable single ice cube bodies live in a separate `transient` list in src/main.ts rather than `loose`, keeping existing save files (`slopperia.shift.v2` and `slopperia.career.v1`) fully compatible.
