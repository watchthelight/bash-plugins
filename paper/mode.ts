/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 watchthelight
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { showNotice } from "@api/Notices";
import { pluginRequiresRestart, plugins, startPlugin, stopPlugin } from "@api/PluginManager";
import { Settings } from "@api/Settings";
import { getUserSettingLazy } from "@api/UserSettings";
import { Logger } from "@utils/Logger";

import { applyStyles, SavedState, settings } from "./settings";

const logger = new Logger("Paper");
const compactSetting = getUserSettingLazy<boolean>("textAndImages", "messageDisplayCompact")!;

// Paper, its dependencies and the updater must never switch themselves off.
export const PROTECTED = new Set(["Paper", "Turbo", "BashPlugins"]);

export function isPaperRunning() {
    return !!plugins.Paper?.started;
}

// Returns true when a plugin with patches changed state, which only takes effect after a reload.
function setPluginEnabled(name: string, enabled: boolean): boolean {
    const p = plugins[name];
    if (!p || PROTECTED.has(name)) return false;
    Settings.plugins[name] ??= { enabled };
    Settings.plugins[name].enabled = enabled;

    if (pluginRequiresRestart(p)) return true;
    try {
        if (enabled && !p.started) startPlugin(p);
        else if (!enabled && p.started) stopPlugin(p);
    } catch (e) {
        logger.error(`could not ${enabled ? "start" : "stop"} ${name}`, e);
        return true;
    }
    return false;
}

function askReload(n: number) {
    showNotice(`Paper: ${n} plugin${n === 1 ? "" : "s"} switch over after a reload.`, "Reload", () => location.reload());
}

function enter() {
    if (settings.store.saved) return; // already in Paper mode, nothing to save twice

    const keep = new Set(settings.store.keepThemes.split(",").map(s => s.trim()).filter(Boolean));
    const saved: SavedState = {
        themes: [...Settings.enabledThemes],
        compact: compactSetting.getSetting() ?? null,
        plugins: []
    };

    let reloads = 0;
    for (const name of settings.store.litePlugins) {
        // settings.json keeps entries for plugins that are no longer installed; skip those
        if (!plugins[name] || !Settings.plugins[name]?.enabled || PROTECTED.has(name)) continue;
        saved.plugins.push(name);
        if (setPluginEnabled(name, false)) reloads++;
    }

    // save before touching anything else, so a crash part way still restores cleanly
    settings.store.saved = saved;
    Settings.enabledThemes = saved.themes.filter(t => keep.has(t));
    if (saved.compact !== true) compactSetting.updateSetting(true).catch(e => logger.error("compact mode", e));

    applyStyles();
    if (reloads) askReload(reloads);
}

function exit() {
    const saved = settings.store.saved;
    applyStyles();
    if (!saved) return;

    Settings.enabledThemes = saved.themes;
    if (saved.compact !== true) compactSetting.updateSetting(saved.compact ?? false).catch(e => logger.error("compact mode", e));

    let reloads = 0;
    for (const name of saved.plugins) if (setPluginEnabled(name, true)) reloads++;

    settings.store.saved = null;
    if (reloads) askReload(reloads);
}

export function setMode(on: boolean) {
    on ? enter() : exit();
}

// The store listener fires even while Paper is disabled; only act when the plugin is running.
export function onPaperModeChange(on: boolean) {
    if (isPaperRunning()) setMode(on);
}

export function togglePaper() {
    settings.store.paperMode = !settings.store.paperMode;
}
