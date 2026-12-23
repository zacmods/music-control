package com.zacmods.musiccontrol;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.command.v2.ClientCommandRegistrationCallback;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.fabricmc.loader.api.FabricLoader;

import net.minecraft.client.Minecraft;

/** Fabric start-up: hooks the shared code into Fabric API. */
public class MusicControlFabric implements ClientModInitializer {
	@Override
	public void onInitializeClient() {
		MusicControl.init(FabricLoader.getInstance().getConfigDir(), screen -> Minecraft.getInstance().gui.setScreen(screen),
				(list, widget) -> list.addBig(widget));
		ClientTickEvents.END_CLIENT_TICK.register(MusicControl::clientTick);
		ClientCommandRegistrationCallback.EVENT.register((dispatcher, buildContext) ->
				dispatcher.register(MusicControl.command((source, message) -> source.sendFeedback(message))));
	}
}
