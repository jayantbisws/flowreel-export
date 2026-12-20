# North-star breakdown (V01)

Source file: `cook/refs/V01.mp4`. 1080x1920, 30 fps, 900 frames, 30.0 s, stereo audio.
Numbers marked (m) were measured by `tools/motion-metrics.mjs` or `tools/axis-shift.mjs`. Everything else was read from frames by eye.

## The one idea

The film is a single unbroken shot. There are 0 hard cuts (m: scene-cut detector finds none). Nine scenes are joined by eight transitions, and in every transition one object of the old scene physically becomes the stage of the new scene. Nothing ever just fades in on an empty screen after the first second.

## Timeline

| # | Time (s) | Scene | What the viewer learns | Transition out |
|---|---|---|---|---|
| 1 | 0.0 - 4.0 | Coloured pixel blocks fall in tetromino-like clusters and pile up on a thin ground line | "many raw pieces" (data, requests) | cards rise from below the line |
| 2 | 4.0 - 5.5 | Three labelled cards rise in a stagger under the pile, each lit by its own colour | the product's three use cases | camera drops, the pile pours through the cards |
| 3 | 5.5 - 6.9 | Pixel rain in three colour columns, streaked by motion blur | energy, volume | rain thins out, icons float in from the same direction |
| 4 | 6.9 - 8.6 | Five channel icon tiles drift, then lock into a symmetric fan; hairlines grow down from them into one root line | "all channels into one" | camera follows the root line downward |
| 5 | 8.6 - 12.9 | The line lands on a dark sphere; a node graph scrolls past with coloured glow dots and blurred side cards | "one brain, many skills" | sphere lights up and the camera flies into it |
| 6 | 12.9 - 16.6 | Inside the orb: soft blue-violet gradient world, chat bubbles at three depths, words appear one by one | the product in use | sideways pan, a bubble edge becomes a branch line |
| 7 | 16.6 - 20.7 | Branch line feeds two glass cards (text types on), then one feature card | configuration | a dark circle grows from behind the card and swallows the colour |
| 8 | 20.7 - 23.9 | Feature card in the dark, small icons orbit, dotted arcs converge under the card | "connected to everything" | whole scene shrinks into a thin ring |
| 9 | 23.9 - 30.0 | Ring holds "24/7", then a phone icon, fills with colour, collapses into the two logo bars; the wordmark types out from the bars; tagline and button | brand, promise, call to action | hold 1.4 s, end |

Scene length: 1.4 s to 4.3 s, mean 3.3 s. The lockup rests untouched for the last 1.4 s (m: motion energy 0.02).

## Pacing and energy (m)

Motion energy = mean absolute pixel change between frames (0 to 255 scale).

- Calm baseline while the viewer reads: 0.3 to 2.
- Building action: 2 to 3.
- Three peaks only: 15.8 at 6.0 s, 16.3 at 13.0 s, 6.7 at 17.5 s. Every peak is a transition, never a scene.
- After each peak the film drops below 2 within 0.5 s and stays there at least 1 s. Fast then still. It never stays loud.
- Brightness: dark for 13 s (mean luma 4 to 28), then a jump to 152 at 13.5 s (the bright world is the reward in the middle), back to dark from 20.8 s, ending at 12.

## Camera moves (m)

All moves are straight along one axis. No rotation, no handheld shake.

| Move | Start | Length | Travel | Peak speed | Shape |
|---|---|---|---|---|---|
| Opening settle (ground line drops into place) | 0.03 s | 1.33 s | 816 px | 1560 px/s at 28% of the move | fast attack, long tail |
| Pre-whip drift up | 5.30 s | 0.97 s | 604 px | 1260 px/s at the very end | easeInQuad (rms 0.04) |
| Whip through the rain | 6.3 s | 0.5 s | not trackable | 3000 px/s | hidden by motion blur |
| Pull down the root line | 8.30 s | 0.97 s | 1474 px | 3960 px/s at 69% | easeInQuad, hard stop |
| Graph scroll into the orb | 11.80 s | 1.10 s | 1092 px | 1980 px/s at 73% | easeInQuad (rms 0.03) |
| Sideways pan | 16.60 s | 1.37 s | 356 px or more | 1080 px/s at 88% | accelerating |

The rule behind the table: a camera move that leaves a scene accelerates the whole way and is at top speed when the next scene takes over. The new scene then settles with a long ease-out. The viewer never sees a move start and stop inside the same scene, except the very first one.

## Element motion

- Entrances are staggered, never simultaneous. Cards: 3 cards, about 4 frames (0.13 s) apart, each travelling about 400 px upward in about 0.6 s with a long ease-out, starting at 60% opacity.
- Final positions are reached softly (no bounce, no overshoot anywhere in the film).
- Scale-in is small: elements arrive at 90 to 100% size, not from zero. The only big scale moves are the transitions.
- Lines draw on from their origin (0.3 to 0.6 s), with a bright dot riding the tip.
- Text never pops in whole. Chat text arrives word by word, the newest word grey and blurred, older words black. Card text types on by characters. The wordmark grows outward from the two logo bars.
- Idle life: while a scene rests, something small still moves at about 5 to 15 px/s (icons drift, gradient breathes, arcs flow). Nothing is ever fully frozen until the final lockup.
- Falling blocks move in grid steps (quantised, like a falling-block game), about 20 px cells, and their colours shimmer after landing.

## Transitions (the signature)

1. Rise from the ground line: the next objects come from below a line that is already on screen.
2. Pour: the camera drops while the old pile turns into rain. The rain falls through the new objects and tints them.
3. Converge: scattered objects lock into a symmetric layout and grow lines to one point.
4. Follow the line: the camera rides a line to its end. The end is the next subject.
5. Fly into the object: a sphere brightens from the rim inward (0.2 s), then scales from 90 px to full screen in 0.5 s. Its inside is the next scene, already moving and blurred.
6. Pan and repurpose: the camera slides sideways, and the edge of one element becomes the connector of the next.
7. Iris in: a soft-edged dark circle grows from behind the hero card and removes the colourful world.
8. Shrink to a token: the whole scene scales down into a thin ring, which then holds the next message.
9. Collapse to logo: the last object squashes into the logo mark, and the wordmark unfolds from it.

## Look

Colour (m, sampled):
- Dark stage: pure black `#000000` at the top, lifting to `#0e0e0e` mid frame and `#1f1f1f` in the lower right. A large, soft, neutral grey light from the bottom right. Later scenes shift to blue-black `#02060a`.
- Bright world: sky blue `#64a1d1`, lilac `#b1b0d7`, deep indigo shadow `#303248`. Diagonal soft streaks, like a defocused photo of fabric or sky.
- Accents on dark: lilac, pink, salmon, cyan, teal. Mid saturation, never neon. The end orb is green `#4d894e` to blue `#3bb0e2`.
- Text: white on dark, near-black on white bubbles. One sans family, two weights.

Surfaces:
- Dark cards: almost black fill, 1 px edge at about 12% white, corner radius about 14% of the card height, a faint lighter gradient inside. A coloured light blooms inside the top edge of a card to mark its identity.
- Glass cards in the bright world: translucent dark blue fill, thin light edge, the gradient shows through.
- Icon tiles: dark rounded squares, white line icons, the main one larger and lit from inside.
- Spheres: matte black with a faint rim light, or iridescent with a bright rim and soft centre.
- Lines: 1 to 2 px, white at 30 to 60% on dark. Dotted lines for "data" links, with a cyan glow where they bundle.
- Glow: small coloured dots with a wide soft halo (halo about 8x the dot). Used sparingly, one per row.

Depth:
- Three planes in the busiest scenes: a sharp subject plane, a blurred near plane (larger, moves faster), a dim blurred far plane.
- Depth of field is the main depth cue. Near chat bubbles are blurred by roughly 12 px and are larger than the screen.
- Parallax on camera moves: near plane moves about 1.5x, far plane about 0.5x.

Texture (m):
- Dark scenes are clean: no visible grain (neighbour difference 0.0 to 0.02).
- Bright gradient scenes carry clear film grain (neighbour difference 1.5 to 2.6 luma steps after compression).
- Motion blur on everything that moves fast: rain blocks stretch to 4 to 6x their height at the whip.

Layout:
- Vertical 9:16. Subject sits in the middle third. Generous empty space, 60% or more of the frame is background in every scene.
- A small brand lockup sits at 7.5% from the top from scene 5 to scene 8 and fades away before the end card.
- End card: wordmark at 30% of frame height, tagline below, small pill button. Nothing else.

## Sound (m)

- Integrated music bed with designed sounds on events. Loudness range 4.1 LU, so the track is even, not dramatic.
- Clear onsets at 0.23, 0.63, 2.73, 4.03, 9.6, 11.47, 11.93, 17.77, 19.17, 21.8, 22.67, 28.23, 29.07 s. Most line up with a visual event within 0.1 s (first blocks, cards rising at 4.0, sphere landing at 9.6, pan at 17.8, icons at 21.8, wordmark at 28.2).
- Loudest stretch is 12.75 to 13.75 s, exactly the fly-into-the-orb transition. Sound peaks where the picture peaks.
- Tail: the sound fades over the last second while the lockup holds.

## What to keep, as rules

1. One continuous shot. Every scene change is a transformation of something already on screen.
2. Calm, peak, calm. At most one peak every 5 to 7 s, each under 1 s long.
3. Outgoing camera moves accelerate. Incoming scenes ease out long.
4. Staggered entrances, no bounce, small scale changes.
5. Dark stage, one bright "world" in the middle as the payoff, dark again for the close.
6. Real product words on real-looking UI pieces. Short labels, 2 to 4 words.
7. Depth by blur and parallax, not by 3D rotation.
8. Grain only on gradients. Motion blur on fast moves.
9. End on a still lockup for at least 1.2 s.
10. Grain belongs to the world: glass smooths the grain behind it. Grain is fine, about 1 to 2 px.
11. At the edge of a glass card the backdrop bends inward.
12. Lamp light in a card's top edge is a broad flat arc, not a round spot.
13. Folds in the bright world are broad and soft.
