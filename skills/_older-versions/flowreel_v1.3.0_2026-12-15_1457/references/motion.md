# Motion

## One shot
No plain cuts. Every scene change is something on screen turning into the next scene.

| Change | How | Engine |
|---|---|---|
| Grow | a small tile becomes the hero card | tween size from the tile's true place |
| Whip | camera tears sideways past blurred blocks, stops dead, letters catch up | one camera track over two scenes 2,000+ px apart, `ease.inOut`, 0.5 s, 32 samples |
| Come loose | a part of a letter falls out and becomes the carrier | draw the glyph without it, draw the part itself |
| Follow the line | the carrier pulls a line, the camera rides it, facts shoot out on the beat | `track`, `drawOn` |
| Fly in | a sphere at the end of the line holds the next world | `flyInto` |
| Stretch | an edge or row becomes a line to the next panel | `drawOn` with `pointAt` for the tip |
| Slam | parts open a little, then shut into one object with a short flash | gap tween: `arrive` out, `leaveHard` in |
| Close in | dark grows around the object and opens onto the next stage | `iris` with an inside scene |
| Collapse | ring, arcs, parts of the logo | arcs and petals share centre and speed |
| Glow over | a pile glows white until only its outline is left, the outline is the logo mark, and the world behind is swapped under the glow | about 0.7 s in all; the swap sits on the brightest frame |
| Through the blur | the carrier blurs up until it fills the frame as a soft wash, then pulls back sharp as the next thing | blur and scale together, about 0.6 s each way, fast start, slow landing |
| Fall through | the carrier drops through a row of empty trays, squashes flat on the last one, then passes | the only squash in the film; the words say what did not catch it |
| Stack up | layers arrive one at a time between two parted bars, a small label pops beside each | one layer per bar of music, level rising with each |

Use a match only when the shapes really match at the moment of change: same place, size and direction. If it needs explaining, whip instead.

## Camera
- Leaving: accelerate the whole way (`ease.leave`, `leaveHard`). Arriving: settle long (`arrive`, `arriveLong`, `expoOut`). No bounce.
- One axis per move. Never stop completely between scenes: drift or push 3 to 8%.
- Let parts finish exactly on the grid at the end of a drift.

## Elements
- Stagger by 0.04 to 0.13 s. Come from where the story says: out from behind the card, down from the line.
- Grid steps for falling blocks. Numbers count as they land.
- Every beat of music moves something small: a tile turns, a bar steps.

## Light and surface
- Dark stage with one large soft light low on one side. Never grey, never flat black.
- Bright world: deep folds of two or three brand colours, dark enough for white type, fine grain.
- Glass bends and blurs what is behind it. Keep it for one or two cards.
- Glow only on the carrier and on what was just chosen.
- Depth: a blurred near plane at 1.5x speed, a dim far plane at 0.5x. Plain shapes, not readable text.

## Calm films on paper
Read from a strong one-minute film, speeds measured, with one small subject on an almost empty light frame.
- **Empty, reshape, refill.** The contents fade, the blank shape changes, new contents arrive. Never blend two pictures.
- **Colour cools.** New letters, rows and cards arrive in the accent colour and settle to black or white in about half a second. It shows where to look without an arrow.
- **The world blooms and drains.** A blurred cloud of colour opens from the object and fills the frame, and later fades to paper. Use it to mark chapters.
- **Everything hangs from a line.** Hairlines and belts around circles carry small running dots, so a still scene still has something travelling.
- **Pop from 60%.** A pill appears in one frame at 60% of its width and full height, empty, then widens while its label fades in. State changes (off to on, white to black) take one frame.
- **No overshoot.** Arrive: most of the way early, then a long settle (0.35, 0, 0, 0.95 over 0.6 s; 0.4, 0.42, 0, 0.8 over 1.4 s). Leave: 0.78, 0, 0.8, 0.8 over 0.5 s.
- **A cut can hide.** Two hard cuts stayed unnoticed because the same word or object crossed them in full movement. Use it when a true morph would cost more than it shows.

## Small subject, two worlds
Read from a strong 28 s price film, measured.
- **The hero is small.** Rarely wider than half the frame, on the centre line or just above it, words in the lower third. Flat locked frame; depth comes only from objects drawn in one fixed slanted view and from scale.
- **Dark world:** near black with a soft green glow rising from the bottom corners. **Light world:** flat off-white, no vignette, almost no cast shadows. Half of all pixels in the film were the off-white, a quarter the black.
- **Colour belongs to the brand only.** Overall saturation 0.1. The one warm colour lives inside the "cost" layers and is gone after the turn.
- **Calm base, short bursts.** Median energy 0.48, busiest tenth 3.44, loud 4.3% of the time. Nothing is ever fully still: bars drift a few pixels, points keep growing.
- **Things draw on.** Icons are drawn as strokes, pills arrive as an outline and their label types in after.

## Pacing, measured
Energy is the mean change per pixel between frames (0 to 255). The range depends on the pace in the brief: calm 0.5 to 2, balanced 1.5 to 3.5, driving 2 to 3.5. Without a brief the check uses balanced. Good films on a dark stage sit at a median of 1.5 to 3.5. Loud (above 8) for at most 18% of the time and never longer than 1.5 s at once. A rejected film was loud for 41%, with one stretch of 6 s: busy from the first second is tiring, not dynamic.
