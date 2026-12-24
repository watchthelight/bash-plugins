/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 watchthelight
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { plugins } from "@api/PluginManager";
import { Settings } from "@api/Settings";
import ErrorBoundary from "@components/ErrorBoundary";
import { HeadingTertiary } from "@components/Heading";
import { Paragraph } from "@components/Paragraph";
import { Checkbox, React, Text, TextInput } from "@webpack/common";

import { HEAVY } from "../turbo/heavy";
import { PROTECTED } from "./mode";
import { settings } from "./settings";

// Only plugins a user could switch off themselves: no required ones, no APIs, no dev-only ones.
function togglable() {
    return Object.values(plugins)
        .filter(p => !p.required && !p.hidden && !p.name.endsWith("API") && !PROTECTED.has(p.name))
        .map(p => p.name)
        .sort((a, b) => a.localeCompare(b));
}

export const LiteList = ErrorBoundary.wrap(() => {
    const { litePlugins, saved } = settings.use(["litePlugins", "saved"]);
    const [query, setQuery] = React.useState("");
    const ticked = new Set(litePlugins);

    const all = togglable();
    // while Paper mode is on, the plugins it switched off count as "on" for this list
    const isOn = (n: string) => !!Settings.plugins[n]?.enabled || !!saved?.plugins?.includes(n);
    const on = all.filter(isOn);
    const q = query.trim().toLowerCase();
    // plugins that are on come first, since those are the ones Paper can actually save memory on
    const shown = [...on, ...all.filter(n => !isOn(n))].filter(n => !q || n.toLowerCase().includes(q));

    const set = (name: string, v: boolean) => {
        const next = new Set(settings.store.litePlugins);
        v ? next.add(name) : next.delete(name);
        settings.store.litePlugins = [...next];
    };

    return (
        <div>
            <HeadingTertiary>Switched off in Paper mode</HeadingTertiary>
            <Paragraph>
                {on.length} plugins on, {on.filter(n => ticked.has(n)).length} of them ticked.
                {saved && " Changes here apply the next time Paper mode turns on."}
            </Paragraph>
            <TextInput value={query} onChange={setQuery} placeholder="Search plugins" style={{ margin: "8px 0" }} />
            <div style={{ maxHeight: 360, overflowY: "auto" }}>
                {shown.map(name => (
                    <Checkbox key={name} value={ticked.has(name)} onChange={(_: unknown, v: boolean) => set(name, v)} size={18}>
                        <Text variant="text-sm/normal">
                            {name}{!isOn(name) && " (off)"}
                            {HEAVY[name] && <span style={{ color: "var(--text-muted)" }}>: {HEAVY[name]}</span>}
                        </Text>
                    </Checkbox>
                ))}
            </div>
        </div>
    );
});
