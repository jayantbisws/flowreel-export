# Engine

Canvas 2D modules that run in Node and in a browser unchanged. Import everything from one place:
`import * as F from '../../engine/index.js'`. Animated type is `F.type`.

## A film file
`F.defineFilm({ title, duration, fps, seed, images: { name: 'assets/x.jpg' }, fonts: [{ family, weight, path, installed }], chapters: [['Name', from, to]], music: { path, gain }, cues: [{ t, type, gain, pan }], peaks: [{ from, to, samples }], scenes: [{ id, from, to, draw(ctx, t) }], post })`

- All times in seconds, all sizes in pixels of a 1080x1920 frame. Draw only from `t`: no state, no `Math.random` (use `hash`, `noise`, `rng`).
- Scenes may overlap. That is how one scene runs inside the next.
- Keep all key times in one object `T`, on the music's grid.
- `peaks` sets motion blur: about one sample per 2 to 4 px of travel in a frame. 10 for calm moves, 40 for falling letters, 48 for a whip or a spin (64 at most).

## Worlds drawn by the graphics processor
Use this when a scene must look like a place: real light, texture, depth of field, people from the footage standing inside it. The canvas cannot do that; it keeps the type and labels.
- `plates: { path: './worlds/plates.mjs', rays: 1, every: 4 }` in `defineFilm`. The module exports `create({ W, H, createCanvas, Image, rays })` and returns `{ frame(f) }`, which gives the finished picture of frame `f` as a canvas. In the film, `F.plate(ctx, W, H)` draws it first; type goes on top.
- `engine/gpu.mjs` opens the graphics processor in Node (Metal on a Mac) and compiles WGSL compute shaders. `COMMON` gives every shader noise, random numbers and a uniform block of 62 vectors.
- Keep one shader per world and one that joins footage, cut-outs and worlds in light before the grade. Finish every frame the same way: bloom, film curve, grade, grain. That is what makes footage and 3D look like one film.
- Split long work into short passes and wait between them, or the computer stutters.
- A page cannot draw the worlds. The storyboard shows one frame in `every`, so judge fine motion in the real render.
- On this machine only draw single stills and sheets. A render uses two workers for such a film, because they share one graphics processor.
- Accent colours vanish on worlds of the same colour. Darken the picture under the words, or set the words in white there.

## Real footage
Filmed material runs under the graphics as single frames, so every picture is exact and lip sync cannot drift.
- `footage: { talk: { fps, frames, width, height, dir: 'footage', proxy: 'proxy.mp4', spans: [{ from, to, shot, box }] } }` in `defineFilm`. `dir` holds `00000.jpg` and so on, numbered by film frame. `box` is the part of the source each file shows, in source pixels: cut to what the crop needs and the pack stays small. `proxy` is one small muted video of the whole timeline, and only the storyboard page uses it. `spans` may leave gaps where graphics cover the picture.
- `F.footage(ctx, 'talk', t, { x, y, w, h, r, cx, cy, view, at, edge, shadow })`: `x, y` is the centre, `cx, cy` the source point in the middle (0 to 1), `view` the share of the source height (0.9 is a step closer), `at` holds a moment.
- Give the film the footage's frame rate, or movement in it stutters.
- Choose the shot and crop from `F.frameTime(t)`, not `t`. Motion blur samples several moments per frame, and at a cut it would mix two shots.
- Put the voice in `music` and turn the bed on with `sound: { bed: true, gain }`. Aim for the bed about 18 dB under the voice. `sound.gain` turns the cues down too, so raise theirs.
- Words take their times from the voice. Automatic word timings miss short words: compare them with a hand-made transcript.
- A step closer at a join hides it. Keep graphics and the resting carrier off faces: jacket, table and wall are free.
- Check lip sync by comparing a dozen extracted frames with the source frames around the moment their sound was cut from. The best match must be the same frame.
- Credit the source on screen, and tell the user that the rights to the footage are theirs to clear.

## Parts
- Time: `tween`, `track`, `ease`, `lerp`, `smooth`, `windowed`
- Stage: `stage`, `world`, `haze`, `glowDot`, `bloom`, `grain`
- Surfaces: `card`, `glass`, `photo`, `pill`, `blurLayer`
- Lines: `drawOn`, `connector`, `pointAt`
- Changes: `flyInto`, `iris`, `shrinkToRing`, `orb`, `darkSphere`, `plane`
- Type: `F.type.setType`, `letters`, `drop`, `tighten`, `rise`, `shoot`, `roll`, `orbit`, `arc`

## Traps
- A colour tint over a grey picture stays grey until the picture is true colour.
- `clip` inside `beginPath` needs its own `save` and `restore`.
- Glass reads the canvas behind it, so draw it after what it covers.
- Objects that cross a scene change must use the same position formula on both sides.
- Vertical world positions change when the camera moves: put the camera in one function and use it everywhere.

## Light mode

Call `F.setPaper(true)` and `Ty.setType({ color: INK })` once at the top of the film file. Glows then become soft tints and card shadows get lighter, because nothing can be brighter than paper.

- Build one ramp from the brand colour: paper, four or five tints, the brand colour, two deep shades, ink. Read the values from the live site. Give parallel ideas different shades of the same hue.
- Type is ink; white only on the brand colour or darker. Keep an `ON` map from area colour to text colour.
- No `bloom` on paper: it washes the colour out. Keep `dither`.
- Haze in a deep shade or ink looks like dirt. Use a middle shade for haze.
- Dark words that fade while they spin leave grey smears. Move their colour to a tint as they fade.
- Glass panes turn grey on paper. Use plain white cards with a soft tinted shadow.
- `mixColor` returns numbers; wrap it in `F.rgba()` before giving it to the canvas, or the canvas silently keeps the old colour.
