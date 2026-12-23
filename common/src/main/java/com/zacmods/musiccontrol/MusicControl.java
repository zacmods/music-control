package com.zacmods.musiccontrol;

import java.nio.file.Path;
import java.util.function.BiConsumer;
import java.util.function.Consumer;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.mojang.brigadier.builder.LiteralArgumentBuilder;

import net.minecraft.ChatFormatting;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.components.AbstractWidget;
import net.minecraft.client.gui.components.OptionsList;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;

import com.zacmods.musiccontrol.config.ModConfig;
import com.zacmods.musiccontrol.gui.MainScreen;
import com.zacmods.musiccontrol.play.MusicController;
import com.zacmods.musiccontrol.track.Track;
import com.zacmods.musiccontrol.track.TrackCatalog;

/**
 * The mod's shared start-up code. Each loader (Fabric, NeoForge, Forge) has a small class that calls
 * {@link #init}, calls {@link #clientTick} at the end of every client tick, and registers
 * {@link #command} as a client-side command.
 */
public final class MusicControl {
	public static final String MOD_ID = "zacs_music_control";
	public static final Logger LOGGER = LoggerFactory.getLogger("Zac's Music Control");

	private static Path configDir;
	private static Consumer<Screen> screenOpener;
	private static BiConsumer<OptionsList, AbstractWidget> wideAdder;
	private static boolean openScreenNextTick;

	private MusicControl() {
	}

	public static Identifier id(String path) {
		return Identifier.fromNamespaceAndPath(MOD_ID, path);
	}

	/** The loader's config folder; set by {@link #init}. */
	public static Path configDir() {
		return configDir;
	}

	/**
	 * @param openScreen how to show a screen. Minecraft 26.1 does this with {@code Minecraft.setScreen},
	 *                   26.2 and later with {@code Minecraft.gui.setScreen}, so the loader passes in the
	 *                   call that exists in the version it was built for.
	 * @param addWide    how to add a full-width button or text box to a settings list. 26.2 and later
	 *                   have {@code OptionsList.addBig} for this; in 26.1 it only takes options.
	 */
	public static void init(Path loaderConfigDir, Consumer<Screen> openScreen, BiConsumer<OptionsList, AbstractWidget> addWide) {
		configDir = loaderConfigDir;
		screenOpener = openScreen;
		wideAdder = addWide;
		ModConfig.load();
		LOGGER.info("Zac's Music Control ready: {} songs available", TrackCatalog.TRACKS.size());
	}

	/** Shows a screen (or closes the current one when given null). */
	public static void openScreen(Screen screen) {
		screenOpener.accept(screen);
	}

	/** Adds a full-width button or text box as its own row of a settings list. */
	public static void addWide(OptionsList list, AbstractWidget widget) {
		wideAdder.accept(list, widget);
	}

	/** Chat closes itself after a command runs, so the settings screen opens on the following tick. */
	public static void clientTick(Minecraft client) {
		if (openScreenNextTick) {
			openScreenNextTick = false;
			openScreen(new MainScreen(null));
		}
	}

	/**
	 * The {@code /music} command. Each loader has its own command source type, so the loader passes
	 * in how to show a feedback message to the player.
	 */
	public static <S> LiteralArgumentBuilder<S> command(BiConsumer<S, Component> feedback) {
		return LiteralArgumentBuilder.<S>literal("music")
				.executes(context -> {
					openScreenNextTick = true;
					return 1;
				})
				.then(LiteralArgumentBuilder.<S>literal("skip").executes(context -> {
					MusicController.skip();
					feedback.accept(context.getSource(), Component.literal("Skipping to another song…"));
					return 1;
				}))
				.then(LiteralArgumentBuilder.<S>literal("now").executes(context -> {
					Track track = MusicController.currentTrack();
					feedback.accept(context.getSource(), track == null
							? Component.literal("Nothing from Zac's Music Control is playing right now.")
							: Component.literal("Now playing: ").append(Component.literal(track.name()).withStyle(ChatFormatting.AQUA))
									.append(Component.literal(" — " + track.composer()).withStyle(ChatFormatting.GRAY)));
					return 1;
				}))
				.then(LiteralArgumentBuilder.<S>literal("c418").executes(context -> {
					ModConfig.get().onlyC418();
					ModConfig.save();
					MusicController.settingsChanged();
					feedback.accept(context.getSource(), Component.literal("Only C418 songs are turned on now."));
					return 1;
				}))
				.then(LiteralArgumentBuilder.<S>literal("on").executes(context -> {
					ModConfig.get().enabled = true;
					ModConfig.save();
					MusicController.settingsChanged();
					feedback.accept(context.getSource(), Component.literal("Zac's Music Control is on."));
					return 1;
				}))
				.then(LiteralArgumentBuilder.<S>literal("off").executes(context -> {
					ModConfig.get().enabled = false;
					ModConfig.save();
					feedback.accept(context.getSource(), Component.literal("Zac's Music Control is off; vanilla music is back."));
					return 1;
				}));
	}
}
