# How to take a video apart

The default way to analyse any video: first measure, then look, then write. It is the method used on the two reference reels, made to work for any size, frame rate, length, and for silent clips.

## 1. Measure

```bash
node video-analysis/analyze.mjs my-film.mp4 --out analysis/my-film
```

Several files can go in one call. For each one it writes a folder with:

| File | What it holds |
|---|---|
| `report.md` | All numbers in plain words, a table of shots, and the questions for the eye |
| `report.json` | The same, plus motion energy for every frame |
| `overview.jpg` | 20 or 40 frames across the whole film, with times |
| `move-N-at-Xs.jpg` | 20 frames around each of the five fastest moves that are not cuts |

It measures hard cuts, one-frame jumps, places where a cut can hide, pace, camera shift, light, contrast, saturation, palette, corners against centre, grain, loudness, stereo width, sharp sounds, silence, tempo, and whether sounds follow the picture.

## 2. Look

Numbers cannot see ideas. Go through these in order.

1. **Overview sheet.** Write the story in one sentence, then one line per shot.
2. **Every jump and dead stop in the report.** Is it a cut, a pop, or a cut hidden in movement or behind an object?
3. **The move sheets.** How does it start, how does it land, what trails behind, what overshoots?
4. **Full-size stills** of a calm frame, a text frame, the hero object and the end card. Look at edges, texture, light direction, shadows, type.
5. **One move at full frame rate,** when its timing matters:

```bash
ffmpeg -ss 12.0 -t 0.7 -i my-film.mp4 -vf "fps=30,scale=400:-2,tile=5x4:padding=4" -frames:v 1 strip.jpg
```

## 3. The checklist

- **Story:** who, what turns, what the last frame asks for, anything after the end card.
- **Idea per shot:** what it shows, why it is there, what links it to the next.
- **Change between scenes:** cut, match, morph, wipe, object crossing, camera, light. Which object survives?
- **Camera and lens:** locked, handheld, push, pan, crop-in, depth of field, distortion, where the subject sits, empty space.
- **Object behaviour:** arrive, rest, react, leave. Overshoot, squash, delay between parts, what stays alive while still.
- **Easing:** time from start to landing, share of the move done at half time, any settle after it.
- **Light:** direction, softness, glow, what it lights, reflections, shadows, how it changes.
- **Texture:** paper, glass, metal, skin, grain, blur, edges, colour fringe, compression.
- **Type:** face, weight, size against the frame, case, spacing, how words come and go, how long a line stays.
- **Colour:** world colour, accent colour and what it marks, when it changes.
- **Interface:** real or redrawn, pointer, highlights, what is hidden.
- **Sound design:** the role of the music, which events get an effect, silence, what starts, what stops, how it ends.
- **Cuts and music:** do cuts land on beats or bars? Compare with luck (below).
- **Flaws:** jumps, unreadable words, dead seconds, light that does not match.
- **To take:** three general rules, each with the number that proves it. Rules only: never a shot, line, character or piece of music.

## 3b. B-roll study (for any edit built from footage it did not shoot)

Run after `analyze.mjs`, with its folder as `--report`, so its cuts are used too:

```bash
node video-analysis/broll.mjs my-edit.mp4 --out analysis/my-edit --report analysis/my-edit
node video-analysis/captions.mjs my-edit.mp4 --out analysis/my-edit --band 0.45,0.58   # only when words are burned in
```

`broll.mjs` finds the cuts again at shot level (fast montage hides many from the main cut finder) and measures each shot as footage: picture size inside the frame (letterbox, pillarbox, a picture floating on a card), real sharpness in lines (how far it can be shrunk with no loss, in its sharpest tiles), noise in flat areas (luma and colour), black point, white point, crushed and clipped shares, saturation, warmth, red minus blue in shadows and highlights, vignette, depth of field, and whether the shot is held still, a slow move on a still, or live. It writes `broll.md`, `broll.json`, a 960-wide still of every shot, and labelled sheets of every shot. `captions.mjs` keeps a crop each time the burned-in words change, so the voice-over can be read by eye with times.

Then look at every shot on the sheets and fill in, per shot and as shares of the running time:

- **Source type:** news or event footage, interview or podcast, film or TV drama (fiction), documentary, stock (cinematic, corporate), AI-made, product or brand film, screen recording or interface, photo (press, portrait, historical), document, newspaper or chart, 3D or motion graphic made for the edit, the maker's own footage. Say how each was recognised.
- **Real or stand-in:** does the shot show the actual person, place or thing the words name (real asset), or something that stands for it (a metaphor: money for funding, a crowd for "people", a chess piece for strategy)? Count both. Note who is shown most and how they are introduced.
- **Link to the words:** literal (the word is "SpaceX", the shot is SpaceX), metaphor, emotion (a face reacting), or texture only. How many words of voice-over per shot.
- **Technical:** native resolution against the frame, upscaled or soft sources, aspect ratios used and how they are placed (full frame, letterboxed, on a card, in a grid), frame rate and repeats (stutter, slow motion), grain (native, added overlay, none), compression damage, interlace, black and white, duotone or tinted treatments.
- **Grade:** is there one look over everything, or is each source left as it came? Black point, contrast, saturation, split toning, vignette, glow, and how far a shot is pushed from its source (compare with a known look of that source when possible).
- **Treatment on top:** crops and punch-ins, speed ramps, digital zoom, shake, pixelation or mosaic, cut-outs, masks, duplicates, frames within frames, film burn, light leaks, glitches, flashes.
- **Bias:** which source types dominate, which are avoided, archival against cinematic against fictional, faces against objects, and how the mix changes through the film (opening, middle, close).

Rules: the tags in `broll.md` are hints. Sharpness in lines and noise are compared between shots of the same video, never with a camera, because the platform re-encodes everything. Name a film, show or source only when it is recognised for certain, and say so.

## 4. Rules for honest results

- **Compare with luck.** In a busy mix almost any moment has a sound near it. The report prints how often a random moment would match. Only a clear gap above that means something. The same goes for cuts on a beat.
- **Tempo needs a pulse.** Trust the tempo when the pulse figure is about 0.4 or more. With speech over the music it is often lower, and the tempo is then a guess.
- **Grain in web video is mostly gone.** Compression removes it, so "0 levels" does not prove the film had none.
- **Jumps are questions, not findings.** Video with people in it gives many.
- **Say what was measured, what was seen, and that sound was not listened to** when it was not.
- A typeface named by eye is a guess until it is set next to the real one.

## 5. Checked on

Two reels whose results were known from earlier work by hand. It gives the same loudness and pace, and it finds both cuts that are hidden inside a fast move (13.93 s and 31.07 s), which an ordinary cut finder misses. Then used on 64 HeyClicky videos from 92 x 92 to 2136 x 1200, 14 to 60 frames a second, with and without sound.
