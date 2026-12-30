# Business Tycoon video

34 s, 1080×1920, 60 fps. Script: `SCRIPT.md` (approved 2026-12-30). Post text: `POST.md`. Voice text to paste: `VOICE.md`.

Everything on screen is the real game in a frame of `film.html`, on a clock turned by hand. The positions on the board, the dice and
the room server's answers are staged in `cut.js`. Most shots show only the players and the board (`BOARD` in `cut.js`), as the user asked;
the row of buttons is seen only where the phone itself is the subject (`full: true`).

    node look.mjs [scenes] [every s]   small pictures of the scenes -> build/look-<scene>.jpg
    node render.mjs [scenes]           pictures and game sounds -> build/picture.mp4, build/sfx/
    python sound.py                    music + effects + game sounds -> build/full.wav, build/bed.wav
    node mux.mjs                       business-tycoon-music.mp4, business-tycoon-for-voice.mp4
    python voice.py                    the Devi take (voice-devi-take.mp3 = build/voice/v1.mp3, voice-devi-line2.mp3 = v2.mp3) on top -> business-tycoon-hinglish.mp4
