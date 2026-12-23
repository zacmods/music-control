package com.zacmods.musiccontrol;

import net.minecraft.client.Minecraft;

import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.client.ConfigScreenHandler;
import net.minecraftforge.client.event.RegisterClientCommandsEvent;
import net.minecraftforge.event.TickEvent;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.fml.javafmlmod.FMLJavaModLoadingContext;
import net.minecraftforge.fml.loading.FMLEnvironment;
import net.minecraftforge.fml.loading.FMLPaths;

import com.zacmods.musiccontrol.gui.MainScreen;

/** Forge start-up: hooks the shared code into Forge. Does nothing on a dedicated server. */
@Mod(MusicControl.MOD_ID)
public final class MusicControlForge {
	public MusicControlForge(FMLJavaModLoadingContext context) {
		if (FMLEnvironment.dist != Dist.CLIENT) {
			return;
		}

		MusicControl.init(FMLPaths.CONFIGDIR.get(), ScreenCompat::setScreen, ScreenCompat::addWide);

		TickEvent.ClientTickEvent.Post.BUS.addListener(event -> MusicControl.clientTick(Minecraft.getInstance()));
		RegisterClientCommandsEvent.BUS.addListener(event -> event.getDispatcher().register(
				MusicControl.command((source, message) -> source.sendSuccess(() -> message, false))));

		// The "Config" button in Forge's mod list opens the same settings screen as /music.
		context.registerExtensionPoint(ConfigScreenHandler.ConfigScreenFactory.class,
				() -> new ConfigScreenHandler.ConfigScreenFactory((minecraft, parent) -> new MainScreen(parent)));
	}
}
