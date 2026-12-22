# The Ballad of Gregory Bacon

In Campaign, right-click or X punches with the right hand when empty-handed. Z punches left and E interacts.

NPCs have individual speaking rates and pitches. Optional resident stories appear under Tasks, respect guest access and carry permanent choices into later conversations and endings. Inspect the exhibit left of the desk with E or USE.

## Premise

You are yourself, the silent, sole manager of one branch of Gregory Bacon's Slopperia. Gregory Bacon is rich enough to own the chain and cheap enough to call the sleeping bag behind your restaurant staff accommodation. His face and the restaurant logo dominate the roadside sign. He visits in person.

Build a casual first-person open-world restaurant comedy. The player can take the job seriously or spend lunch throwing buns through the drive-through. Both should produce interesting reactions. Endless has no permanent failure, mandatory debt payoff or forced restart. Campaign consequences persist. Keep the restaurant roughly the size of a McDonald's. Progress comes from new options, knowledge and absurd situations. No hired staff.

## One day

1. Wake up in the parking lot sleeping bag. Check supplies, prices and cash. Walk through the back door or wander into town.
2. During daylight serve dine-in and drive-through customers. Customers enter, queue, order, react, eat or leave. Drivers use the service window. Communicate orders clearly even when the player walks away.
3. At night switch to deliveries. Show the transition and let the player finish active work without a penalty spiral. Pack several finished foods into a delivery bag. Walk or acquire a scooter and ride to customers around town.
4. Return to the sleeping bag to advance to morning. Let players skip work and recover from bad decisions. Keep free exploration available. Exact clock speed and transition rules need play feedback.

## Physical play

- Desktop uses WASD and mouse look. Include jumping onto furniture, crouching, grabbing, dragging, releasing, throwing, using fixtures and annotating. Touch gets movement and look zones plus reachable equivalent actions, including riding and karate.
- Use real collisions, gravity, stacking and momentum. Carry things in the world. The delivery bag is specialized storage for finished food. Avoid a general inventory hotbar.
- Make every distinct prop or fixture respond to interaction. A simple sound, movement or ridiculous line is enough for minor objects. NPCs notice table jumping, thrown objects, terrible service and other antics. Provide recovery for lost critical objects and stuck players.
- Separate annotation action targets the object under the reticle. Open a note editor, suspend gameplay input, save locally and export JSON for the developer to return to an agent. Include enough context to identify a specific instance even after it moves. Support touch and keyboard. See ARCHITECTURE.md.

## Cooking and service

Customers request ingredients, not named dishes. A ticket might read "Something with pickles and a car battery, please." Show requested and included ingredients. Let players physically combine outrageous 3D ingredients and use kitchen equipment. Any ingredient combination can become food. Allow experiments with dropped food, inappropriate appliance contents and improvised meals.

Resolve the combination to a deterministic random meme-food PNG. Retain the actual ingredients separately from the picture. Judge service by requested ingredients. Extras are acceptable. Wrong orders can affect tips, provoke reactions or trigger a gag. Never require guessing which picture matches a request. Generate achievable early orders and provide a way to decline or recover when stock runs out.

## Management and town

Make purchasing stock, setting prices, paying expenses and deciding how much cash to spend on yourself meaningful. Allow debt, misuse of company funds and fictional tax fraud. Keep a viable path back to service even with no money. A tax visit can be settled with ridiculous karate. Use exaggerated knockback, ragdoll comedy and meme audio. Keep setbacks temporary.

Build a compact, dense neighborhood with walkable streets, delivery destinations, wandering meme residents and funny outdoor interactions. No full NPC life simulation. The branch needs indoor seating, counter, kitchen, storage, drive-through lane and window, parking lot and sleeping bag. Include everyday fixtures such as toilets, switches, phone, bins and vending machines. Favor useful spaces over empty distance.

## Presentation and story

High-resolution retro FPS with readable 3D spaces and camera-facing 2D meme cutouts. Avoid deliberate pixelation. Use 3D ingredients and physical props, flat finished-food images and expressive character reactions. Meme imagery and effects stay central. Give memes mechanical effects, not just punchlines.

Voice NPC dialogue exclusively with pre-generated Qwen3-TTS VoiceDesign clips (one designed voice per character, stored in the repository), falling back to browser speech for any line without a clip. Keep the player, menus, tickets, status messages, prompts and notes silent. Include positional audio, ambient restaurant noise, dynamic music and genuine internet meme clips. Keep captions and independent audio controls.

Campaign follows a very strong employee through fourteen connected days. The premise is plain: Gregory Bacon owns the town except one inch per resident of the land under Gravy Bank. On day fourteen the last train brings a sale contract that needs most of those inches, so each day he pressures someone to give theirs up and the player helps or hurts them. Gregory owns the chain, housing and tax authority. Everyone takes the situation seriously. Story progression happens outside work. Each morning begins with the entire assignment, including travel to the first contact. The clock, service NPCs, management controls and restaurant HUD stay off until the assignment ends and the player walks into the restaurant; the decision alone does not start the shift. Once the branch opens, walking out leaves tickets running until closing. Sleeping starts the next story day. NPCs speak, the player selects silent responses, and cinematics can be skipped.

Campaign and Endless have independent saves. There are no mission retries. Relationships, earnings, crime and decisions have lasting consequences, including multiple endings. A completed campaign stays complete. The phone has an app launcher, read receipts, message threads, objectives, an interactive map, searchable contacts with trust, banking and shopping. Every building is enterable at any trust level; only the player's flat requires its purchased deed. Earlier decisions can change objectives, conversations, the town and the ending. Use P and Z/X on desktop or P and L/R on touch.

### Optional ideas, not canon

- Gregory arrives to measure how much ketchup is missing, confiscates one packet and expenses the scooter ride home.
- A customer applauds every time you jump on a table. Nearby diners start rating the landing instead of the food.
- A vending machine sells single ice cubes on credit. The machine across the street buys them back as luxury water.


### Throw-first service

Players can throw ingredients toward the grill. Catch them physically within the station area. Keep each ingredient removable with Grab until the player explicitly uses the grill empty-handed. Cooking locks the batch until ready. Let players throw finished meals to customers or through the service window. Preserve deliberate use and drop actions as alternatives. Avoid charging or consuming a correct meal delivered to the wrong station.

### Branch layout and service

Use the supplied floor plan with the front entrance centered between the seating areas, the jukebox just to its left and an open staff passage beside the counter. Drivers stop first at the order window and then at pickup on the same side of the building. In the kitchen, keep the center open. Put ingredient bins on the rear and right walls, two grills beside the rear door, and the restock fridge in the corner. Keep individual ingredient labels. Teach stations through the tutorial and contextual prompts.

Orders arrive automatically when customers reach the red order counter or window, then move to the teal pickup area. Allow two incoming or active tickets across both lanes, three during a rush or when ringing the bell. Single, double and triple orders get 100, 150 and 180 seconds respectively. Fast service earns tips and combos. Customers leave angrily when time runs out. Lunch and dinner rushes speed up arrivals. No game over. Each grill is independent and can serve either lane. Dine-in guests take their meals to booths. Keep the ticket strip compact along the top edge. Keep NPC speech separate from silent UI and start the rotating jukebox by default.

Randomize customers and orders independently across service lanes. Give every guest a first name and a literal joke surname, such as William Meow or Randall Roo. Keep recipes deterministic. Show one active order, cash, time and contextual prompts. Shift sprints and C crouches. Touch uses a left-half floating stick (full deflection sprints), right-half drag-to-look, a 4-button contextual right thumb cluster (primary USE/GRAB/THROW/KARATE, conditional secondary DROP/USE/COOK/PAY, JUMP and toggle CROUCH), direct receipt taps to switch tickets, and a compact bottom-center utility bar (SHIFT, NOTE, Pause).

## Developer notes pass (2026-12-17)

Days run on the clock: doors close at 20:00, open tickets finish or leave by 21:00, then night deliveries begin automatically. After delivering, the player may explore and sleeps in the sleeping bag to start the next day; staying up past 04:00 passes out to morning. Daytime service lasts six minutes in Endless and three in Campaign. After five sales the manager can close early, finishing outstanding orders before night. Single-ingredient orders are served raw without cooking. Limit overlap to two voices and suspend service during dialogue panels. Diners chat between orders. No guidance arrows; the world and tickets carry the information. Ticket cards list ingredient names, not icons, and highlight the orders a held meal satisfies. Gameplay panels (fridge, shift report) keep the world running. The game has a full title screen and a sidebar pause menu. The town has roads, sidewalks, a parking lot and a road-level sign. A hip-height swinging door separates the kitchen from the dining room.

A guided tutorial, started from the title screen, walks through entering, reading tickets, grabbing, loading and cooking, serving, raw orders and the day cycle. It freezes the clock, scripts its own orders and never touches the saved game. Ticket cards are slightly larger for readability.

Kitchen follows the developer's drawing: trash, grill, staff door, grill and fridge along the rear wall; two pantry islands in the middle. A lit roof sign reads GREGORY BACON'S SLOPPERIA. Gregory Bacon drops by most days to inspect and pays a bonus or fine based on service during his visit; a World's Best Boss trophy thrown at him earns a reward. Ten percent of sales is owed as tax, filed from the shift report; after two unpaid days the IRS visits, settling with a penalty if paid in person or seizing more plus a bought item if ignored. The payphone sells random non-kitchen physics toys. The tutorial includes a delivery, and sleeping afterwards starts the real game.

Deliveries are on foot; the scooter is removed. Finished delivery meals go on the red packing bench between the pantry islands, which produces a labelled physical bag to carry. While carrying a bag, a compass at the top of the screen points to its house with the distance. The tutorial brings Gregory Bacon and an IRS agent in for real and teaches bagging and the compass.

All five delivery homes face the front street opposite the branch. Metal railings bound the town across the streets. Going too far along either road tips the camera forward, fades to black and wakes the player behind the restaurant with a trip notice.

## Classic Career (existing saves only, 2026-12-17)

The title offers Career and Endless as separate saves. Settings has a Delete all save data button that asks twice before removing both saves. Career runs five chapters of soft objectives with no deadline, no failing and no forced restart; players may ignore objectives and play freely. Story beats arrive as NPC-only spoken lines (Gregory Bacon, Petrik Hop, the payphone, the IRS agent) with silent captions, a silent objectives panel and a chapter card. Finishing the last chapter keeps the same branch and continues as Endless inside the Career save. The first payphone call is Gregory Bacon alone. The dialogue tone is deadpan and sincere: every character takes an absurd situation far too seriously, speaks in plain formal English and uses no internet slang (no aura, rizz, skibidi, Ohio and similar). The visuals and events stay absurd. The original five chapters remain in src/story.ts for existing saves.

Career conversations: all story text is shown in a call or chat panel, never in the top caption pop-ups. Each working day begins by answering the payphone, where Gregory Bacon speaks over several messages (the chapter introduction on its first morning, a daily briefing after, then the day's goals). During story time the player may also chat to sidewalk residents (Gail Mail, Jack Track, Brenda Loaf, Sidney Suds, Marge Hedge and Carl Curb): they greet over several messages, then the player picks silent topics. Messages advance with Next (click, tap, Enter or 1) and each is spoken. The IRS agent keeps collecting taxes on Use. Endless keeps the old one-line replies.

Career days alternate two phases that never overlap. Story time comes first: the restaurant interface is hidden, the clock and customers are stopped, management actions are blocked, the objectives panel shows one line and the compass points at the payphone. Ending Gregory's call starts service time, the normal shift with the chapter goals shown and no story. A finished chapter is announced in the next morning's call, which also starts the next. After the Career ends, days start normally.

## Roster and random visitors (2026-12-17)

Six new customers join the pool (40 total): Mousebert (a round-eared older mouse-man vaguely inspired by Muisbertus who mostly deals to himself and always arrives with the munchies, favoring three-ingredient orders), Barnaby Bucket, Patty Puddle, Vernon Vacuum, Mabel Mailbox and Otis Ottoman. Alongside Gregory Bacon and Beverly Talon, two additional daytime random event visitors enter through the front door: Sal Monella (a salmon health inspector who grants $35 for dish soap or a sponge, accepts a $15 inspection fee on Use, penalizes table standing or thrown objects and grades on departure) and Francine Fork (a swan food critic who requests a cooked meal containing a featured ingredient for $45 plus an active-ticket patience refill, or prints a bad review if ignored). Special visitors never appear at the same time.

## Enterable back-road shops, fixtures and ambience (2026-12-17)

The four back-road shops behind the branch (**The Loaf**, **Gravy Bank**, **Bait & Bytes**, and **Suds**) are open to walk into, each with bespoke interactive interiors and a dedicated shopkeeper with a full-body cutout: **Arthur Crumb** (The Loaf — inspects restaurant buns for $8/day, deck oven, Mother #4 sourdough vat, bread slicer), **Millicent Ledger** (Gravy Bank — Gravy Bank ATM paying a $10/day municipal gravy dividend, spinning Gravy Vault wheel, tethered bank pen), **Chipper Hook** (Bait & Bytes — playable Slop-Man arcade cabinet, live worm cooler, vintage PC bench, buys a daily battery/eyeball inspection tip for $10), and **Dorothy Lint** (Suds — spinning Washer #3 yielding $4/day in pocket change, quarter changer, lost sock board, pays $8/day for soap or sponge). All four shopkeepers also support Career morning story-time chat trees and appear on the Cast page.

Interactive fixtures and gags across the branch and town include a working interior **light switch** (toggling overhead lights with NPC reactions), a ringing **service bell**, a caffeinated **coffee urn** (temporary speed boost), a **tip jar**, **Employee of the Month** plaque, **suggestion box**, **fire extinguisher**, an outdoor **staff restroom** (flushing toilet and wall hand dryer), **Corporate Archives dumpster**, **Municipal Gazette** box, **fire hydrant**, and the **Ice Cube Vending Machine** / cross-street **Luxury Water Buyback Kiosk** loop (buy single physical ice cubes for $2 on credit, carry or throw them across Main Street for $7). Positional Web Audio ambience covers interior hum, proximity grill sizzle, outdoor breeze/night crickets, per-shop hums and indoor/outdoor jukebox filtering, with persisted **Speech**, **Effects**, **Ambience** and **Music** sliders in Settings. All inanimate fixture text remains silent; only NPC dialogue uses TTS.
During campaign quests, ordinary props, fixtures, chats and unlocked interiors remain interactive while restaurant work is paused.

## Shop wares (2026-12-18)

Each back-road keeper sells goods through a Browse the counter option in their conversation, in every mode: five rotating daily from a catalogue of novelty props, furniture and trinkets, plus permanent upgrades (Bun disposal contract, Gravy Gold account, Wholesale credit line, Overclocked grills, Parts bench account, Coin-op rewiring). Purchases count as personal spending. Owned goods can be redelivered free. Menus are silent; only the keeper's greeting is spoken.

## Restaurant feel (2026-12-20)

Mark missing ingredients, show prep progress and select matching tickets on pickup. Collect up to three ingredients on the counter tray. Keep explicit cooking and allow editing cooked meals without losing their ingredients. Grills take 1.6 seconds or one second upgraded. Reward airborne handoffs with $5 and four unusual requests with $8 each. Exact orders with half their patience remaining earn a perfect flourish. Show tips, combo sounds, flying bills, guest reactions, an Employee of the Day board and a closing summary with records.

## City and interiors (2026-12-20)

Use the approved 19 layouts across 14 addresses. The branch has a left staff passage in plan view, an indoor washroom and café table alongside the outdoor staff facilities. The four shops and five homes have distinct circulation and furnishings. Mercy General has triage and treatment bays. Union Print has a press floor. The flat has laundry below the upstairs home. Both the flat and the tower use walkable stairs with no interaction required. Keep all four tunnel mouths visible from the roads. Bacon Tower has reception, claims, a tenant apartment, a boardroom and an executive suite.

Keep the surrounding blocks scenic. Characters stay on 2D planes. Use existing CC0 models throughout the game where they suit the object and its behavior.

## World interaction (2026-12-22)

Gregory Bacon is a private businessman whose control comes from deeds, leases, fees and contracts, never official office. The town has optional interactive objects, some charging small fees. Flat purchases appear physically. A hidden night-time secret summons Golden Gregory Bacon, a fully gold ghost with red eyes.

## Interface (2026-12-22)

The HUD and dialogs use a diner look: cream panels, ink outlines, ketchup and mustard. Order tickets are till receipts. Every speaker, including passing remarks and cutscene lines, uses one bottom textbox with a character portrait; this replaces the top caption pop-ups for speech. System notices stay at the top.
