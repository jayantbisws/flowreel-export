# Type

## Set it once
One family, one or two weights. `type.setType({ family: 'Helvetica', weight: 700, track: -0.06 })`. Tracking is in em: -60 in a design tool is -0.06. Small labels (under 40 px) may open to -0.03.
If the user names a font that is not on this machine, bundle a free one with the same letter widths and set `installed: 'Helvetica'` on the font entry: the Mac then uses its own, after checking that the widths agree.

## Grid first
- 1080 wide: margins 90, four columns of 210, gutters of 20. Cards are one, two or four columns wide.
- Type sits flush left on the margin or on a column edge. Centre only what is round.
- Leave at least half the frame empty in word scenes. Smaller words with more air beat big words near the edges.
- Four sizes for the whole film, about 2 to 1 between neighbours: display 140 to 185, title 76 to 124, label 42 to 62, small 32.
- Flat colour blocks, quarter circles and hairlines are enough decoration.
- White type everywhere unless the user says otherwise, so colours behind it must be deep: pink `#e0287f`, orange `#e2552f`, violet `#6b4df0` carry white; their pastel versions do not.

## Moves (`engine/type.js`)
| Move | Use for |
|---|---|
| `drop` | weight, piling up, landing on a beat |
| `tighten` | a statement: letters rush together to the final spacing |
| `rise` | a calm sentence; swap its last word and keep the rest |
| `shoot` | facts fired out of a line |
| `roll` | a number that is measured |
| `orbit`, `arc` | words around an object |
| `letters` with your own function | anything else, for example letters dragging behind a whip |

Two more ways, seen in a strong price film, to build with `letters` or by hand:
- **Spoken line.** Words come on one at a time at speaking pace, each fading from light grey to full. The next line replaces the last in the same place. A full line stays 1.2 to 2 s. The type itself never moves fast.
- **Price roller.** A number counts down in a vertical roller, with the value before and after dimmed and blurred above and below it, and the unit standing still beside it. Land on the real number once big and once small, not a third time.

One move per line. 10 to 19 frames in total, letters 0.02 to 0.03 s apart. Vary the move by meaning, not for variety.

## Time to read
At 30 fps after the move has ended: one word 12 frames, two or three words 20 to 30, four to six words 35 to 45. One main thing on screen at a time.
If installed, the `vo-edit-typography` skill covers which words deserve the screen when there is a voiceover.
