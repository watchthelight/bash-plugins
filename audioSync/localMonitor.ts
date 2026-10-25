/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 watchthelight
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Local mode: the player outputs to a virtual cable, Go Live captures the player app as usual
// (Discord uses per-process loopback, so the device doesn't matter), and only what you hear
// goes through this delay line.

let ctx: AudioContext | null = null;
let stream: MediaStream | null = null;
let delay: DelayNode | null = null;
let running: string | null = null;

export async function listDevices() {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return {
        inputs: devices.filter(d => d.kind === "audioinput"),
        outputs: devices.filter(d => d.kind === "audiooutput")
    };
}

export function isRunning() {
    return ctx != null;
}

let pending: Promise<void> | null = null;

export async function start(cableId: string, outputId: string, delayMs: number) {
    const key = cableId + "|" + outputId;
    if (running === key) return setMonitorDelay(delayMs);
    // getUserMedia can take longer than one tick; don't open the device twice.
    if (pending) return pending;
    pending = open(key, cableId, outputId, delayMs).finally(() => pending = null);
    return pending;
}

async function open(key: string, cableId: string, outputId: string, delayMs: number) {
    stop();
    stream = await navigator.mediaDevices.getUserMedia({
        audio: {
            deviceId: cableId ? { exact: cableId } : undefined,
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
            channelCount: 2
        }
    });
    ctx = new AudioContext({ latencyHint: "interactive" });
    delay = ctx.createDelay(10);
    delay.delayTime.value = delayMs / 1000;
    ctx.createMediaStreamSource(stream).connect(delay).connect(ctx.destination);
    if (outputId && "setSinkId" in ctx) await (ctx as any).setSinkId(outputId);
    running = key;
}

export function setMonitorDelay(delayMs: number) {
    if (!ctx || !delay) return;
    // Glide instead of jumping so a change sounds like a short pitch bend, not a skip.
    delay.delayTime.setTargetAtTime(Math.min(10, Math.max(0, delayMs / 1000)), ctx.currentTime, 0.3);
}

export function stop() {
    stream?.getTracks().forEach(t => t.stop());
    ctx?.close();
    ctx = stream = delay = null;
    running = null;
}

// What the browser itself adds on the way in and out, so the panel can show the true total.
export function pipelineMs() {
    if (!ctx) return 0;
    return ((ctx.baseLatency ?? 0) + ((ctx as any).outputLatency ?? 0)) * 1000;
}
