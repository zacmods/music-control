package com.zacmods.musiccontrol.mixin;

import net.minecraft.client.resources.sounds.SoundInstance;
import net.minecraft.client.sounds.MusicManager;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.gen.Accessor;

@Mixin(MusicManager.class)
public interface MusicManagerAccessor {
	@Accessor("currentMusic")
	SoundInstance zacs_music_control$getCurrentMusic();

	@Accessor("currentMusic")
	void zacs_music_control$setCurrentMusic(SoundInstance instance);

	@Accessor("toastShown")
	void zacs_music_control$setToastShown(boolean shown);
}
