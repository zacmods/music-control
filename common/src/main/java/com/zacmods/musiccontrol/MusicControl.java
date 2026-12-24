package com.zacmods.musiccontrol;

import java.nio.file.Path;
import java.util.function.BiConsumer;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.mojang.brigadier.builder.LiteralArgumentBuilder;

import net.minecraft.ChatFormatting;
import net.minecraft.client.Minecraft;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;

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
	private static boolean openScreenNextTick;

	private MusicControl() {
	}

	public static ResourceLocation id(String path) {
		return ResourceLocation.fromNamespaceAndPath(MOD_ID, path);
	}

	/** The loader's config folder; set by {@link #init}. */
	public static Path configDir() {
		return configDir;
	}

	public static void init(Path loaderConfigDir) {
		configDir = loaderConfigDir;
		ModConfig.load();
		LOGGER.info("Zac's Music Control ready: {} songs available", TrackCatalog.TRACKS.size());
	}

	/** Chat closes itself after a command runs, so the settings screen opens on the following tick. */
	public static void clientTick(Minecraft client) {
		if (openScreenNextTick) {
			openScreenNextTick = false;
			client.setScreen(new MainScreen(null));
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
