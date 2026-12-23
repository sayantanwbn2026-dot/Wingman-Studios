# Wingman Studio: the introduction film

20 seconds, 1080p, 60 fps, 120 BPM. One beat is exactly 30 frames of picture and 24,000 samples of sound, and both are written against the same clock, so every hit lands on its frame.

## The story

| Beats | On screen | In the score |
| --- | --- | --- |
| 0–8 | You type a question: *Why does every website look the same?* | A piano asks it, one note per word, and stops on an open chord |
| 8–12 | *Same.* The camera steps back: 1, then dozens, then hundreds of the same page | One plain chord, stamped four times and copied faster each time |
| 12–16 | Lights out. *What if yours didn't?* We dive through the **o** to the one page still lit | Power-down, near silence, one breath in |
| 16–20 | A second pointer, **Wingman**, drags the difference across. *Same* becomes *Yours* | The drop. The slider is also the filter: the music opens and shuts with it |
| 20–28 | One pointer becomes three: Brand, Web, Growth. Then: *One team.* | The full groove. Clicks, snaps, colour swatches and enquiries are all played on the grid |
| 28–32 | The three boards become the three blades of the wing | Three slams, rising B♭, E♭, G |
| 32–40 | The logo. *You're the hero. We're the wingman.* You type *Make mine different.* and press go | The opening notes again; this time the click resolves them |

## Rebuild it

Needs Node 20+, Python 3.11+, ffmpeg, and Playwright with Chromium installed globally. On a machine without a graphics card, Mesa's software driver (`libegl1 libgles2 libegl-mesa0 libgbm1`) is several times quicker than the browser's own.

```bash
npm install
pip install -r requirements.txt
python fonts.py                  # fetches the typeface
./render.sh                      # frames, score and MP4, into out/
npm run stills -- 2 8.05 16.4    # just these moments, in seconds
python audio/beat.py             # a beat tracker checks the score against the grid
python sync.py out/wingman-studio-intro-20s.mp4    # checks picture and sound in the finished MP4, hit by hit
```

## Where things are

- `src/core.js`: the clock, easing curves and springs. `src/film.js`: which scene is on when.
- `src/question.js`, `same.js`, `difference.js`, `studio.js`, `wing.js`, `intro.js`: the scenes, in order. Words and timings sit near the top of each.
- `src/post.js`: every frame averages 20 to 64 moments, which gives the motion blur, the lens blur and the smooth edges.
- `audio/score.py`: the score and sound design. `audio/dsp.py`: the instruments. No samples are used; every sound is synthesised.
- `assets/`: the lake, fog and stone pictures were generated for this film in Figma.
