/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 watchthelight
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// plugins that keep costing CPU after startup, with the reason shown to the user
export const HEAVY: Record<string, string> = {
    MessageLogger: "Keeps every edited and deleted message in memory, for every channel, with no filters set",
    ShikiCodeblocks: "Runs a full TextMate syntax highlighter on every code block, and loads a theme from a CDN",
    ShowHiddenChannels: "Recomputes permissions for every channel in every server",
    WhoReacted: "Fetches the full reactor list for reactions on screen",
    ReviewDB: "Polls a third party API in the background",
    BetterSessions: "Polls your session list on an interval",
    PlatformIndicators: "Adds icons to every member row and every message",
    MoreUserTags: "Extra tag lookups on every message and member row",
    ImplicitRelationships: "Scans relationship and message data to build an implicit friend list",
    RelationshipNotifier: "Diffs your full relationship and server state continuously",
    TypingIndicator: "Processes every typing event with avatar rendering",
    TypingTweaks: "Processes every typing event with avatar rendering",
    AppleMusicRichPresence: "One of three rich presence plugins polling at once",
    MusicRichPresence: "One of three rich presence plugins polling at once",
    GameActivityToggle: "One of three rich presence plugins polling at once"
};
