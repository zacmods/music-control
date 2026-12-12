# Zac's Music Control

Choose exactly which Minecraft songs play and when. It comes in two versions:

| Edition | What it is | Made for | Folder |
|---|---|---|---|
| **Java** | Fabric mod (`.jar`) | Minecraft Java 26.4 | `src/` and the Gradle files at the top |
| **Bedrock** | Add-on (`.mcaddon`) plus an optional **Only C418** pack (`.mcpack`) | Minecraft Bedrock 26.70 | `bedrock/` |

Neither version contains music files. They play the songs already in your copy of Minecraft (or whatever a resource pack replaced them with).

---

# Java Edition (Fabric mod)

- Turn any of the game's 70 background songs on or off, one by one.
- Give each song its own conditions: title screen or in a world, game mode, dimension, biome, underwater, weather, day/night, surface/underground.
- **Only C418** button: one click turns on every C418 song and turns off the rest.
- Title-screen songs (Mutation, Moog City 2, Beginning 2, Floating Trees, …) and creative songs (Biome Fest, Aria Math, Taswell, …) play in **survival** out of the box.
- Choose the gap between songs (2–5 seconds up to vanilla's 10–20 minutes).
- Works with the vanilla Music volume slider and the "Now Playing" toast.

## 1. Get the `.jar`

GitHub builds the mod every time something changes.

1. Open the repository's **Actions** tab and click **build** on the left.
2. Click the newest run with a green check mark on the branch for your Minecraft version (see [Versions](#versions)). To build one yourself, click **Run workflow**, pick the branch, and wait about 3–5 minutes.
3. Scroll to **Artifacts** and download **zacs-music-control-jar**. Unzip it to get `zacs-music-control-1.0.0+26.4.jar`.

If a run shows a red X, click it, open the **build** step, and copy the error text. That tells you (or whoever helps you) exactly what to fix.

## 2. Add it to your Modrinth instance

1. In the Modrinth app, open your **Minecraft 26.4 Fabric** instance.
2. Make sure **Fabric API** is installed (Content → search "Fabric API" → Install). It's required.
3. Optional but recommended: install **Mod Menu**, which adds a settings button for this mod.
4. Drag `zacs-music-control-1.0.0+26.4.jar` onto the instance's content list, or click the **⋮** menu → **Open folder** → put the jar in the `mods` folder.
5. Launch the game.

## 3. Use it

**Open the settings** with Mod Menu (Mods → Zac's Music Control → Configure), or type `/music` in chat while in a world.

- **Choose Songs and Conditions…** lists every song grouped by composer. The left button turns a song on/off. The right button shows when it plays; click it to change the conditions.
- A song plays only when **all** of its conditions match. Leave the biome box blank for "any biome". Biome names look like `cherry_grove`, `desert`, `deep_dark`; `*` works at either end (`*ocean`, `snowy_*`).
- **Play Now** (inside a song's conditions) plays that song immediately so you can hear it.
- **If Nothing Fits**: *Silence* (default) never plays a song you turned off; *Vanilla music* lets the normal game music fill the gaps.
- **Change Song to Fit**: fades out a song that stops matching (for example, you left the Nether) and picks one that fits.

Chat commands:

| Command | What it does |
|---|---|
| `/music` | Open the settings |
| `/music skip` | Fade out this song and play another |
| `/music now` | Show what's playing |
| `/music c418` | Only C418 songs |
| `/music off` / `/music on` | Hand music back to vanilla / take control again |

Settings are saved in `config/zacs_music_control.json` inside the instance folder.

### Defaults

Out of the box each song keeps its vanilla home, with two changes:

| Songs | Default conditions |
|---|---|
| Title-screen songs (C418 menu tracks, Paula Ruiz's Chaos Cubed tracks) | Title screen **and** any Overworld game mode |
| Creative songs | Overworld, **any** game mode including survival |
| Regular Overworld songs | Overworld, any game mode |
| Biome-specific songs (Ancestry, Crescent Dunes, Stand Tall, …) | Only in the biomes where vanilla plays them |
| Nether songs | Nether (Lena Raine's three in their own Nether biomes) |
| The End, Boss, Alpha | The End |
| Axolotl, Dragon Fish, Shuniji | Underwater |

---

# Bedrock Edition (add-on)

Two separate downloads:

- **`Zacs_Music_Control.mcaddon`**: the full add-on, with a menu to turn each song on or off and set when it plays. It works per world.
- **`Zacs_Music_Control_-_Only_C418.mcpack`**: a plain resource pack that makes every situation play only C418's music (title-screen and creative songs included in survival). It has no menu and needs no add-on, so you can turn it on for all your worlds.

Use one or the other.

## 1. Get the files

1. Open the repository's **Actions** tab and click **bedrock** on the left.
2. Click the newest run with a green check mark, scroll to **Artifacts**, and download **zacs-music-control-bedrock**.
3. Unzip it to get the `.mcaddon` and the `.mcpack`.

## 2. Install

1. Open the file on the device that runs Minecraft (double-click on Windows, or "Open with Minecraft" on phones and tablets). Minecraft imports it.
2. **Add-on:** edit (or create) a world → **Behavior Packs** → activate **Zac's Music Control**. Its resource pack is added automatically. No experimental toggles are needed.
3. **Only C418 pack:** Settings → **Global Resources** → activate **Zac's Music Control: Only C418** (or activate it under a single world's Resource Packs).

To update, import the new file. If a world still runs the old version, deactivate the add-on in that world's Behavior Packs and activate it again.

## 3. Use the add-on

Type **`/musicmenu`** in chat to open the menu, and **`/musicskip`** to skip to another song. Cheats don't need to be on.

- **Songs and conditions…** lists every song. Pick one to turn it on or off and set when it plays: game modes, dimensions, underwater, weather, day/night, surface/underground and biomes. Biome names are Bedrock's, for example `cherry_grove`, `mesa`, `hell` (Nether Wastes), `soulsand_valley`. `*` works at either end.
- **Gap between songs**: 2–5 seconds, 1–2 minutes, 3–6 minutes (default) or vanilla's 10–20 minutes.
- **Change song to fit**: when you go somewhere the queued songs don't fit (for example, out of the Nether), it starts over with songs that do.
- **Only C418**, **Turn all songs on/off**, **Any song, anywhere** (removes every song's conditions) and **Reset everything**.

Out of the box only C418's songs are on, and every song keeps its vanilla home (dimension, biomes, underwater). Settings are saved in the world and apply to everyone in it. In multiplayer only operators can change them; everyone can skip their own song. The add-on only works inside a world: title-screen music stays vanilla.

---

# Versions

Each Java jar works with one Minecraft version (and that version's hotfixes, like 26.4.1). The jar name ends in the version it's for.

| Edition | Minecraft | Where | File |
|---|---|---|---|
| Java | 26.4 | `main` branch | `zacs-music-control-1.0.0+26.4.jar` |
| Java | 26.3 | `26.3` branch | `zacs-music-control-1.0.0+26.3.jar` |
| Bedrock | 26.70 and newer | `main` branch, `bedrock/` | add-on 1.1.0 |
| Bedrock | before 26.70 | the first commit that added `bedrock/` | add-on 1.0.0 |

To build the 26.3 jar, run the **build** workflow on the `26.3` branch (Actions tab → pick the branch), or check it out and run `./gradlew build`.

When the next Java version comes out, first copy `main` to a branch named after the current version (for example `26.4`), then update `main` to the new version. Players on older versions can keep using the older files on CurseForge/Modrinth.

# For developers

**Java**

- `./gradlew build` produces `build/libs/zacs-music-control-<version>.jar` (needs JDK 25).
- The song list (`TrackCatalog.java`) and `assets/zacs_music_control/sounds.json` were generated from Minecraft 26.3's `sounds.json`. Each song gets its own sound event (`zacs_music_control:track.<id>`) so one exact song can be played.
- Mixins: `MusicManager.tick` and `MusicManager.startPlaying` are intercepted; the vanilla music manager runs normally whenever the mod is off or (with the *Vanilla music* fallback) nothing fits.
- The **build** workflow builds the jar; **Boot test** starts a real server and client with the mod and fails on crashes or mixin errors. Both skip changes that only touch `bedrock/`.

**Bedrock**

- `bedrock/package.sh` packs `bedrock/` into the `.mcaddon` and `.mcpack` (in `bedrock/dist/`). The **bedrock** workflow does the same on GitHub after checking every JSON file and type-checking the scripts against the script API versions named in the behavior pack's manifest.
- `behavior_pack/scripts/main.js` does the work: the resource pack silences every vanilla music key except the title screen (`resource_pack/sounds/music_definitions.json`), and the script queues songs for each player with silent tracks as the gaps between them.
- `behavior_pack/scripts/tracks.js` and the `musiccontrol.track.*` events in `resource_pack/sounds/sound_definitions.json` were generated from Mojang's vanilla resource pack for Bedrock 26.70 ([Mojang/bedrock-samples](https://github.com/Mojang/bedrock-samples), tag `v1.26.70.3`). Biome lists follow the biomes' music keys; Ice Caves use the Sulfur Caves songs.
- Updating to a new Bedrock version:
  1. Compare that version's `music_definitions.json` and `sound_definitions.json` in bedrock-samples with the last one. New music keys must be silenced in `music_definitions.json`; new songs go in `tracks.js` and `sound_definitions.json`; new biomes go in the biome lists of the songs vanilla plays there (and, so saved settings get them too, in an upgrade step like `addIceCaves` in `main.js`). Check `only_c418/sounds/sound_definitions.json` covers every vanilla `music.*` event.
  2. Set `min_engine_version` in all manifests, and the `@minecraft/server` / `@minecraft/server-ui` versions that ship with that game version (`npm view @minecraft/server versions`).
  3. Raise the pack `version` of anything that changed. The behavior pack's dependency on the resource pack must name the resource pack's new version.
