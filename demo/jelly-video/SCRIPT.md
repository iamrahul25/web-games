# Jelly Stack: rough script for the 35.5 s Instagram video

9:16, 1080×1920, 60 fps. 30 s of real gameplay + 5.5 s outro (game name, then oolo.live).
Record the voice over `jelly-stack-for-voice.mp4` (its music and effects are already turned down).

| Time | What you see | Words on screen | Rough voice line (Hinglish) |
|---|---|---|---|
| 0:00 – 0:01.6 | Jar almost overflowing, red warning glow | Half a second to **GAME OVER…** | Bas aadha second… aur game over! |
| 0:01.6 – 0:03.6 | **16 jellies burst at once (at 0:01.6)** | **BOOM!** | Aur phir… BOOM! |
| 0:03.6 – 0:06.6 | Empty jar, first jelly lands and squashes in slow motion | Not blocks. **JELLY!** | Yeh normal blocks nahi hain, yeh jelly hai! |
| 0:06.6 – 0:09.6 | Two blue jellies melt into one | Same color? It **melts** together | Same color touch hua? Dono melt hoke ek! |
| 0:09.6 – 0:12.1 | Blue reaches from the left wall to the right wall | Stretch it **wall to wall…** | Ek color ko wall se wall tak pahunchao… |
| 0:12.1 – 0:13.8 | **It bursts (at 0:12.1)** | **BURST!** | aur poora burst! |
| 0:13.8 – 0:17.7 | Two bursts, 0:14.8 and 0:16.5, "Combo x2" | Burst again? **COMBO!** | Turant doosra burst? Combo! Points double! |
| 0:17.7 – 0:21.3 | Stuck, jar shaken at 0:18.5, bursts at 0:19.7 | Stuck? → **SHAKE** the jar! | Phas gaye? Jar ko zor se shake karo! |
| 0:21.3 – 0:24.5 | Jar fills up, the run ends | Jar full? → **Game over!** | Lekin jar full hua… toh khel khatam! |
| 0:24.5 – 0:30.0 | Three bursts in a row: 0:25.5, 0:26.8, 0:28.9 | How high can **YOU** score? → Climb the **all-time** leaderboard | Toh batao, tum kitna score karoge? All-time leaderboard pe apna naam lao! |
| 0:30.0 – 0:32.1 | "JELLY STACK" drops in letter by letter, then pops | **JELLY STACK** · Free jelly block puzzle | Jelly Stack! |
| 0:32.1 – 0:35.5 | oolo logo, oolo.live is typed | Play Jelly Stack free at oolo.live · Free · No download · No sign-up | Free khelo, oolo dot live par! |

## Paste this into Gemini

> Write a voice-over for a 35-second Instagram Reel about a free browser game called Jelly Stack. Language: everyday Hinglish, energetic, short sentences, like a friend showing a game. Keep these times, because the video is already cut to them. Give each line with its start time and keep it under the word limit. "BOOM" must land at 1.6 s and "burst" at 12.1 s.
>
> - 0.0–1.6 s (max 5 words): the jar is about to overflow, half a second to game over
> - 1.6–3.6 s (max 4 words): BOOM, a huge burst saves it
> - 3.6–6.6 s (max 9 words): these are not normal blocks, they are jelly
> - 6.6–9.6 s (max 9 words): the same color melts together
> - 9.6–12.1 s (max 8 words): stretch one color from wall to wall
> - 12.1–13.8 s (max 4 words): and it bursts
> - 13.8–17.7 s (max 10 words): burst again straight away for a combo
> - 17.7–21.3 s (max 9 words): stuck? shake the jar
> - 21.3–24.5 s (max 8 words): if the jar is full, the game is over
> - 24.5–30.0 s (max 16 words): how high can you score? get your name on the all-time leaderboard
> - 30.0–32.1 s (max 3 words): Jelly Stack
> - 32.1–35.5 s (max 8 words): play free at oolo.live
>
> Facts you may use: free, plays in the browser, no download, no sign-up needed to play, four colors, works on phone and computer. Signing in is only needed to be on the leaderboard. Don't name other games or promise prizes.

## ElevenLabs and merging

- Write the address as "oolo dot live", so it is not read as one word.
- Make the voice line by line, or cut it into lines, so each one can start at its time above.
- Put the voice on top of `jelly-stack-for-voice.mp4` and keep that video's own sound on.
- Want only the background sound? It is in `jelly-stack-sound-for-voice.wav`.
