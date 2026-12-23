# Wingman Studio: the introduction film

30 seconds, 4K (3840 × 2160), 60 fps, 120 BPM. One beat is exactly 30 frames of picture and 24,000 samples of sound, and both are written against the same clock, so every hit lands on its frame.

## The story

| Beats | Seconds | On screen | In the score |
| --- | --- | --- | --- |
| 0–10 | 0–5 | You type a question: *Why does every website look the same?* Press go, and the bar becomes a browser | A piano asks it, one note per word, and stops on an open chord |
| 10–16 | 5–8 | *Same.* The camera steps back twice: one page, nine, hundreds | One plain chord, stamped on every beat and copied faster each time |
| 16–22 | 8–11 | Lights out. *What if yours didn't?* One page comes back on, and we fly to it | Power-down, near silence, a heartbeat, one breath in |
| 22–27 | 11–13.5 | A second pointer, **Wingman**, pulls the difference across: first the light, then the name. *Same* becomes *Yours* | The drop. The slider is also the filter: the music opens with it |
| 27–42 | 13.5–21 | One pointer becomes three: Brand, Web, Growth. Then: *One team.* | The full groove. Clicks, snaps, colour swatches and enquiries are all played on the grid |
| 42–48 | 21–24 | The three boards become the three blades of the wing, and the sun comes up behind it | Three slams, rising B♭, E♭, G, then a long lift |
| 48–60 | 24–30 | The logo. *You're the hero. We're the wingman.* You type *Make mine different.* and press go | The opening notes again; this time the click resolves them |

## Rebuild it

Needs Node 20+, Python 3.11+, ffmpeg, and Playwright with Chromium installed globally. On a machine without a graphics card, Mesa's software driver (`libegl1 libgles2 libegl-mesa0 libgbm1`) is several times quicker than the browser's own.

```bash
npm install
pip install -r requirements.txt
python fonts.py                  # fetches the typeface
./render.sh                      # frames, score and MP4, into out/ (about an hour and a half at 4K; stop and restart freely)
npm run stills -- 2 8.05 16.4    # just these moments, in seconds
python audio/beat.py             # a beat tracker checks the score against the grid
python sync.py out/wingman-studio-intro-30s-4k.mp4    # checks picture and sound in the finished MP4, hit by hit
```

## Where things are

- `src/core.js`: the clock, easing curves and springs. `src/film.js`: which scene is on when.
- `src/question.js`, `same.js`, `difference.js`, `studio.js`, `wing.js`, `intro.js`: the scenes, in order. Words and timings sit near the top of each.
- `src/post.js`: every frame averages 16 to 48 moments, which gives the motion blur, the lens blur and the smooth edges.
- `audio/score.py`: the score and sound design. `audio/dsp.py`: the instruments. No samples are used; every sound is synthesised.
- `assets/`: the lake, fog and stone pictures were generated for this film in Figma. The lake was enlarged to 4608 × 2592 with Real-ESRGAN.
