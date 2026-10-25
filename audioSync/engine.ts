/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 watchthelight
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { MediaEngineStore } from "@webpack/common";

export type Context = "default" | "stream";

export const state = { lastError: "" };

// The bindConnectionInstance object from discord_voice's index.js. Every method on it targets
// this one native connection, so a Go Live stream and the call can be delayed separately.
interface NativeConn {
    setMinimumOutputDelay?(ms: number): void;
    getStats?(cb: (stats: unknown) => void): void;
}

export interface MediaConnection {
    context: Context;
    userId: string;
    streamUserId?: string;
    mediaEngineConnectionId?: string;
    conn?: NativeConn;
    getStats?(): Promise<unknown>;
}

export function connections(context?: Context): MediaConnection[] {
    const out: MediaConnection[] = [];
    (MediaEngineStore as any)?.getMediaEngine?.()?.eachConnection?.((c: MediaConnection) => out.push(c), context);
    return out;
}

// Discord's web client never calls setMinimumOutputDelay, so the native default is whatever
// we last left there. Remember what we set so we only touch connections that need it.
const applied = new WeakMap<MediaConnection, number>();

export function setDelay(c: MediaConnection, ms: number) {
    const value = Math.max(0, Math.round(ms));
    if (applied.get(c) === value) return;
    c.conn?.setMinimumOutputDelay?.(value);
    applied.set(c, value);
}

export function appliedDelay(c: MediaConnection) {
    return applied.get(c) ?? 0;
}

export function resetAll() {
    for (const c of connections()) {
        if (!applied.has(c)) continue;
        c.conn?.setMinimumOutputDelay?.(0);
        applied.delete(c);
    }
}

function rawStats(c: MediaConnection) {
    return new Promise<unknown>(resolve => {
        if (!c.conn?.getStats) return resolve(null);
        const t = setTimeout(() => resolve("timeout"), 3000);
        c.conn.getStats(s => { clearTimeout(t); resolve(s); });
    });
}

// Both views: the native JSON as discord_voice returns it, and Discord's processed version.
export async function dumpStats() {
    return Promise.all(connections().map(async c => ({
        context: c.context,
        streamUserId: c.streamUserId,
        mediaEngineConnectionId: c.mediaEngineConnectionId,
        appliedDelayMs: appliedDelay(c),
        raw: await rawStats(c),
        processed: await c.getStats?.().catch(e => String(e))
    })));
}
