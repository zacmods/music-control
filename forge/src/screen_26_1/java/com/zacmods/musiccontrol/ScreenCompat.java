package com.zacmods.musiccontrol;

import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.screens.Screen;

/** Minecraft 26.1: screens are opened on Minecraft itself. */
final class ScreenCompat {
	private ScreenCompat() {
	}

	static void setScreen(Screen screen) {
		Minecraft.getInstance().setScreen(screen);
	}
}
