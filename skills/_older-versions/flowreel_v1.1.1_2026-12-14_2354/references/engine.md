# Engine

Canvas 2D modules that run in Node and in a browser unchanged. Import everything from one place:
`import * as F from '../../engine/index.js'`. Animated type is `F.type`.

## A film file
`F.defineFilm({ title, duration, fps, seed, images: { name: 'assets/x.jpg' }, fonts: [{ family, weight, path, installed }], chapters: [['Name', from, to]], music: { path, gain }, cues: [{ t, type, gain, pan }], peaks: [{ from, to, samples }], scenes: [{ id, from, to, draw(ctx, t) }], post })`

- All times in seconds, all sizes in pixels of a 1080x1920 frame. Draw only from `t`: no state, no `Math.random` (use `hash`, `noise`, `rng`).
- Scenes may overlap. That is how one scene runs inside the next.
- Keep all key times in one object `T`, on the music's grid.
- `peaks` sets motion blur: about one sample per 2 to 4 px of travel in a frame. 10 for calm moves, 40 for falling letters, 48 for a whip or a spin (64 at most).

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
