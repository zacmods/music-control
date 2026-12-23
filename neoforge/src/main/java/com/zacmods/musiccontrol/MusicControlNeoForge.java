package com.zacmods.musiccontrol;

import net.minecraft.client.Minecraft;

import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.ModContainer;
import net.neoforged.fml.common.Mod;
import net.neoforged.fml.loading.FMLPaths;
import net.neoforged.neoforge.client.event.ClientTickEvent;
import net.neoforged.neoforge.client.event.RegisterClientCommandsEvent;
import net.neoforged.neoforge.client.gui.IConfigScreenFactory;
import net.neoforged.neoforge.common.NeoForge;

import com.zacmods.musiccontrol.gui.MainScreen;

/** NeoForge start-up: hooks the shared code into NeoForge. Only loaded on the client. */
@Mod(value = MusicControl.MOD_ID, dist = Dist.CLIENT)
public class MusicControlNeoForge {
	public MusicControlNeoForge(IEventBus modBus, ModContainer container) {
		MusicControl.init(FMLPaths.CONFIGDIR.get(), screen -> Minecraft.getInstance().gui.setScreen(screen),
				(list, widget) -> list.addBig(widget));

		NeoForge.EVENT_BUS.addListener((ClientTickEvent.Post event) -> MusicControl.clientTick(Minecraft.getInstance()));
		NeoForge.EVENT_BUS.addListener((RegisterClientCommandsEvent event) -> event.getDispatcher().register(
				MusicControl.command((source, message) -> source.sendSuccess(() -> message, false))));

		// The "Config" button in NeoForge's mod list opens the same settings screen as /music.
		container.registerExtensionPoint(IConfigScreenFactory.class, (modContainer, parent) -> new MainScreen(parent));
	}
}
