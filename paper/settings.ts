/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 watchthelight
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { disableStyle, enableStyle } from "@api/Styles";
import { OptionType } from "@utils/types";

import { LiteList } from "./LiteList";
import { onPaperModeChange } from "./mode";
import fastScrollStyle from "./styles/fastscroll.css?managed";
import hideMembersStyle from "./styles/hidemembers.css?managed";
import paperStyle from "./styles/paper.css?managed";

// What Paper changed, so turning it off puts back exactly that and nothing else.
export interface SavedState {
    themes: string[];
    compact: boolean | null;
    plugins: string[];
}

// Ticked by default: the plugins that cost the most memory or keep working in the background.
export const DEFAULT_LITE = ["MessageLogger", "ShikiCodeblocks", "ReviewDB", "Translate", "LatexMath"];

export const settings = definePluginSettings({
    paperMode: {
        type: OptionType.BOOLEAN,
        description: "Paper mode: black on white, no decoration, and the plugins ticked below switched off",
        default: false,
        // fires on every write to the store, so the toggle, the toolbox entry and /paper share one path
        onChange: (v: boolean) => onPaperModeChange(v)
    },
    hideMemberList: {
        type: OptionType.BOOLEAN,
        description: "Hide the member list while Paper mode is on",
        default: true,
        onChange: () => applyStyles()
    },
    fastScroll: {
        type: OptionType.BOOLEAN,
        description: "Experimental: skip drawing messages that are off screen (content-visibility). Can make the list jump while scrolling",
        default: false,
        onChange: () => applyStyles()
    },
    keepThemes: {
        type: OptionType.STRING,
        description: "Themes that stay on in Paper mode, comma separated file names. Every other theme is switched off until Paper mode ends",
        default: "EmojiReplace.theme.css"
    },
    litePlugins: {
        type: OptionType.CUSTOM,
        default: DEFAULT_LITE as string[]
    },
    saved: {
        type: OptionType.CUSTOM,
        default: null as SavedState | null
    },
    liteList: {
        type: OptionType.COMPONENT,
        component: LiteList
    }
});

export function applyStyles() {
    const on = settings.store.paperMode;
    on ? enableStyle(paperStyle) : disableStyle(paperStyle);
    on && settings.store.hideMemberList ? enableStyle(hideMembersStyle) : disableStyle(hideMembersStyle);
    on && settings.store.fastScroll ? enableStyle(fastScrollStyle) : disableStyle(fastScrollStyle);
}

export function removeStyles() {
    disableStyle(paperStyle);
    disableStyle(hideMembersStyle);
    disableStyle(fastScrollStyle);
}
