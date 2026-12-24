package com.zacmods.musiccontrol.track;

import net.minecraft.resources.ResourceLocation;

import com.zacmods.musiccontrol.MusicControl;
import com.zacmods.musiccontrol.config.Dim;
import com.zacmods.musiccontrol.config.Underwater;
import com.zacmods.musiccontrol.config.Where;

/**
 * One background-music track. Each has its own sound event in this mod's sounds.json
 * ({@code musiccontrol:track.<id>}) that points at the vanilla file, so one exact song can be played.
 */
public record Track(String id, String name, String composer, Where defaultWhere, Dim defaultDim,
		Underwater defaultUnderwater, String defaultBiomes) {
	public ResourceLocation eventId() {
		return MusicControl.id("track." + id);
	}

	public boolean isC418() {
		return "C418".equals(composer);
	}
}
