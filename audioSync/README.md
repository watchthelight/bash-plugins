# AudioSync

When you play music in a call and your friend sings along, you hear them late: the music reached them a moment after it reached you, and their voice takes another moment to come back. AudioSync holds the music back on your side by that amount, so their singing lands on the beat.

It only adds delay to your own client. Your friend hears exactly what they heard before.

## Modes

**Stream.** You're watching a Go Live (theirs or someone else's) and your friend sings along to it. AudioSync delays the stream's audio on your end. Each Go Live has its own voice connection in Discord, so the stream can be held back without touching the call. If the singer is also the one streaming and their voice arrives before their stream, a negative offset holds the voice back instead.

**Local.** You play the music yourself (Spotify, a browser, anything) and share it with Go Live. Delaying the player wouldn't help: your friend would get the delayed audio too. So the player sends its sound to a virtual cable, Go Live captures the player as usual and sends it straight away, and AudioSync plays the cable to your headphones with the delay.

Setup for local mode:
1. Install [VB-Audio Virtual Cable](https://vb-audio.com/Cable/).
2. In Windows Settings, System, Sound, Volume mixer, set the player's output to **CABLE Input**.
3. Start a Go Live of the player window with sound.
4. In AudioSync's settings choose Local, pick **CABLE Output** as the input, and pick your headphones.

## Setting the offset

Start a song, have your friend clap or sing along, and move the slider until they line up. The +10/-10 buttons help with the last bit. Somewhere between 150 and 600 ms is normal.

"Copy voice stats" copies Discord's raw voice statistics for every open connection. It's for working on the automatic estimate.

## Limits

- 1:1 calls. With several singers, one delay can only line up one of them.
- Music bots in the voice channel can't be delayed separately, because they share the call's connection.
