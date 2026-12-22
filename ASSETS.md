# Asset register

## Available

| File | Origin | Intended use | State |
| --- | --- | --- | --- |
| assets/source/john-pork.png | Developer attachment, 2026-12-16 | Boss portrait, exterior sign and visiting boss cutout | Unmodified original preserved |

## Intake

- Preserve supplied originals. Create transparent character cutouts with clean edges and a consistent foot anchor. Keep the high-resolution look. Use recognizable silhouettes and sensible world scale. Gregory Bacon is the boss, never the player.
- Use stable descriptive file names and IDs. Keep 3D ingredient models separate from finished meme-food PNGs. Register new foods without silently changing existing saved results.
- For each addition record source path or direct URL, creator if known, usage terms or permission status, processing, runtime path and intended trigger. Flag unclear redistribution rights before release.
- Source genuine internet audio for bruh, Vine boom and other recognizable meme effects. No synthesized replacements or TTS imitations. Retain source attribution, trim silence and balance loudness. Use cooldowns. Keep music, ambience and speech separate.
- Still needed are a dedicated restaurant logo, customer cutouts, food PNGs, ingredient models, music, ambience and effects. Original v1 content is welcome. The developer plans to supply more memes after v1.


## Runtime media

- public/john.png is a transparent imagegen adaptation of assets/source/john-pork.png with reconstructed shoulders and torso. Used for clock-in, facade, billboard and behind the menu logo. The original remains available for exact photo work. See the service loop register below.

## First service loop

- public/pigeon.png is Barry and his waiting cousin. public/cone.png, public/fish.png and public/duck.png are Traffic Jam, Hot Cod and Quack Stack. All four are original transparent imagegen assets made for this game.
- public/monkeys.mp3 is the unmodified [Monkeys Spinning Monkeys](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400011) by Kevin MacLeod, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Use the jukebox to advance playback.
- public/sad.ogg is [Sad Trombone by Joe Lamb](https://commons.wikimedia.org/wiki/File:Sad_Trombone-Joe_Lamb-665429450.ogg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), unmodified. Triggered by serving an incomplete meal. Keep attribution in the clock-in menu. Original bruh and Vine boom recordings still need verified redistribution terms.


## Two queues

- Original transparent imagegen assets in public. petrik.png is the tracksuit rabbit. guests.png contains Rita Rummage, William Meow, Glen Ribbit and Chad Chomp. specials.png contains Sole Food, Optical Pasta, Ham Francisco and Bean Freeze. The two sheets use a two-by-two grid in reading order.
- All eleven MP3s in assets/source/sfx were provided by the developer and remain unchanged. See src/effects.ts for exact filenames. Rabbit and cat greet their customers, walking signals the queue, Vine boom accompanies a battery, surprise accompanies an eyeball, fart accompanies the bin, shock accompanies table jumping, Windows error indicates the wrong station, angry reacts to impacts and rejected drive-through meals, wow and rizz reward regular and extra ingredients. Effects have one playback channel with per-clip cooldowns and adjustable volume.
- Original creators and public redistribution rights for supplied clips are unverified. Confirm before public release.

## Shift update

- [Luckiest Guy](https://github.com/google/fonts/tree/main/apache/luckiestguy) by Astigmatic, bundled as public/LuckiestGuy-Regular.ttf with public/luckiestguy-license.txt under Apache 2.0. Used for all display text: titles, buttons, headings and canvas signage. Body text uses Commissioner and receipts and the ledger use Courier Prime.
- [Commissioner](https://github.com/google/fonts/tree/main/ofl/commissioner) by Kostas Bartsokas, bundled as public/Commissioner.ttf with public/commissioner-license.txt under SIL OFL 1.1. Used for body text. The file is the variable font reduced to the weight axis (300 to 800) and Latin glyphs, about 74 KB, using fontTools.
- [Courier Prime](https://github.com/google/fonts/tree/main/ofl/courierprime) by Quote-Unquote Apps, bundled as public/CourierPrime-Regular.ttf and CourierPrime-Bold.ttf with public/courierprime-license.txt under SIL OFL 1.1. Used for order receipts and the shift ledger.
- [Anton](https://github.com/google/fonts/tree/main/ofl/anton) by the Anton Project Authors, bundled as public/anton.ttf with public/anton-license.txt under SIL OFL 1.1. No longer used by the game; the files remain until removal is agreed.
- Added three unmodified tracks by Kevin MacLeod (incompetech.com) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Fluffing a Duck](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100768) is public/duck.mp3, [Sneaky Snitch](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100772) is public/sneaky.mp3 and [Local Forecast - Elevator](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1300012) is public/elevator.mp3. These follow Monkeys Spinning Monkeys. The jukebox now starts at clock-in and interaction skips tracks. Preserve the menu credits.


- Original ImageGen PNGs regulars.png and meals.png use four columns and three rows in reading order. Twelve customers follow the original six in customers.ts. Twelve dish cutouts each serve two named variations in menu.ts. The sky and new 3D ingredient models are procedural. (2026-12-17: cleaned residual semi-transparent white background haze from `public/regulars.png` so all 12 cells render cleanly on the Cast page.)

- public/title.mp3 is the unmodified [Pixel Peeker Polka - faster](https://incompetech.com/music/royalty-free/music.html) by Kevin MacLeod (incompetech.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Downloaded 2026-12-17 from incompetech.com, 8,082,429 bytes. Loops on the title screen and fades at clock-in. Credited on the Credits page.

## Visitor cutouts and karate (2026-12-17)

- public/john-full.png extends the supplied portrait via public/john.png using ImageGen. Only visits use the full body. Original signage and menu artwork remain intact.
- public/irs.png and public/fist.png are original transparent ImageGen assets. The eagle auditor replaces the procedural agent. The first-person combo mirrors the right fist for the left hand and reuses the shock and boom effects.
- public/punch.png and public/psychic.png are ImageGen variations of the fist, showing a fully extended punch and open telekinetic grip. The HUD mirrors each pose and adds the cyan glow in CSS.

## Surface maps (2026-12-17)

src/surfaces.ts generates shared canvas textures for grass, concrete, paint and shingles alongside existing surfaces. Tangent-space normal maps are derived locally from the patterns, including the checker floor and packaging labels. No external files or licenses added.

## Kitchen models (2026-12-17)

Original procedural Three.js geometry in src/props3d.ts and src/junk.ts adds grill coils and extraction filters, fridge doors, pantry fittings, the packing bench and folded paper bags. No external model files.

## Dining room (2026-12-17)

Original procedural geometry in src/props3d.ts and src/world.ts for the counter panels, cups, bell, padded booths, tabletop caddies and stool footrests. Uses existing surface textures.

- public/neighbors.png is an original ImageGen transparent 4 by 2 sheet for customers 19 through 26 in roster order.

- public/gail-mail.png and public/jack-track.png are original transparent ImageGen cutouts for town, conversations and cast profiles.

- public/brenda-loaf.png, public/sidney-suds.png, public/marge-hedge.png and public/carl-curb.png are original transparent ImageGen cutouts for the four additional sidewalk residents across town, Career conversations and cast profiles.

- public/locals.png is an original transparent ImageGen 4 by 2 sheet for customers 27 through 34 in roster order (Gary Grease, Donna Mop, Burt Bulb, Wanda Wick, Trevor Trolley, Tanya Tuba, Milo Microwave, Cora Coral).

- public/gregory-full.png and public/gregory.png are original transparent ImageGen cutouts of Gregory Bacon (filthy-rich pig billionaire mogul in burgundy velvet pinstripe suit, fur collar, monocle, gold chains, diamond cane and cash), replacing all runtime uses of public/john.png and public/john-full.png across visits, billboard, title card (the facade cutout was later removed), favicon, manifest, conversations and Cast. Earlier John Pork files (assets/source/john-pork.png, public/john.png, public/john-full.png) are no longer referenced and remain only until deletion is agreed.

- `public/gregory.png` is also the social embed image (Open Graph and Twitter summary card in `index.html`). A 1200×630 landscape card image would suit large-preview embeds better; none is supplied yet.

- `public/inspector.png` is an original transparent ImageGen cutout of Sal Monella (Atlantic salmon health inspector in lab coat, glasses, gold badge, nitrile gloves, clipboard and magnifying glass), chroma-keyed to 1024×1536 ARGB.
- `public/crowd.png` is a transparent 3×2 sheet (1332×888, 444×444 cells) for customers 35 through 40 (indices 34–39: Mousebert, Barnaby Bucket, Patty Puddle, Vernon Vacuum, Mabel Mailbox, Otis Ottoman). Vernon Vacuum and Mabel Mailbox are original ImageGen cutouts; Mousebert (inspired by the developer's Muisbertus reference), Barnaby Bucket, Patty Puddle and Otis Ottoman were supplied by the developer (2026-12-17) and cut out to transparent ARGB.
- `public/critic.png` (1024×1536) is a transparent cutout of Francine Fork (white swan food critic in black beret, tortoiseshell glasses, turtleneck, burgundy scarf, notebook and fountain pen), supplied by the developer (2026-12-17) and chroma-keyed to ARGB.
- `public/player.png` (1024×1536) is a transparent cutout of You (The Manager) — bald silent branch manager in burger visor, sleeping bag pack, spatula and cyan psychic hand — supplied by the developer (2026-12-17) and cut out to ARGB for the Cast page.

## Shopkeeper cutouts & procedural fixtures (2026-12-17)

- Original transparent ImageGen cutouts (1024×1536) in public/ are shopkeeper-loaf.png (Arthur Crumb, bulldog), shopkeeper-bank.png (Millicent Ledger, barn owl), shopkeeper-bytes.png (Chipper Hook, otter) and shopkeeper-suds.png (Dorothy Lint, sheep).
- All new enterable shop interiors, vending machines, restroom stall, dumpster, newspaper box, fire hydrant, tip jar, suggestion box, fire extinguisher and light switch use procedural Three.js geometry and shared materials (`src/shops.ts`, `src/world.ts`).
- `src/ambience.ts` generates procedural Web Audio ambience (hum, sizzle, breeze, night crickets, shop hums) and mechanical fixture sound effects (bell ding, switch click, flush, dryer, clunk, arcade, vault, cash chime). No external audio files or licenses added.
- `public/posters.png` (546×1024, 3×3 grid, supplied by the developer 2026-12-17 and converted from JPG to PNG) provides the nine wall posters sliced in reading order via `quadrants('posters', 3, 3)` in `src/placeholders.ts`: `poster-kitchen-safety` (Wash Hands), `poster-slop-pyramid` (Food Pyramid), `poster-combo-promo` (Value Combo), `poster-gregory-motivate` (Hang In There), `poster-health-grade` (Grade: Pending), `poster-shop-loaf` (Mother No. 4), `poster-shop-bank` (Gravy Bonds), `poster-shop-bytes` (64KB + Worms), and `poster-shop-suds` (Sort Your Load).

## Campaign (2026-12-18)

Uses existing customer textures, gregory-full.png, hand poses, NPC voices and effects. District scenery, signs, mission props, phone wallpaper and app icons are drawn in code. The earlier soundtrack remains on disk and is superseded by the cues below.

## 2026-12-18 soundtrack

Unmodified MP3s by [Kevin MacLeod](https://incompetech.com/music/royalty-free/licenses/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). In-game attribution and source links live in src/jukebox.ts. Older music files are retained for provenance.

| Cue | File | Original | ISRC |
| --- | --- | --- | --- |
| Title | public/impact-prelude.mp3 | [Impact Prelude](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Impact%20Prelude.mp3) | USUAN1100617 |
| Day service | public/backbay-lounge.mp3 | [Backbay Lounge](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Backbay%20Lounge.mp3) | USUAN1700068 |
| Night | public/i-knew-a-guy.mp3 | [I Knew a Guy](https://incompetech.com/music/royalty-free/mp3-royaltyfree/I%20Knew%20a%20Guy.mp3) | USUAN1100199 |
| Story | public/long-note-one.mp3 | [Long Note One](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Long%20Note%20One.mp3) | USUAN1100418 |
| Cinematics | public/darkest-child.mp3 | [Darkest Child](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Darkest%20Child.mp3) | USUAN1100783 |
| Combat | public/the-complex.mp3 | [The Complex](https://incompetech.com/music/royalty-free/mp3-royaltyfree/The%20Complex.mp3) | USUAN1300025 |

## 2026-12-20 soundtrack swap

Developer-picked replacements, downloaded 2026-12-20 from incompetech.com, unmodified, by [Kevin MacLeod](https://incompetech.com/music/royalty-free/licenses/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). They supersede the 2026-12-18 cues above, whose files stay on disk for provenance. Story was changed later the same day, first to Life of Riley (public/life-of-riley.mp3, since unused) and then to Evening, because Ethernight Club felt too dark. src/jukebox.ts credits each track once.

| Cue | File | Original | ISRC |
| --- | --- | --- | --- |
| Title | public/scp-x7x.mp3 | [SCP-x7x (6th Floor)](https://incompetech.com/music/royalty-free/mp3-royaltyfree/SCP-x7x.mp3) | USUAN2000013 |
| Day service | public/bummin-on-tremelo.mp3 | [Bummin on Tremelo](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Bummin%20on%20Tremelo.mp3) | USUAN1700032 |
| Night | public/miami-viceroy.mp3 | [Miami Viceroy](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Miami%20Viceroy.mp3) | USUAN1700019 |
| Story | public/evening.mp3 | [Evening](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Evening.mp3) | USUAN2300002 |
| Cinematics | public/ethernight-club.mp3 | [Ethernight Club](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Ethernight%20Club.mp3) | USUAN2100002 |
| Combat | public/mistake-the-getaway.mp3 | [Mistake the Getaway](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Mistake%20the%20Getaway.mp3) | USUAN1100699 |

Shop wares (src/wares.ts): 24 original procedural Three.js props (breads, safes, monitors, laundry gear, furniture) sold by the four back-road keepers. No external media.

NPC voice clips (public/voices/*.ogg, index.json): generated locally by `npm run voices` with Qwen3-TTS (Apache-2.0): one VoiceDesign reference take per character (tools/voices/refs, from tools/voices/voices.json) cloned by the Base model for every line. Mono 16 kbps Opus, one file per line named by content hash. Not yet generated in this repository until the command is run and the output committed.

## 2026-12-20 restaurant feedback

Original procedural banknotes, Employee of the Day sign and gold ingredient rings in src/serviceFeedback.ts. Tray contents reuse pantry meshes. Web Audio sale chords and pickup pops in src/ambience.ts use the effects slider. Booth chatter reuses existing NPC lines. No new external media.

## 2026-12-20 city and props

61 Kenney GLBs (about 2 MB total) under public/models, catalogued in src/catalog.ts. All four kits ship their original Creative Commons Zero notices alongside the models. Runtime uses local files only. No character meshes were imported.

- [Furniture Kit 2.0](https://kenney.nl/assets/furniture-kit) supplies furnishings, appliances, lamps, stairs, chairs and props.
- [Food Kit 2.0](https://kenney.nl/assets/food-kit) supplies baked goods, condiments, dishes, fish and wares. Keep Textures/colormap.png relative to these files.
- [Nature Kit 2.1](https://kenney.nl/assets/nature-kit) supplies oak, pine, cactus and rock. The first three archives came from [atelier-packs, packs-2](https://github.com/WaviestSun/atelier-packs/releases/tag/packs-2) and matched its published SHA-256 values.
- [Car Kit 3.1](https://kenney.nl/assets/car-kit) supplies five curbside vehicles from [this mirror](https://github.com/Arslan12216775/kenney_car-kit/tree/153591d606970058a4d0e44aeadf435c2d3f89ed). Drive-through service alternates the sedan, hatchback and taxi with the custom car. Drivers remain 2D.

## 2026-12-20 — Staircases, tunnel clearance and Kenney replacements

Added 30 more CC0 GLBs from the same Furniture Kit and Food Kit archives for appliances, electronics, seating, lighting, pantry items, wares, cookware and table settings. The original stair asset stays on disk but is no longer loaded. The catalog now loads 90 GLBs.

## 2026-12-20 voice references

Regenerated local Qwen VoiceDesign FLACs in tools/voices/refs for Glen Ribbit, Chad Chomp, Sean Prawn, Elliott Eel, Paul Paperjam, Neil Moon, Terry Toast, Gail Mail and Marge Hedge using revised descriptions in tools/voices/voices.json.

## 2026-12-22 visual pass

No downloaded media. New runtime-generated art: trees, shrubs, flowers and grass (src/foliage.ts), staple ingredients (src/food3d.ts), parked vehicles (src/vehicles.ts), menu boards, neon, clock and wall lettering (src/decor.ts), lamp glows (src/glow.ts). The Kenney tree, parked car, bread, cheese, rock, can, cup, ketchup, mustard and salt GLBs replaced here stay on disk and in the catalog loader.

Also generated at runtime: interior finishes, framed pictures and boards (src/rooms.ts), drive-through lettering, payphone and certificate art, street lamps. No downloaded media.

## 2026-12-22 visual pass 3

No downloaded media. src/furniture.ts builds the furnishings at runtime with its own wood and linen textures. The Kenney furniture GLBs it replaces are no longer loaded but remain in public/models.

## 2026-12-22 framed artwork
ImageGen sheets public/gallery-0.png through gallery-6.png supply 51 prints. See src/rooms.ts for cell assignments. LEASE uses Gregory beneath the all-seeing eye.

## 2026-12-22 district exhibits
ImageGen public/exhibits.png is a 4 by 3 sheet with ten exhibits in location order, then Glen on air and a lily pond. Glen also uses the sunset from gallery-5.

## 2026-12-22 worldbuilding

public/golden-gregory.png was supplied by the developer for the Golden Gregory secret (falls back to a gilded gregory-full.png if missing). public/golden-gregory.jpg is unused. All new props are procedural geometry and canvas text; photos reuse existing cutouts.

## Dialogue portraits

`public/portraits/sheet-01.webp` to `sheet-10.webp` (full-size PNGs kept in `tools/portraits/originals/`), 58 speakers, generated with ChatGPT from `tools/portraits/PROMPT.md`. In public/portraits/, checked in the browser.

- `public/favicon.png`: 256px cut-out of Gregory from the original `sheet-07.png`.

## Compression

Art named .png above now ships as .webp (except favicon.png and gregory.png). Music ships at 128 kbps. Image masters in tools/originals/ and tools/portraits/originals/ belong in Git; music masters there are ignored.
