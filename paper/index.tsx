/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 watchthelight
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { ApplicationCommandInputType, sendBotMessage } from "@api/Commands";
import definePlugin from "@utils/types";

import { setMode, togglePaper } from "./mode";
import { applyStyles, removeStyles, settings } from "./settings";

export default definePlugin({
    name: "Paper",
    description: "One switch for a black on white Discord with nothing extra to draw, and a list of plugins to switch off while it is on",
    authors: [{ name: "watchthelight", id: 697169405422862417n }],
    tags: ["Appearance", "Utility"],
    dependencies: ["Turbo", "UserSettingsAPI", "CommandsAPI"],
    settings,

    toolboxActions: {
        "Toggle Paper mode": togglePaper
    },

    commands: [{
        name: "paper",
        description: "Turn Paper mode on or off",
        inputType: ApplicationCommandInputType.BUILT_IN,
        execute: (_, ctx) => {
            togglePaper();
            sendBotMessage(ctx.channel.id, { content: `Paper mode is ${settings.store.paperMode ? "on" : "off"}.` });
        }
    }],

    start() {
        // `started` is only set after start() returns, so call setMode directly rather than through the listener
        if (settings.store.paperMode !== !!settings.store.saved) setMode(settings.store.paperMode);
        applyStyles();
    },

    stop() {
        // switching the plugin off ends Paper mode, otherwise the ticked plugins would stay off with nothing to bring them back
        if (settings.store.paperMode) {
            settings.store.paperMode = false;
            setMode(false);
        }
        removeStyles();
    }
});
