package com.zacmods.musiccontrol.gui;

import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.client.gui.screens.options.OptionsSubScreen;
import net.minecraft.client.gui.components.Button;
import net.minecraft.network.chat.Component;

import com.zacmods.musiccontrol.config.Fallback;
import com.zacmods.musiccontrol.config.GapPreset;
import com.zacmods.musiccontrol.config.ModConfig;
import com.zacmods.musiccontrol.play.MusicController;

/** Zac's Music Control's main settings screen. */
public class MainScreen extends OptionsSubScreen {
	private final Screen parent;

	public MainScreen(Screen parent) {
		super(parent, Minecraft.getInstance().options, Component.translatable("zacs_music_control.title"));
		this.parent = parent;
	}

	@Override
	protected void addOptions() {
		if (this.list == null) {
			return;
		}

		ModConfig config = ModConfig.get();

		this.list.addSmall(
				Widgets.toggle("zacs_music_control.option.enabled", "zacs_music_control.option.enabled.tooltip", config.enabled, v -> {
					config.enabled = v;
					MusicController.settingsChanged();
				}),
				Widgets.toggle("zacs_music_control.option.switch", "zacs_music_control.option.switch.tooltip", config.switchWhenSituationChanges,
						v -> config.switchWhenSituationChanges = v));
		this.list.addSmall(
				Widgets.cycle("zacs_music_control.option.gap", GapPreset.class, config.gap, v -> config.gap = v),
				Widgets.cycle("zacs_music_control.option.fallback", Fallback.class, config.fallback, v -> config.fallback = v));

		this.list.addSmall(Widgets.header(this.font, Component.translatable("zacs_music_control.header.songs")), null);
		Button songs = Widgets.button(Component.translatable("zacs_music_control.button.songs"),
				() -> this.minecraft.setScreen(new TrackListScreen(this)));
		songs.setWidth(310);
		this.list.addSmall(songs, null);

		this.list.addSmall(Widgets.header(this.font, Component.translatable("zacs_music_control.header.presets")), null);
		this.list.addSmall(
				Widgets.button(Component.translatable("zacs_music_control.button.c418"),
						Component.translatable("zacs_music_control.button.c418.tooltip"), () -> {
							config.onlyC418();
							applied();
						}),
				Widgets.button(Component.translatable("zacs_music_control.button.all_on"),
						Component.translatable("zacs_music_control.button.all_on.tooltip"), () -> {
							config.setAllEnabled(true);
							applied();
						}));
		this.list.addSmall(
				Widgets.button(Component.translatable("zacs_music_control.button.everywhere"),
						Component.translatable("zacs_music_control.button.everywhere.tooltip"), () -> {
							config.playEverywhere();
							applied();
						}),
				Widgets.button(Component.translatable("zacs_music_control.button.reset_all"),
						Component.translatable("zacs_music_control.button.reset_all.tooltip"), () -> {
							config.resetAll();
							applied();
							this.minecraft.setScreen(new MainScreen(this.parent));
						}));

		this.list.addSmall(Widgets.header(this.font, Component.translatable("zacs_music_control.header.now")), null);
		this.list.addSmall(
				Widgets.button(Component.translatable("zacs_music_control.button.skip"), MusicController::skip),
				null);
	}

	private void applied() {
		ModConfig.save();
		MusicController.settingsChanged();
	}

	@Override
	public void removed() {
		super.removed();
		ModConfig.save();
		MusicController.settingsChanged();
	}
}
