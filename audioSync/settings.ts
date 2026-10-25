/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 watchthelight
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { OptionType } from "@utils/types";

import { Panel } from "./Panel";

export type Mode = "off" | "stream" | "local";

export const settings = definePluginSettings({
    panel: {
        type: OptionType.COMPONENT,
        component: Panel
    },
    mode: {
        description: "Stream: you're watching a Go Live and your call partner sings along. Local: you play the music yourself, out through a virtual cable, and Go Live sends it.",
        type: OptionType.SELECT,
        options: [
            { label: "Off", value: "off", default: true },
            { label: "Stream (watching a Go Live)", value: "stream" },
            { label: "Local (my own player through a virtual cable)", value: "local" }
        ]
    },
    offsetMs: {
        description: "How far to hold the music back, in ms. Negative holds your partner's voice back instead (stream mode only).",
        type: OptionType.NUMBER,
        default: 0,
        hidden: true
    },
    cableDeviceId: {
        description: "Input device the player's audio arrives on (the virtual cable's output side)",
        type: OptionType.STRING,
        default: "",
        hidden: true
    },
    outputDeviceId: {
        description: "Where you listen (empty = system default)",
        type: OptionType.STRING,
        default: "",
        hidden: true
    }
});
