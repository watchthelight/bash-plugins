/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 watchthelight
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Logger } from "@utils/Logger";
import definePlugin from "@utils/types";

import { connections, resetAll, setDelay, state } from "./engine";
import * as monitor from "./localMonitor";
import { settings } from "./settings";

const logger = new Logger("AudioSync");
let timer: ReturnType<typeof setInterval> | undefined;

// Runs once a second. New connections (joining a call, opening a stream) get the delay on the
// next tick, so there's no need to follow Discord's connection events.
async function tick() {
    const { mode, offsetMs, cableDeviceId, outputDeviceId } = settings.store;
    try {
        if (mode === "stream") {
            monitor.stop();
            const streams = connections("stream");
            if (streams.length === 0) return resetAll();
            for (const c of streams) setDelay(c, Math.max(0, offsetMs));
            for (const c of connections("default")) setDelay(c, Math.max(0, -offsetMs));
        } else if (mode === "local") {
            resetAll();
            // Without a cable picked, getUserMedia would open the default mic and play you back to yourself.
            if (!cableDeviceId) {
                monitor.stop();
                state.lastError = "Pick the virtual cable below first";
                return;
            }
            await monitor.start(cableDeviceId, outputDeviceId, Math.max(0, offsetMs));
        } else {
            resetAll();
            monitor.stop();
        }
        state.lastError = "";
    } catch (e) {
        state.lastError = String(e);
        logger.error(e);
    }
}

export default definePlugin({
    name: "AudioSync",
    description: "Lines up music with your call partner singing along: holds back a Go Live stream, or your own player, by however long their voice takes to reach you",
    authors: [{ name: "watchthelight", id: 697169405422862417n }],
    tags: ["Voice", "Utility"],
    settings,

    start() {
        timer = setInterval(tick, 1000);
        tick();
    },

    stop() {
        clearInterval(timer);
        resetAll();
        monitor.stop();
    }
});
