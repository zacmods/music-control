// @ts-check
// Zac's Music Control for Minecraft Bedrock: you choose which songs play and when.
//
// How it works: the add-on's resource pack silences vanilla background music in this world, and this script
// queues songs for each player instead (with silent tracks as the gaps between songs), following the rules set in
// the menu (/musicmenu).

import {
	system,
	world,
	CommandPermissionLevel,
	CustomCommandStatus,
	GameMode,
	Player,
	PlayerPermissionLevel,
} from "@minecraft/server";
import { ActionFormData, ModalFormData, FormCancelationReason } from "@minecraft/server-ui";

import { TRACKS } from "./tracks.js";

const SETTINGS_KEY = "musiccontrol:settings";
const TICKS_PER_SECOND = 20;

/** Gap between songs, in seconds. */
const GAPS = {
	constant: { label: "2-5 seconds", min: 2, max: 5 },
	frequent: { label: "1-2 minutes", min: 60, max: 120 },
	relaxed: { label: "3-6 minutes", min: 180, max: 360 },
	vanilla: { label: "10-20 minutes (vanilla)", min: 600, max: 1200 },
};
const GAP_ORDER = ["constant", "frequent", "relaxed", "vanilla"];

const UNDERWATER = ["any", "only", "never"];
const WEATHER = ["any", "clear", "rain", "thunder"];
const TIME = ["any", "day", "night"];
const HEIGHT = ["any", "surface", "underground"];

// ---------------------------------------------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------------------------------------------

/**
 * @typedef {{ on: boolean, survival: boolean, creative: boolean, adventure: boolean, spectator: boolean,
 *   overworld: boolean, nether: boolean, end: boolean, biomes: string, underwater: string, weather: string,
 *   time: string, height: string }} Rule
 * @typedef {{ version: number, enabled: boolean, gap: string, switchToFit: boolean, rules: Record<string, Rule> }} Settings
 */

/** Bumped when saved settings need upgrading. 2: 26.70's Ice Caves play the Sulfur Caves songs. */
const SETTINGS_VERSION = 2;

/** @param {typeof TRACKS[number]} track @returns {Rule} */
function defaultRule(track) {
	return {
		on: track.composer === "C418",
		survival: true,
		creative: true,
		adventure: true,
		spectator: true,
		overworld: track.dim === "overworld",
		nether: track.dim === "nether",
		end: track.dim === "end",
		biomes: track.biomes.join(", "),
		underwater: track.underwater,
		weather: "any",
		time: "any",
		height: "any",
	};
}

/** @returns {Settings} */
function defaultSettings() {
	/** @type {Record<string, Rule>} */
	const rules = {};
	for (const track of TRACKS) rules[track.id] = defaultRule(track);
	return { version: SETTINGS_VERSION, enabled: true, gap: "relaxed", switchToFit: true, rules };
}

/** @type {Settings | undefined} */
let cachedSettings;

/** @returns {Settings} */
function settings() {
	if (cachedSettings) return cachedSettings;
	const fresh = defaultSettings();
	try {
		const raw = world.getDynamicProperty(SETTINGS_KEY);
		if (typeof raw === "string") {
			const saved = JSON.parse(raw);
			fresh.enabled = saved.enabled !== false;
			if (saved.gap in GAPS) fresh.gap = saved.gap;
			fresh.switchToFit = saved.switchToFit !== false;
			for (const track of TRACKS) {
				const s = saved.rules && saved.rules[track.id];
				if (s) fresh.rules[track.id] = Object.assign(defaultRule(track), s);
			}
			if (!(saved.version >= 2)) addIceCaves(fresh);
		}
	} catch (e) {
		console.warn("[Zac's Music Control] Couldn't read settings, using defaults: " + e);
	}
	cachedSettings = fresh;
	return fresh;
}

/**
 * Settings saved before 26.70 keep their old biome lists, so songs that play in the Sulfur Caves would stay silent
 * in the new Ice Caves (vanilla plays the same songs in both). Adds ice_caves next to sulfur_caves.
 * @param {Settings} config
 */
function addIceCaves(config) {
	for (const rule of Object.values(config.rules)) {
		const biomes = rule.biomes.split(",").map((b) => b.trim().toLowerCase());
		const has = (/** @type {string} */ id) => biomes.includes(id) || biomes.includes("minecraft:" + id);
		if (has("sulfur_caves") && !has("ice_caves")) rule.biomes = rule.biomes.trim() + ", ice_caves";
	}
}

function saveSettings() {
	world.setDynamicProperty(SETTINGS_KEY, JSON.stringify(settings()));
	for (const state of playerStates.values()) state.signature = ""; // re-check every player's songs
}

// ---------------------------------------------------------------------------------------------------------------
// Situation
// ---------------------------------------------------------------------------------------------------------------

/** @type {Record<string, string>} dimension id -> weather */
const weatherByDimension = {};
world.afterEvents.weatherChange.subscribe((event) => {
	weatherByDimension[event.dimension] = String(event.newWeather).toLowerCase();
});

/**
 * @typedef {{ mode: string, dim: string, biome: string, underwater: boolean, weather: string, day: boolean,
 *   underground: boolean }} Situation
 */

/** @param {Player} player @returns {Situation} */
function situation(player) {
	const dimId = player.dimension.id;
	const dim = dimId === "minecraft:nether" ? "nether" : dimId === "minecraft:the_end" ? "end" : dimId === "minecraft:overworld" ? "overworld" : "other";

	let biome = "";
	try {
		biome = player.dimension.getBiome(player.location).id;
	} catch (e) {
		// Biome not available (chunk loading); treat as unknown.
	}

	let underground = false;
	if (dim === "overworld") {
		try {
			const top = player.dimension.getTopmostBlock({ x: player.location.x, z: player.location.z });
			underground = !!top && top.location.y > player.location.y + 4 && player.location.y < 60;
		} catch (e) {
			// Unloaded; leave as surface.
		}
	}

	const time = world.getTimeOfDay();
	let mode = "survival";
	const gm = player.getGameMode();
	if (gm === GameMode.Creative) mode = "creative";
	else if (gm === GameMode.Adventure) mode = "adventure";
	else if (gm === GameMode.Spectator) mode = "spectator";

	return {
		mode,
		dim,
		biome,
		underwater: player.isInWater,
		weather: weatherByDimension[dimId] || "clear",
		day: time < 12500 || time > 23500,
		underground,
	};
}

/** @param {Rule} rule @param {Situation} s */
function matches(rule, s) {
	if (!rule.on) return false;
	if (!(/** @type {any} */ (rule)[s.mode])) return false;
	if (s.dim === "other" ? !(rule.overworld && rule.nether && rule.end) : !(/** @type {any} */ (rule)[s.dim])) return false;
	if (!biomeMatches(rule.biomes, s.biome)) return false;
	if (rule.underwater === "only" && !s.underwater) return false;
	if (rule.underwater === "never" && s.underwater) return false;
	if (rule.weather === "clear" && s.weather !== "clear") return false;
	if (rule.weather === "rain" && s.weather !== "rain") return false;
	if (rule.weather === "thunder" && s.weather !== "thunder") return false;
	if (rule.time === "day" && !s.day) return false;
	if (rule.time === "night" && s.day) return false;
	if (rule.height === "surface" && s.underground) return false;
	if (rule.height === "underground" && !s.underground) return false;
	return true;
}

/** Blank = any biome. Comma-separated; "*" works at either end ("*ocean", "snowy_*"). */
function biomeMatches(/** @type {string} */ list, /** @type {string} */ biomeId) {
	const wanted = list.split(",").map((b) => b.trim().toLowerCase()).filter((b) => b.length > 0);
	if (wanted.length === 0) return true;
	if (!biomeId) return false;
	const full = biomeId.toLowerCase();
	const path = full.includes(":") ? full.substring(full.indexOf(":") + 1) : full;
	for (const entry of wanted) {
		const target = entry.includes(":") ? full : path;
		const starStart = entry.startsWith("*");
		const starEnd = entry.length > 1 && entry.endsWith("*");
		const core = entry.substring(starStart ? 1 : 0, entry.length - (starEnd ? 1 : 0));
		if (starStart && starEnd ? target.includes(core) : starStart ? target.endsWith(core) : starEnd ? target.startsWith(core) : target === core) {
			return true;
		}
	}
	return false;
}

// ---------------------------------------------------------------------------------------------------------------
// Playback
// ---------------------------------------------------------------------------------------------------------------

/**
 * Bedrock can queue music for a player but doesn't say when a song ends, so the add-on keeps a few songs (with
 * silent gap tracks between them) queued ahead, and tops the queue up before it could run out.
 *
 * @typedef {{ signature: string, pending: string, pendingSince: number, active: boolean, queuedUntil: number,
 *   recent: string[], lastDim: string, startAt: number, queued: string[] }} PlayerState
 */

/** @type {Map<string, PlayerState>} */
const playerStates = new Map();

const QUEUE_AHEAD_SECONDS = 20 * 60;
const TOP_UP_BELOW_SECONDS = 10 * 60;
const MAX_SONGS_PER_TOP_UP = 6;
const SETTLE_TICKS = 5 * TICKS_PER_SECOND; // a new situation must last this long before songs change (biome borders)

/** @param {Player} player */
function stateOf(player) {
	let state = playerStates.get(player.id);
	if (!state) {
		state = { signature: "", pending: "", pendingSince: 0, active: false, queuedUntil: 0, recent: [], lastDim: "", startAt: system.currentTick + 5 * TICKS_PER_SECOND, queued: [] };
		playerStates.set(player.id, state);
	}
	return state;
}

/** @param {Situation} s */
function candidates(s) {
	const rules = settings().rules;
	return TRACKS.filter((t) => matches(rules[t.id], s));
}

/** @param {PlayerState} state @param {typeof TRACKS} list */
function pick(state, list) {
	let fresh = list.filter((t) => !state.recent.includes(t.id));
	if (fresh.length === 0) {
		fresh = list.filter((t) => t.id !== state.recent[state.recent.length - 1]);
		if (fresh.length === 0) fresh = list;
	}
	const chosen = fresh[Math.floor(Math.random() * fresh.length)];
	state.recent.push(chosen.id);
	const memory = Math.max(1, Math.min(8, Math.floor(list.length / 2)));
	while (state.recent.length > memory) state.recent.shift();
	return chosen;
}

/**
 * Queues silence of about the given length, built from 60/15/5-second silent tracks.
 * @param {Player} player @param {number} seconds @param {boolean} first true to start it now (replacing the queue)
 * @returns {number} seconds actually queued
 */
function queueSilence(player, seconds, first) {
	let left = Math.max(5, Math.round(seconds / 5) * 5);
	let queued = 0;
	for (const chunk of [60, 15, 5]) {
		while (left >= chunk) {
			const id = "musiccontrol.silence." + chunk;
			if (first) {
				player.playMusic(id, { fade: 1, volume: 1 });
				first = false;
			} else {
				player.queueMusic(id, { volume: 1 });
			}
			left -= chunk;
			queued += chunk;
		}
	}
	return queued;
}

function randomGapSeconds() {
	const gap = GAPS[/** @type {keyof typeof GAPS} */ (settings().gap)] || GAPS.relaxed;
	return gap.min + Math.random() * (gap.max - gap.min);
}

/**
 * Starts fresh: an opening gap, then songs. Lengths are rough, so they're under-counted on purpose: the queue gets
 * topped up early rather than ever running dry.
 * @param {Player} player @param {PlayerState} state @param {typeof TRACKS} list @param {number} openingGapSeconds
 */
function startQueue(player, state, list, openingGapSeconds) {
	player.stopMusic();
	state.queued = [];
	const now = system.currentTick;
	let seconds = queueSilence(player, openingGapSeconds, true);
	seconds += fillQueue(player, state, list, QUEUE_AHEAD_SECONDS - seconds, false);
	state.queuedUntil = now + seconds * TICKS_PER_SECOND;
	state.active = true;
}

/**
 * Appends songs (each after a gap) until roughly the given number of seconds is queued.
 * @param {Player} player @param {PlayerState} state @param {typeof TRACKS} list @param {number} seconds
 * @param {boolean} gapFirst
 */
function fillQueue(player, state, list, seconds, gapFirst) {
	let queued = 0;
	for (let i = 0; i < MAX_SONGS_PER_TOP_UP && queued < seconds; i++) {
		if (gapFirst || i > 0) queued += queueSilence(player, randomGapSeconds(), false);
		const track = pick(state, list);
		player.queueMusic("musiccontrol.track." + track.id, { volume: 1 });
		queued += track.length * 0.75; // under-count on purpose
		state.queued.push(track.id);
	}
	// Remember only the last few: older ones have long finished playing.
	while (state.queued.length > 6) state.queued.shift();
	return queued;
}

/** @param {Player} player */
function tickPlayer(player) {
	const state = stateOf(player);
	const now = system.currentTick;
	const config = settings();

	if (!config.enabled) {
		if (state.active) {
			player.stopMusic();
			state.active = false;
		}
		state.signature = "off";
		return;
	}

	if (now < state.startAt) return;

	const s = situation(player);
	const list = candidates(s);
	const signature = list.map((t) => t.id).join(",");

	if (signature !== state.signature) {
		// Changing dimension takes effect at once; anything else (like crossing a biome border) has to last a moment.
		const settled = state.pending === signature && now - state.pendingSince >= SETTLE_TICKS;
		const immediate = state.signature === "" || s.dim !== state.lastDim;
		if (state.pending !== signature) {
			state.pending = signature;
			state.pendingSince = now;
		}

		if (immediate || settled) {
			state.signature = signature;
			state.lastDim = s.dim;
			if (list.length === 0) {
				if (state.active) player.stopMusic();
				state.active = false;
			} else if (!state.active) {
				startQueue(player, state, list, Math.min(10, randomGapSeconds()));
			} else if (config.switchToFit && state.queued.some((id) => !list.some((t) => t.id === id))) {
				// Something already queued no longer fits here (e.g. a Nether song after leaving the Nether): start over.
				// If everything queued still fits, keep playing; new songs simply join future picks.
				startQueue(player, state, list, 3);
			}
			return;
		}
	}

	state.lastDim = s.dim;

	if (state.active && list.length > 0 && state.queuedUntil - now < TOP_UP_BELOW_SECONDS * TICKS_PER_SECOND) {
		state.queuedUntil += fillQueue(player, state, list, QUEUE_AHEAD_SECONDS, true) * TICKS_PER_SECOND;
	}
}

system.runInterval(() => {
	for (const player of world.getPlayers()) {
		try {
			tickPlayer(player);
		} catch (e) {
			console.warn("[Zac's Music Control] " + e);
		}
	}
}, TICKS_PER_SECOND);

world.afterEvents.playerLeave.subscribe((event) => playerStates.delete(event.playerId));

/** Skip to another song (after a short pause). @param {Player} player */
function skip(player) {
	const state = stateOf(player);
	const list = candidates(situation(player));
	if (list.length === 0) {
		player.sendMessage("§7No song fits right now.");
		return;
	}
	state.signature = list.map((t) => t.id).join(",");
	startQueue(player, state, list, 2);
}

/** @param {Player} player @param {typeof TRACKS[number]} track */
function playNow(player, track) {
	const state = stateOf(player);
	player.stopMusic();
	player.playMusic("musiccontrol.track." + track.id, { fade: 1, volume: 1 });
	state.recent.push(track.id);
	state.queued = [track.id];
	const list = candidates(situation(player));
	let seconds = track.length * 0.75;
	if (list.length > 0) seconds += fillQueue(player, state, list, QUEUE_AHEAD_SECONDS, true);
	state.queuedUntil = system.currentTick + seconds * TICKS_PER_SECOND;
	state.active = true;
	state.signature = list.map((t) => t.id).join(",");
}

// ---------------------------------------------------------------------------------------------------------------
// Menus
// ---------------------------------------------------------------------------------------------------------------

/**
 * Shows a form, retrying while the player still has chat open (forms can't open over it).
 * @template T @param {Player} player @param {{ show(p: Player): Promise<T & { canceled: boolean, cancelationReason?: FormCancelationReason }> }} form
 * @returns {Promise<T & { canceled: boolean } | undefined>}
 */
async function show(player, form) {
	for (let attempt = 0; attempt < 40; attempt++) {
		const response = await form.show(player);
		if (response.canceled && response.cancelationReason === FormCancelationReason.UserBusy) {
			await new Promise((resolve) => system.runTimeout(() => resolve(undefined), 5));
			continue;
		}
		return response;
	}
	return undefined;
}

const onOff = (/** @type {boolean} */ value) => (value ? "§aON§r" : "§cOFF§r");

// Who can change the settings. They're saved per world and apply to everyone in it, so on a shared world only
// operators can change them. Anyone playing alone can, so single player works as before.
const SKIP_LABEL = "Skip this song";
const NO_PERMISSION = "§7Only operators can change the music settings on this world.";

/** @param {Player} player */
function isOperator(player) {
	try {
		return player.playerPermissionLevel === PlayerPermissionLevel.Operator
			|| player.commandPermissionLevel >= CommandPermissionLevel.GameDirectors;
	} catch {
		return false;
	}
}

/** @param {Player} player */
function canEditSettings(player) {
	return isOperator(player) || world.getAllPlayers().length <= 1;
}

/** The menu for players who can't change the settings: they can still skip their own song. @param {Player} player */
async function viewerMenu(player) {
	const config = settings();
	const count = TRACKS.filter((t) => config.rules[t.id].on).length;
	const form = new ActionFormData()
		.title("Zac's Music Control")
		.body("Music: " + onOff(config.enabled) + "\n" + count + " of " + TRACKS.length + " songs on\n\nOnly operators can change the music settings on this world.")
		.button(SKIP_LABEL)
		.button("Close");
	const response = await show(player, form);
	if (response && !response.canceled && response.selection === 0) skip(player);
}

/** @param {Player} player */
async function mainMenu(player) {
	if (!canEditSettings(player)) {
		await viewerMenu(player);
		return;
	}
	const config = settings();
	const count = TRACKS.filter((t) => config.rules[t.id].on).length;
	const buttons = [
		["Music: " + onOff(config.enabled), () => { config.enabled = !config.enabled; saveSettings(); return true; }],
		["Songs and conditions...\n§8" + count + " of " + TRACKS.length + " songs on", () => songList(player).then(() => true)],
		["Gap between songs\n§8" + GAPS[/** @type {keyof typeof GAPS} */ (config.gap)].label, () => {
			config.gap = GAP_ORDER[(GAP_ORDER.indexOf(config.gap) + 1) % GAP_ORDER.length];
			saveSettings();
			return true;
		}],
		["Change song to fit: " + onOff(config.switchToFit) + "\n§8Switch songs when you go somewhere they don't fit", () => {
			config.switchToFit = !config.switchToFit;
			saveSettings();
			return true;
		}],
		["Only C418\n§8Turn on every C418 song, turn off the rest", () => { for (const t of TRACKS) config.rules[t.id].on = t.composer === "C418"; saveSettings(); return true; }],
		["Turn all songs on", () => { for (const t of TRACKS) config.rules[t.id].on = true; saveSettings(); return true; }],
		["Turn all songs off", () => { for (const t of TRACKS) config.rules[t.id].on = false; saveSettings(); return true; }],
		["Any song, anywhere\n§8Remove every song's conditions", () => {
			for (const t of TRACKS) {
				const on = config.rules[t.id].on;
				config.rules[t.id] = Object.assign(defaultRule(t), {
					on, overworld: true, nether: true, end: true, biomes: "", underwater: "any",
				});
			}
			saveSettings();
			return true;
		}],
		[SKIP_LABEL, () => { skip(player); return false; }],
		["Reset everything\n§8Back to the defaults", () => { cachedSettings = defaultSettings(); saveSettings(); return true; }],
	];

	const form = new ActionFormData().title("Zac's Music Control").body("Choose which songs play and when.");
	for (const [label] of buttons) form.button(/** @type {string} */ (label));

	const response = await show(player, form);
	if (!response || response.canceled || response.selection === undefined) return;

	const [label, action] = buttons[response.selection];
	if (label !== SKIP_LABEL && !canEditSettings(player)) {
		player.sendMessage(NO_PERMISSION);
		return;
	}
	if (await /** @type {() => boolean | Promise<boolean>} */ (action)()) await mainMenu(player);
}

/** @param {Player} player */
async function songList(player) {
	const config = settings();
	const form = new ActionFormData().title("Songs").body("Pick a song to turn it on or off and set when it plays.");
	for (const track of TRACKS) {
		form.button(track.name + "  " + onOff(config.rules[track.id].on) + "\n§8" + track.composer + " · " + summary(config.rules[track.id]));
	}

	const response = await show(player, form);
	if (!response || response.canceled || response.selection === undefined) return;

	await songSettings(player, TRACKS[response.selection]);
	await songList(player);
}

/** Short description of when a song plays. @param {Rule} rule */
function summary(rule) {
	const dims = [rule.overworld && "Overworld", rule.nether && "Nether", rule.end && "End"].filter(Boolean);
	const parts = [dims.length === 3 ? "All dimensions" : dims.length === 0 ? "No dimension!" : dims.join("/")];
	if (!(rule.survival && rule.creative && rule.adventure && rule.spectator)) {
		const modes = [rule.survival && "Surv", rule.creative && "Crea", rule.adventure && "Adv", rule.spectator && "Spec"].filter(Boolean);
		parts.push(modes.length ? modes.join("/") : "No modes!");
	}
	const biomes = rule.biomes.split(",").map((b) => b.trim()).filter((b) => b);
	if (biomes.length) parts.push(biomes.length === 1 ? biomes[0] : biomes.length + " biomes");
	if (rule.underwater !== "any") parts.push(rule.underwater === "only" ? "underwater" : "dry");
	if (rule.weather !== "any") parts.push(rule.weather);
	if (rule.time !== "any") parts.push(rule.time);
	if (rule.height !== "any") parts.push(rule.height);
	return parts.join(", ");
}

/** @param {Player} player @param {typeof TRACKS[number]} track */
async function songSettings(player, track) {
	const config = settings();
	const rule = config.rules[track.id];
	const form = new ModalFormData()
		.title(track.name + " - " + track.composer)
		.toggle("This song is on", { defaultValue: rule.on })
		.toggle("Survival (and Hardcore)", { defaultValue: rule.survival })
		.toggle("Creative", { defaultValue: rule.creative })
		.toggle("Adventure", { defaultValue: rule.adventure })
		.toggle("Spectator", { defaultValue: rule.spectator })
		.toggle("Overworld", { defaultValue: rule.overworld })
		.toggle("Nether", { defaultValue: rule.nether })
		.toggle("The End", { defaultValue: rule.end })
		.dropdown("Underwater", ["Either", "Only underwater", "Never underwater"], { defaultValueIndex: UNDERWATER.indexOf(rule.underwater) })
		.dropdown("Weather", ["Any", "Clear", "Rain", "Thunder"], { defaultValueIndex: WEATHER.indexOf(rule.weather) })
		.dropdown("Time", ["Any", "Day", "Night"], { defaultValueIndex: TIME.indexOf(rule.time) })
		.dropdown("Where", ["Anywhere", "Surface", "Underground"], { defaultValueIndex: HEIGHT.indexOf(rule.height) })
		.textField("Biomes (comma-separated, blank = any biome). * is a wildcard: *ocean, snowy_*", "e.g. cherry_grove, desert", { defaultValue: rule.biomes })
		.toggle("Play this song now", { defaultValue: false })
		.toggle("Reset this song to its defaults", { defaultValue: false })
		.submitButton("Save");

	const response = await show(player, form);
	if (!response || response.canceled || !response.formValues) return;

	if (!canEditSettings(player)) {
		player.sendMessage(NO_PERMISSION);
		return;
	}
	const v = response.formValues;
	if (v[14] === true) {
		config.rules[track.id] = Object.assign(defaultRule(track), { on: rule.on });
	} else {
		Object.assign(rule, {
			on: !!v[0], survival: !!v[1], creative: !!v[2], adventure: !!v[3], spectator: !!v[4],
			overworld: !!v[5], nether: !!v[6], end: !!v[7],
			underwater: UNDERWATER[Number(v[8])] || "any",
			weather: WEATHER[Number(v[9])] || "any",
			time: TIME[Number(v[10])] || "any",
			height: HEIGHT[Number(v[11])] || "any",
			biomes: String(v[12] ?? ""),
		});
	}
	saveSettings();

	if (v[13] === true) playNow(player, track);
}

// ---------------------------------------------------------------------------------------------------------------
// Commands: /musicmenu and /musicskip
// ---------------------------------------------------------------------------------------------------------------

system.beforeEvents.startup.subscribe((event) => {
	event.customCommandRegistry.registerCommand(
		{ name: "musiccontrol:musicmenu", description: "Open Zac's Music Control: choose which songs play and when", permissionLevel: CommandPermissionLevel.Any, cheatsRequired: false },
		(origin) => {
			const player = origin.sourceEntity;
			if (!(player instanceof Player)) return { status: CustomCommandStatus.Failure, message: "Only a player can open the menu." };
			system.run(() => { mainMenu(player).catch((e) => console.warn("[Zac's Music Control] " + e)); });
			return { status: CustomCommandStatus.Success };
		},
	);
	event.customCommandRegistry.registerCommand(
		{ name: "musiccontrol:musicskip", description: "Zac's Music Control: skip to another song", permissionLevel: CommandPermissionLevel.Any, cheatsRequired: false },
		(origin) => {
			const player = origin.sourceEntity;
			if (!(player instanceof Player)) return { status: CustomCommandStatus.Failure, message: "Only a player can skip." };
			system.run(() => skip(player));
			return { status: CustomCommandStatus.Success };
		},
	);
});
