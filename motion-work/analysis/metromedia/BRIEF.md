# Brief for one reel's analysis

You are taking apart one Instagram reel from an editing studio whose style the user wants to learn "to the T". Five reels are done the same way, each by its own agent; another agent compares them afterwards, so be exact, complete and honest, and use the section headings below so the five can be compared.

All five are landscape 16:9 (about 1916 x 1078), voice-over-led tech and business stories with very fast cutting, words burned in one at a time, and a lot of B-roll.

## What you have, for reel `<ID>` in `/home/jb/motion-work/analysis/metromedia/`

- `src/<ID>/<ID>.mp4` the video, `src/<ID>/<ID>.info.json` the caption text (field `description`) and upload date.
- `<ID>/report.md` and `report.json`: measured cuts, pace, light, colour, grain, sound (from `analyze.mjs`). Its shot table merges fast shots; trust `broll` for shot count.
- `<ID>/overview.jpg` (40 frames with times), `<ID>/move-N-at-Xs.jpg` (20 frames around each of the five fastest moves).
- `<ID>/broll.md` and `broll.json`: every shot measured as footage (picture size inside the frame, real sharpness in lines, noise, black and white points, saturation, warmth, red-minus-blue in shadows and highlights, vignette, depth of field, motion hint). `<ID>/sheets/shots-N.jpg`: one labelled tile per shot (number, start time, length, measures, tags). `<ID>/stills/shot-NNN.jpg`: each shot's middle frame at 960 wide.
- `<ID>/captions/captions-N.jpg`: the burned-in words, one crop per caption phrase at the moment it is complete, with its time in yellow. Read these in order to write the voice-over transcript. A few crops show big title type or picture instead; skip those.
- The method: `/home/jb/motion-work/video-analysis/METHOD.md` (read sections 2, 3, 3b and 4 first).

## How to work

1. Read METHOD.md. Read report.md and broll.md.
2. Read every captions sheet and write the transcript with times (one line per phrase). Mark words you cannot read as [?]. The voice may be a narrator or the subject's own voice; say which you think and why (caption style, lip sync on screen). Sound was measured, not listened to: say so.
3. Read every shots sheet. For each shot decide: source type, real asset or stand-in, link to the words at that moment (use the transcript times), notable technical traits and treatment. Open the full stills (`stills/shot-NNN.jpg`) for any shot you are not sure about, and for at least 10 shots in total: look at edges, grain, compression, upscaling, text, logos, watermarks, lens, light.
4. Read the overview and the five move sheets for transitions and motion. For any transition whose timing matters, make a strip yourself: `ffmpeg -ss <t> -t 0.7 -i src/<ID>/<ID>.mp4 -vf "fps=25,scale=400:-2,tile=5x4:padding=4" -frames:v 1 /home/jb/motion-work/analysis/metromedia/<ID>/strip-<t>.jpg` (single strips only; never render or export the whole video).
5. Write `/home/jb/motion-work/analysis/metromedia/<ID>/analysis.md`.

## analysis.md: sections, in this order

1. **Header:** title you give it, ID, upload date, size, fps, length, sound. One line on what was measured, what was looked at, and that sound was not listened to.
2. **Story:** one sentence. Hook (first 3 s: what is seen, what is said, what question is opened). Structure in acts with times. How it ends and the call to action. The caption text from info.json in one line.
3. **Transcript:** time and phrase, from the captions sheets.
4. **Shot list:** a table of EVERY shot from broll.json: # | time | length | what it shows | source type | real or stand-in | link to words (literal, metaphor, emotion, texture) | treatment and technical notes. Merge obvious false splits only if you say so.
5. **B-roll study** (the user's main ask; be thorough):
   - Source mix as shares of running time and of shot count: news or event footage, interview or podcast, film or TV drama (name the title only when certain), documentary, stock (cinematic or corporate), likely AI-made (give the tells), brand or product film, screen recording or interface, photo (press, portrait, historical), document or paper or chart, 3D or motion graphic made for the edit.
   - Real against stand-in, and archival against cinematic against fictional: shares, and where each is used in the story (hook, explanation, turn, end).
   - How people are shown: who appears most, how they are introduced (name super, cut-out, frame), faces against objects.
   - Technical specs: native sharpness distribution (from the lines column), soft or upscaled sources and whether they are hidden or left, aspect ratios and how off-ratio footage is placed (letterbox, card, grid, floating frame), frame rates and repeats, grain (native, added, none), compression damage, black and white.
   - Grade: one look or per-source; black point, white point, contrast, saturation, warmth, split toning, vignette (use broll.md numbers), any duotone, tint, glow or colour flash; how hard sources are pushed.
   - Treatments on the footage: punch-ins, digital zoom, speed ramps, shake, pixelation and mosaic, cut-outs and masks, duplicates, frames in frames, grids, film burn, light leaks, glitch, flash frames, page or card moves.
   - Bias, in plain words: what they reach for, what they avoid.
6. **Change between shots:** hard cut share, match cuts, whip or zoom transitions, flash, mask reveals, type-driven transitions, what survives across a cut.
7. **Camera and framing, Object behaviour and easing, Light and texture** (short; most of it is found footage, so focus on what the edit adds).
8. **Type:** caption style (face guess, weight, size against frame height, case, tracking, colour, shadow, position, words per caption, build order, how long a phrase stays, colour changes on light backgrounds) and every other type use (titles, numbers, name supers, big kinetic words).
9. **Colour:** world colour, accent colour and what it marks.
10. **Sound design:** from report numbers (loudness, range, hits, quiet, tempo with its pulse figure). Say it was not listened to.
11. **Cuts and pace:** shot length distribution (median, shortest, longest, share under 0.5 s), words per shot, longest held shots and why, how pace changes across acts.
12. **Flaws.**
13. **To take:** five rules, each with the number that proves it. Rules only, never a shot or line.

Plain words, short sentences, numbers wherever they exist. Never invent what you did not see; mark guesses as guesses. When done, reply with a summary under 250 words: the five strongest findings about the B-roll and the five about the edit, each with its number.
