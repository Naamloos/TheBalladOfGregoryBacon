# The Ballad of Gregory Bacon

[Play The Ballad of Gregory Bacon at slop.naamloos.dev](https://slop.naamloos.dev/)

## The story

Gregory Bacon promised you a management job at Gregory Bacon's Slopperia with housing. You wake up in a sleeping bag in the parking lot. That's the housing. You're also the entire staff.

By day, you run the counter, the grills and the drive-through. Someone wants pickles and a car battery for lunch. Luckily, you can move things with your mind. Whether you use that power to fill the order or launch a stool through the pickup window is up to you.

Gregory drops in to inspect the branch and decide whether you've earned a bonus or a fine. Leave your taxes unpaid long enough and an eagle from the IRS walks in with a briefcase. You can pay up or settle the bill with karate.

At night, you bag the last orders and deliver them around town on foot. Then it's back to the sleeping bag. Tomorrow, you're still the manager.

## Run locally

Use Node.js 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Append `?testing=1` for drag-to-look without pointer lock. For a production build run `npm run build`, then `npm run preview` to preview it locally.

## NPC voices

Characters speak through pre-generated Qwen3-TTS clips stored in `public/voices`. Without a clip a line falls back to your browser's own voice, so the game works before any clips exist. To (re)generate them you need a CUDA GPU, Python 3.10+ and [ffmpeg](https://ffmpeg.org) (`winget install Gyan.FFmpeg`):

```
npm run voices
```

The first run creates `tools/voices/.venv`, installs PyTorch and `qwen-tts`, downloads the VoiceDesign (1.7B) and Base (0.6B) models (about 6 GB) and voices every missing line. It can be interrupted and resumed. Useful flags: `-- --limit 12` for a quick test, `-- --speaker "Gregory Bacon"`, `-- --lines-only` to refresh `tools/voices/lines.json` only. Each character's voice is one VoiceDesign take (`tools/voices/refs`) that the Base model clones for all their lines. Descriptions live in `tools/voices/voices.json`; lines the extractor cannot see go in `tools/voices/extra-lines.json` (in dev the console lists them as `[voice] no clip`, and `voiceMisses()` prints them as JSON). Commit the resulting `public/voices` folder.

Stop any running voice generation before resetting a character. Run `npm run voices -- --reset-voice "Gregory Bacon"` with the exact speaker name. Once the new reference is saved, the command deletes that speaker's clips listed in the current dialogue manifest and refreshes the index. Listen to the printed FLAC path. Repeat the reset for another take or run `npm run voices -- --speaker "Gregory Bacon"` to regenerate just that character's lines.

## Campaign

Choose Campaign for the fourteen-day story. Existing Career saves resume the classic storyline. NEW replaces that slot after confirmation. Endless has a separate save.

Open the phone with P and punch with Z or X. Touch players have P, L and R buttons. Follow the compass and use E or USE empty-handed at a contact. Every campaign morning starts in story mode. Service starts after the assignment wraps up. Once open, orders continue if you leave the restaurant. Sleep at night to advance. The phone includes Messages, Tasks, Maps, Social, Bank and Market.

## First shift

Choose **Tutorial** to practice. **Tutorial and New Game replace an existing save after confirmation.** Choose Continue to resume instead. Progress autosaves in this browser on this origin. Switching ports or moving to another device gives you a different save.

1. Walk through the rear door. Read the ingredients on a ticket. Serve single ingredients raw.
2. Grab ingredients from the pantry and throw them onto either grill. Use the grill empty-handed to cook. Match the ingredients even if the meal looks suspicious.
3. Serve at the teal pickup counter or teal drive-through window. Restock at the fridge. The clock keeps running while you shop or review the shift.
4. At night, put finished meals on the red packing bench between the pantry islands. Carry each bag and follow the compass to the door. Sleep behind the restaurant to start tomorrow.

Gold rings mark missing ingredients. The prep tray beside the Employee of the Day board holds three items. Hold it and use E or USE on each ingredient, then on a grill. The bin returns tray contents to stock. The fridge recalls a lost tray. To edit a cooked meal, use it on its original grill.

Ring the pickup bell to invite an extra customer. Throw an order from a few steps away for $5 extra. After five sales, choose Close early in the shift report (M or SHIFT) and finish the remaining tickets.

## Rush bonuses

From 12:00 to 14:00, each starred order pays $5 extra for the featured ingredient. Adding it to an order that didn't request it earns no bonus.

From 18:00 to 20:00, every three consecutive correct orders earn $10 extra. Counter and drive-through orders count toward the same streak. A wrong raw handoff or expired ticket resets progress. Correcting a cooked meal keeps the streak. Both bonuses depend on when you serve the order.

## Controls

| Action | Desktop |
| --- | --- |
| Walk and look | WASD and mouse |
| Sprint, crouch, jump | Shift, C, Space |
| Grab or release | G |
| Throw, or karate when facing the waiting IRS agent empty-handed | F |
| Use | E or right click |
| Shift report | M |
| Annotate target | N |
| Pause | Esc |

On touchscreens use the left stick to move, drag on the right to look and open the overflow menu for secondary actions. Push the stick fully to sprint. Throw changes to Karate when you can fight the IRS agent. A successful combo clears the tax bill.

Notes are stored separately in IndexedDB. Export them as JSON to share feedback about a specific object.

## Development

The game uses TypeScript, Three.js and Rapier. See the [architecture](ARCHITECTURE.md), [roadmap](ROADMAP.md) and [development log](DEVLOG.md). Check the [asset register](ASSETS.md) before redistribution. Rights for some supplied audio remain unverified.
