package com.zacmods.musiccontrol;

import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.components.AbstractWidget;
import net.minecraft.client.gui.components.OptionsList;
import net.minecraft.client.gui.screens.Screen;

/** Minecraft 26.2 and later: screens are opened through Minecraft.gui. */
final class ScreenCompat {
	private ScreenCompat() {
	}

	static void setScreen(Screen screen) {
		Minecraft.getInstance().gui.setScreen(screen);
	}

	static void addWide(OptionsList list, AbstractWidget widget) {
		list.addBig(widget);
	}
}
