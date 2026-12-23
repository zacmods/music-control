# Zac's Music Control

A mod that lets you choose exactly which Minecraft songs play and when. It comes for **Fabric** and **NeoForge** (Minecraft 26.4) and for **Forge** (Minecraft 26.1, 26.2, 26.3 and 26.4, one jar each).

- Turn any of the game's 70 background songs on or off, one by one.
- Give each song its own conditions: title screen or in a world, game mode, dimension, biome, underwater, weather, day/night, surface/underground.
- **Only C418** button: one click turns on every C418 song and turns off the rest.
- Title-screen songs (Mutation, Moog City 2, Beginning 2, Floating Trees, …) and creative songs (Biome Fest, Aria Math, Taswell, …) play in **survival** out of the box.
- Choose the gap between songs (2–5 seconds up to vanilla's 10–20 minutes).
- Works with the vanilla Music volume slider and the "Now Playing" toast.

The mod contains no music files. It plays the songs already in your copy of Minecraft (or whatever a resource pack replaced them with).

---

## 1. Turn this folder into a working `.jar` (free, about 10 minutes)

GitHub will compile the mod for you on its servers. You don't need to install Java or anything else.

1. Sign in at [github.com](https://github.com) (a free account is fine).
2. Click **+** (top right) → **New repository**. Name it `music-control`, leave everything else as is, click **Create repository**.
3. On the new page, click **uploading an existing file**. Drag **everything inside** this folder into the box (not the folder itself) and click **Commit changes**.
4. Make sure the build file came along: open the repository's main page and check that a folder named **`.github`** is listed. Some computers hide folders that start with a dot, so it may have been skipped. If it's missing:
   - Click **Add file → Create new file**.
   - Type `.github/workflows/build.yml` as the name (the slashes create the folders).
   - Open `.github/workflows/build.yml` from this folder in a text editor, copy all of it, paste it in, and click **Commit changes**.
5. Click the **Actions** tab. A run called **build** starts by itself (if it asks, click **I understand my workflows, go ahead and enable them**, then open **build** → **Run workflow**). Wait for the green check mark, about 3–5 minutes.
6. Click the finished run, scroll to **Artifacts**, and download the one for your mod loader: **zacs-music-control-fabric** or **zacs-music-control-neoforge**, or for Forge the one for your Minecraft version, such as **zacs-music-control-forge-26.1**. Unzip it to get the jar, for example `zacs-music-control-fabric-1.0.0+26.4.jar` or `zacs-music-control-forge-1.0.0+26.1.jar`.

If the run shows a red X, click it, open the **build** step, and copy the error text. That tells you (or whoever helps you) exactly what to fix.

## 2. Add it to your CurseForge profile

1. In the CurseForge app, open your profile: **Minecraft 26.4** for Fabric or NeoForge, or **Minecraft 26.1–26.4** for Forge.
2. On **Fabric**: make sure **Fabric API** is installed. It's required, and you can add it from the CurseForge app. Optional but recommended: install **Mod Menu**, which adds a settings button for this mod.
3. On **NeoForge** or **Forge**: nothing else is needed. The loader's own mod list has the settings button. On Forge, use the jar whose name ends in your Minecraft version (`+26.1` works on 26.1, 26.1.1 and 26.1.2; `+26.4` works on 26.4 and 26.4.1).
4. Open the profile's folder from its **⋮** menu, then put the jar for your loader in the `mods` folder.
5. Launch the game.

## 3. Use it

**Open the settings** from the mod list (Fabric with Mod Menu: Mods → Zac's Music Control → Configure; NeoForge and Forge: Mods → Zac's Music Control → Config), or type `/music` in chat while in a world.

On Minecraft 26.1 the song list has 65 songs instead of 70: Paula Ruiz's five songs arrived in 26.2.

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

Settings are saved in `config/zacs_music_control.json` inside the profile folder.

## Defaults

Out of the box each song keeps its vanilla home, with two changes you asked for:

| Songs | Default conditions |
|---|---|
| Title-screen songs (C418 menu tracks, Paula Ruiz's Chaos Cubed tracks) | Title screen **and** any Overworld game mode |
| Creative songs | Overworld, **any** game mode including survival |
| Regular Overworld songs | Overworld, any game mode |
| Biome-specific songs (Ancestry, Crescent Dunes, Stand Tall, …) | Only in the biomes where vanilla plays them |
| Nether songs | Nether (Lena Raine's three in their own Nether biomes) |
| The End, Boss, Alpha | The End |
| Axolotl, Dragon Fish, Shuniji | Underwater |

## For developers

- The project is split into three folders: `common` has almost all the code and assets, and `fabric` and `neoforge` each hold only that loader's start-up class and mod info (`fabric.mod.json`, `neoforge.mods.toml`). The layout follows the [MultiLoader Template](https://github.com/jaredlll08/MultiLoader-Template).
- `./gradlew build` produces `fabric/build/libs/zacs-music-control-fabric-<version>.jar` and `neoforge/build/libs/zacs-music-control-neoforge-<version>.jar` (needs JDK 25).
- `./gradlew :fabric:runClient` or `./gradlew :neoforge:runClient` starts a test game with the mod.
- **Forge** is a separate Gradle build in the `forge` folder, so ForgeGradle never shares a build with Loom and ModDevGradle. It compiles the same `common` code. Build it with `./gradlew -p forge build -Pforge_target=26.1` (or `26.2`, `26.3`, `26.4`; default `26.4`), which produces `forge/build/libs/zacs-music-control-forge-1.0.0+<target>.jar`; `./gradlew -p forge runClient -Pforge_target=…` starts a test game.
  - Each target's Minecraft and Forge versions are in `forge/versions/<target>.properties`.
  - The only code that differs between versions is in `forge/src/screen_26_1` and `forge/src/screen_26_2`: how a screen is opened (26.1: `Minecraft.setScreen`; 26.2 and later: `Minecraft.gui.setScreen`) and how a full-width button is added to a settings list (`OptionsList.addBig` takes buttons only since 26.2). Fabric and NeoForge pass their own versions of these calls to `MusicControl.init`.
  - Forge uses its own mixin config, `zacs_music_control.forge.mixins.json`, because Forge's Mixin 0.8.7 rejects the `JAVA_25` compatibility level in the shared one.
- The song list (`TrackCatalog.java`) and `assets/zacs_music_control/sounds.json` were generated from Minecraft 26.3's `sounds.json`. Each song gets its own sound event (`zacs_music_control:track.<id>`) so one exact song can be played.
- Mixins: `MusicManager.tick` and `MusicManager.startPlaying` are intercepted; the vanilla music manager runs normally whenever the mod is off or (with the *Vanilla music* fallback) nothing fits.

## Minecraft versions

Each jar works with one Minecraft version (and that version's hotfixes, like 26.4.1). The jar name starts with the loader and ends in the version it's for, for example `zacs-music-control-neoforge-1.0.0+26.3.jar`. Branches from 26.1 on build both a Fabric and a NeoForge jar; the 1.21 branches build only a Fabric jar (named `zacs-music-control-1.0.0+…jar`).

| Minecraft | Branch | Loaders | Jar name ends in |
|---|---|---|---|
| 26.4 | `main` | Fabric, NeoForge | `+26.4.jar` |
| 26.3 | `26.3` | Fabric, NeoForge | `+26.3.jar` |
| 26.2 | `26.2` | Fabric, NeoForge | `+26.2.jar` |
| 26.1 (also 26.1.1, 26.1.2) | `26.1` | Fabric; NeoForge on 26.1.2 only | `+26.1.jar` |
| 1.21.11 | `1.21.11` | Fabric | `+1.21.11.jar` |
| 1.21.10 | `1.21.10` | Fabric | `+1.21.10.jar` |
| 1.21.9 | `1.21.9` | Fabric | `+1.21.9.jar` |
| 1.21.8 (also 1.21.6, 1.21.7) | `1.21.8` | Fabric | `+1.21.8.jar` |

To build an older version, run the build on that version's branch (Actions tab → pick the branch, for example `26.3`), or check it out and run `./gradlew build`.

When the next Minecraft version comes out, first copy `main` to a branch named after the current version (for example `26.4`), then update `main` to the new version. Players on older versions can keep using the older files on CurseForge.
