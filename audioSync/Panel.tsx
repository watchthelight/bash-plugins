/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 watchthelight
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { copyWithToast } from "@utils/discord";
import { Button, Forms, React, RTCConnectionStore, Select, Slider, useEffect, useState } from "@webpack/common";

import { appliedDelay, connections, dumpStats, state } from "./engine";
import * as monitor from "./localMonitor";
import { settings } from "./settings";

function useTick(ms: number) {
    const [, set] = useState(0);
    useEffect(() => {
        const t = setInterval(() => set(n => n + 1), ms);
        return () => clearInterval(t);
    }, [ms]);
}

function Status() {
    useTick(1000);
    const voice = connections("default");
    const streams = connections("stream");
    const ping = (RTCConnectionStore as any).getAveragePing?.() ?? 0;
    const line = (label: string, value: string) => <div><b>{label}</b> {value}</div>;
    return (
        <Forms.FormText>
            {line("Call:", voice.length ? `connected, ping ${Math.round(ping)} ms, voice held ${voice.map(appliedDelay).join("/")} ms` : "not in a call")}
            {line("Streams:", streams.length ? streams.map(c => `${c.streamUserId ?? "?"} held ${appliedDelay(c)} ms`).join(", ") : "none open")}
            {settings.store.mode === "local" && line("Monitor:", monitor.isRunning() ? `running, browser adds ~${Math.round(monitor.pipelineMs())} ms` : "stopped")}
            {state.lastError && line("Error:", state.lastError)}
        </Forms.FormText>
    );
}

function Devices() {
    const s = settings.use(["cableDeviceId", "outputDeviceId"]);
    const [devs, setDevs] = useState<{ inputs: MediaDeviceInfo[]; outputs: MediaDeviceInfo[]; }>({ inputs: [], outputs: [] });
    useEffect(() => { monitor.listDevices().then(setDevs); }, []);
    const opts = (l: MediaDeviceInfo[]) => l.map(d => ({ label: d.label || d.deviceId, value: d.deviceId }));
    return (
        <>
            <Forms.FormTitle>Player audio comes in on</Forms.FormTitle>
            <Select options={opts(devs.inputs)} isSelected={v => v === s.cableDeviceId} select={v => settings.store.cableDeviceId = v} serialize={String} placeholder="Pick the virtual cable (for VB-Cable: CABLE Output)" />
            <Forms.FormTitle style={{ marginTop: 8 }}>I listen on</Forms.FormTitle>
            <Select options={[{ label: "System default", value: "" }, ...opts(devs.outputs)]} isSelected={v => v === s.outputDeviceId} select={v => settings.store.outputDeviceId = v} serialize={String} />
        </>
    );
}

export function Panel() {
    const { offsetMs, mode } = settings.use(["offsetMs", "mode"]);
    const nudge = (d: number) => settings.store.offsetMs = offsetMs + d;
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
            <Status />
            <Forms.FormTitle>Offset: {offsetMs} ms {offsetMs < 0 ? "(holding the voice back)" : "(holding the music back)"}</Forms.FormTitle>
            <Slider
                key={offsetMs}
                initialValue={offsetMs}
                minValue={mode === "stream" ? -1000 : 0}
                maxValue={3000}
                markers={mode === "stream" ? [-1000, -500, 0, 500, 1000, 1500, 2000, 2500, 3000] : [0, 500, 1000, 1500, 2000, 2500, 3000]}
                stickToMarkers={false}
                onValueChange={v => settings.store.offsetMs = Math.round(v)}
                onValueRender={v => `${Math.round(v)} ms`}
            />
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {[-50, -10, 10, 50].map(d => <Button key={d} size={Button.Sizes.SMALL} onClick={() => nudge(d)}>{d > 0 ? "+" : ""}{d} ms</Button>)}
                <Button size={Button.Sizes.SMALL} color={Button.Colors.RED} onClick={() => settings.store.offsetMs = 0}>Reset</Button>
                <Button size={Button.Sizes.SMALL} color={Button.Colors.PRIMARY} onClick={async () => {
                    const s = await dumpStats();
                    console.log("[AudioSync] stats", s);
                    copyWithToast(JSON.stringify(s, null, 2), "Voice stats copied");
                }}>Copy voice stats</Button>
            </div>
            {mode === "local" && <Devices />}
        </div>
    );
}
