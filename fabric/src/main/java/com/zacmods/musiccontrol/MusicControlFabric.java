package com.zacmods.musiccontrol;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.command.v2.ClientCommandRegistrationCallback;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.fabricmc.loader.api.FabricLoader;

/** Fabric start-up: hooks the shared code into Fabric API. */
public class MusicControlFabric implements ClientModInitializer {
	@Override
	public void onInitializeClient() {
		MusicControl.init(FabricLoader.getInstance().getConfigDir());
		ClientTickEvents.END_CLIENT_TICK.register(MusicControl::clientTick);
		ClientCommandRegistrationCallback.EVENT.register((dispatcher, buildContext) ->
				dispatcher.register(MusicControl.command((source, message) -> source.sendFeedback(message))));
	}
}
