package com.zacmods.musiccontrol;

import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.components.AbstractWidget;
import net.minecraft.client.gui.components.OptionsList;
import net.minecraft.client.gui.screens.Screen;

/** Minecraft 26.1: screens are opened on Minecraft itself, and OptionsList.addBig only takes options. */
final class ScreenCompat {
	private ScreenCompat() {
	}

	static void setScreen(Screen screen) {
		Minecraft.getInstance().setScreen(screen);
	}

	/** A row with the widget on the left and nothing on the right, stretched to the full row width. */
	static void addWide(OptionsList list, AbstractWidget widget) {
		widget.setWidth(310);
		list.addSmall(widget, null);
	}
}
