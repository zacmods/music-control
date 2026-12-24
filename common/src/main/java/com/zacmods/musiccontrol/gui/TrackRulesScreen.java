package com.zacmods.musiccontrol.gui;

import net.minecraft.ChatFormatting;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.components.EditBox;
import net.minecraft.network.chat.Component;
import net.minecraft.client.gui.screens.options.OptionsSubScreen;

import com.zacmods.musiccontrol.config.Height;
import com.zacmods.musiccontrol.config.ModConfig;
import com.zacmods.musiccontrol.config.TimeOfDay;
import com.zacmods.musiccontrol.config.TrackRule;
import com.zacmods.musiccontrol.config.Underwater;
import com.zacmods.musiccontrol.config.Weather;
import com.zacmods.musiccontrol.config.Where;
import com.zacmods.musiccontrol.play.MusicController;
import com.zacmods.musiccontrol.track.Track;

/** All the conditions for one song. A song plays only when every condition here is met. */
public class TrackRulesScreen extends OptionsSubScreen {
	private final TrackListScreen songList;
	private final Track track;

	public TrackRulesScreen(TrackListScreen songList, Track track) {
		super(songList, Minecraft.getInstance().options, Component.literal(track.name() + " — " + track.composer()));
		this.songList = songList;
		this.track = track;
	}

	@Override
	protected void addOptions() {
		if (this.list == null) {
			return;
		}

		ModConfig config = ModConfig.get();
		TrackRule rule = config.rule(track);

		this.list.addSmall(
				Widgets.toggle("zacs_music_control.rule.enabled", rule.enabled, v -> rule.enabled = v),
				Widgets.cycle("zacs_music_control.rule.where", Where.class, rule.where, v -> rule.where = v));

		this.list.addSmall(Widgets.header(this.font, Component.translatable("zacs_music_control.rule.header.modes")), null);
		this.list.addSmall(
				Widgets.toggle("zacs_music_control.rule.survival", rule.survival, v -> rule.survival = v),
				Widgets.toggle("zacs_music_control.rule.creative", rule.creative, v -> rule.creative = v));
		this.list.addSmall(
				Widgets.toggle("zacs_music_control.rule.adventure", rule.adventure, v -> rule.adventure = v),
				Widgets.toggle("zacs_music_control.rule.spectator", rule.spectator, v -> rule.spectator = v));

		this.list.addSmall(Widgets.header(this.font, Component.translatable("zacs_music_control.rule.header.dimensions")), null);
		this.list.addSmall(
				Widgets.toggle("zacs_music_control.rule.overworld", rule.overworld, v -> rule.overworld = v),
				Widgets.toggle("zacs_music_control.rule.nether", rule.nether, v -> rule.nether = v));
		this.list.addSmall(
				Widgets.toggle("zacs_music_control.rule.end", rule.end, v -> rule.end = v),
				Widgets.toggle("zacs_music_control.rule.other", "zacs_music_control.rule.other.tooltip", rule.otherDimensions,
						v -> rule.otherDimensions = v));

		this.list.addSmall(Widgets.header(this.font, Component.translatable("zacs_music_control.rule.header.situation")), null);
		this.list.addSmall(
				Widgets.cycle("zacs_music_control.rule.underwater", Underwater.class, rule.underwater, v -> rule.underwater = v),
				Widgets.cycle("zacs_music_control.rule.weather", Weather.class, rule.weather, v -> rule.weather = v));
		this.list.addSmall(
				Widgets.cycle("zacs_music_control.rule.time", TimeOfDay.class, rule.time, v -> rule.time = v),
				Widgets.cycle("zacs_music_control.rule.height", Height.class, rule.height, v -> rule.height = v));

		this.list.addSmall(Widgets.header(this.font, Component.translatable("zacs_music_control.rule.header.biomes")), null);
		EditBox biomes = new EditBox(this.font, 310, 20, Component.translatable("zacs_music_control.rule.header.biomes"));
		biomes.setMaxLength(2000);
		biomes.setValue(rule.biomes);
		biomes.setHint(Component.translatable("zacs_music_control.rule.biomes.hint").withStyle(ChatFormatting.DARK_GRAY));
		biomes.setResponder(text -> rule.biomes = text);
		this.list.addSmall(biomes, null);

		this.list.addSmall(Widgets.header(this.font, Component.translatable("zacs_music_control.rule.header.actions")), null);
		this.list.addSmall(
				Widgets.button(Component.translatable("zacs_music_control.rule.play_now"),
						Component.translatable("zacs_music_control.rule.play_now.tooltip"), () -> MusicController.playNow(track)),
				Widgets.button(Component.translatable("zacs_music_control.rule.reset"), () -> {
					config.resetTrack(track);
					ModConfig.save();
					this.minecraft.setScreen(new TrackRulesScreen(this.songList, this.track));
				}));
	}

	@Override
	public void onClose() {
		if (this.list != null) {
			this.list.applyUnsavedChanges();
		}

		// Open a fresh song list so the summary next to this song is up to date.
		this.minecraft.setScreen(new TrackListScreen(this.songList.parentScreen()));
	}

	@Override
	public void removed() {
		super.removed();
		ModConfig.save();
		MusicController.settingsChanged();
	}
}
