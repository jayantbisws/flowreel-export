# Style: footage essay

A spoken essay over real footage. One voice tells a true story about people and companies, and a new picture comes on almost every phrase. Names get real footage; ideas get a stand-in picture. Every source sits inside one dark frame. Small white captions build word by word at the centre and survive every cut. Big type is saved for a few moments, and a white flash marks each act turn. The film ends on an offer that is the same thing as its lesson, then the mark on black.

The numbers come from measuring five films made in this style (29 to 96 s each), shot by shot. They are targets with the range that was seen, not taste. `styles/footage-essay.json` holds the same numbers for the checks.

**What this style replaces in the skill:**
- the one unbroken shot;
- the main object that turns into the next scene;
- scene lengths of 0.9 to 4.6 s;
- the single bright stretch;
- the calm, balanced and driving paces.

**What still holds:**
- the user's fixed answers;
- the standing taste rules (`node engine/feedback.mjs taste`);
- rules 1 to 6 of SKILL.md;
- `references/lessons.md`, where it is about type, sound or delivery.

## 1. Story

Seven steps. Times are for a 75 s film; scale them with the length.

| Step | Time | Job |
|---|---|---|
| Hook | 0 to 4 s | A famous face and one sentence that contradicts what the viewer knows. Never open on an object or a type card. |
| Borrowed frame | 4 to 17 s | A well-known story the viewer already feels about: an award, a drama, a famous rivalry, a century-old problem. |
| Turn | 15 to 45% in | One short line on a full-frame card or after a flash ("Startups are no different."). Fiction never comes back after it. |
| Evidence | middle | Real people, real events and real screens, cut fast. |
| Thesis | last third | The lesson in one sentence. |
| Offer | last 13 to 15% | The lesson turned into what the viewer can do or get: a guide to comment for, a service, a sponsor. It uses the edit's own type and transitions. |
| Mark | last 1.5 to 3 s | The logo on black. Sound may fall away under it. |

Rules:
- The first question opens in the first second and is answered by 9 s. Every answer opens the next question.
- A sponsor appears only when the story's last line has become the sponsor's problem.
- A tribute is the one variant without a narrator. The subject's own voice carries it, with a question asked by someone else, the answer, a rule, a joke and a punchline list. There is no offer.

## 2. Pictures (the B-roll rules)

1. **A name gets the real thing.** Footage or a photo of that person or company, at a recognisable public moment: a stage, a hearing, a podcast, an old interview. In the beat map: `names` filled in, `source: "real"`.
2. **An idea gets one stand-in picture per idea word.** "Million dollar" gets money; "not an accident" gets chess; "everyone" gets phones in hands; "machine" gets a wall of screens. Dark cinematic stock first.
3. **Where real goes.** Real footage fills 30 to 90% of the footage time, more in a tribute. Put it where a fact must be believed: the proof act can be almost all real, the offer almost none.
4. **Fiction** (film or TV) stays under 10% of the time. It is used only as the borrowed frame, or on one feeling word ("breaks you"), and never after the turn.
5. **AI-made pictures** stay under 12%, and only for abstract ideas. Never use AI for a real person, or for a fact.
6. **Graphics built from real photos:** floating cards, grids, cut-outs in duotone, a corkboard of polaroids, a screen that shows a word. They make found pictures look designed.
7. **Never:**
   - lower-third name supers (name people by voice, by a big title, by a label under the face, or by a logo behind them);
   - charts, maps, news tickers;
   - long product screen recordings.
8. **Recurring stand-ins:**
   - banknotes in macro, burning money, a flick of bills;
   - crowds from above;
   - Earth from orbit;
   - rocket launches;
   - an eye;
   - fire;
   - silhouettes before light;
   - phones in hands;
   - chess, horses, the moon.

   Choose for the word, not for the look.

**Rights.** Every clip comes from somewhere. Name each source in the beat map (`from_where`), and tell the user that clearing the rights is theirs. Fiction clips and news footage need the most care.

## 3. Technical

- **Frame:** 1920x1080, 24 or 25 fps, the same as most sources. No slow motion and no speed ramps.
- **Grain and texture:** no added grain, light leaks or film burn. Texture comes only from the sources, or from screens: scanlines on a monitor, halftone, a fine dot screen at low opacity.
- **Off-ratio footage:** keep it at its own ratio on black, or put it on a card, in a grid or inside a screen. Never fill the sides with a blurred copy, and never stretch it.
- **Soft footage:** 31 to 67% of the running time in the measured films was no sharper than 540 lines. Do not chase resolution; the frame treatment joins soft and sharp. Keep the very softest under 0.4 s in fast runs, or make it small on a card.

## 4. Grade: one frame over every source

| Measure | Target | Seen |
|---|---|---|
| Black point (0 to 255) | 3 to 7 | 3 to 7 |
| White point | about 170 for one look, up to 227 if each source keeps its colour | 167 to 227 |
| Saturation (0 to 1) | 0.15 to 0.24 | 0.15 to 0.24 |
| Vignette, centre brighter than corners | strong for 45 to 90% of the time | 47 to 91% |
| Near-black share of the picture | about 45% | 42 to 47% |

Two ways to apply it:
- **One look:** push every source into one dim, matte frame. Holding the whites near 170 is most of it.
- **One frame:** leave each source's colour, and darken the edges hard.

Bake the grade into the footage frames when they are extracted on the Mac, so the engine draws them as they are. A first try for the ffmpeg filter is in the style file (`grade.ffmpeg`): it lowers saturation, crushes the blacks, holds the whites at about 70% and adds a vignette. Check one still of each source against the table before extracting a whole clip.

**Accent colours, one job each:**
- **Red:** conflict, danger and structure (chapter numbers, "a killer", the string on a corkboard).
- **Teal:** a brand or a group.
- **Amber:** fire, value, drive.
- **Colour inside a black-and-white picture:** only money.
- **Black and white:** a group of people, a rival or the past, 8 to 11% of the time.

## 5. Captions and type

Set all type by the standing type rule (Helvetica at -60 tracking, never italic). The measured captions were already a tight neo-grotesque.

**Running captions:**
- **Colour:** white with a faint soft shadow; no box, no outline. Set them in black only on white cards and inside an inverted frame.
- **Size:** sentence case; line height about 3.5 to 4% of the frame height (about 40 px at 1080).
- **Place:** dead centre of the frame, one line.
- **Phrase:** about 3 words (1 to 2 when the cutting is at its fastest), 6 at most.
- **Build:** one word at a time with the voice, each word placed at its final spot, so the line grows without moving. A word may sharpen from a grey blur in 3 to 4 frames, or simply appear. The line clears at the end of the phrase.
- **Across cuts:** the caption survives every cut. One phrase may run across two to four shots.
- **On light frames:** the measured films did nothing here, and white words vanished on white pictures. Do better: darken the picture under the line, or switch to black for that phrase.

**Big type, 2 to 8 moments a film, saved for the claim, the turn, a number and the punchline:**
- condensed or bold caps placed around the picture in the hook;
- one huge word with the picture inside its letters;
- a stacked title, small, big, small;
- a big number typed on;
- the peak word at 1.4 to 2.5 times caption size;
- full-frame type cards for beats: white on black, black on white, or a red numbered chapter card ("01", "02") whose number stays on over the next shot.

**Never:** lower thirds, italics, outlined type, or data graphics.

## 6. Cutting

| Measure | Target | Seen |
|---|---|---|
| Median shot | 0.35 to 0.8 s | 0.36 to 0.65 s |
| Shots a minute | 45 to 100 | 53 to 82 (picture changes, counting flashes: 51 to 96) |
| Spoken words a shot | 1.5 to 3.5 | 1.6 to 3.5 |
| Hard cuts | 85 to 96% of changes | same |

- **Cut on the phrase, not on the beat.** In all five films, cuts sat on sharp sounds no more often than chance would give. The voice decides.
- **Speed by job:**
  - slow for the borrowed frame (about 1.7 s a shot);
  - fastest on lists and "everyone" proofs (0.2 s a shot);
  - stop on the turn (a card of about 2 s);
  - medium in the thesis, fast in the offer;
  - then the mark holds.
- **Holds.** A shot over 2.4 s must carry one of: type to read, a number, motion inside a graphic, or live sound in sync. Plain stock is never held.
- **Changes other than hard cuts:**
  - a white flash with one inverted frame on act turns only, at most one per turn and about 5 or 6 in 80 s (at 10 it becomes a tic);
  - a pixel-mosaic dissolve;
  - a card that shrinks, splits or slides with motion blur;
  - a radial zoom-through;
  - a 2 or 3 frame flicker into a type card, leaving it on one inverted frame;
  - a blur that pulls sharp on entry.
- **Never:** film burn, light leaks, added shake or speed ramps.
- **Match cuts are rare.** When they happen they match a shape: an eye to a circle, a rocket to a rocket, a statuette rising out of a card.

## 7. Sound

- **Level:** mix to -14 LUFS with a loudness range of 2.5 to 3.6 LU. It is never quiet except under the mark.
- **Voice:** a steady bed about 18 dB under it.
- **Act turns:** lift the bed 3 to 6 dB at each one. The biggest lift goes on the turn card.
- **Sync:** the cuts follow the voice, so a finished voice track (or at least a timed script read at about 3 words a second) comes before the cut.

## 8. Things the measured films got wrong (do not copy)

- White captions on white pictures (fix: see section 5).
- Small words dropped from captions.
- The same stand-in meaning two opposite things in one film.
- A label on the wrong face.
- Flash frames used ten times, until they stop marking anything.
- A dead frame at the end: a long legal card, or a silent logo after the sound has ended.
- Numbers said and never shown. Set the key number in big type at least once.

## 9. The beat map

Use `templates/beats-footage-essay.json`, not the one-shot template. It is a list of acts, and each act is a list of shots. Each shot has:
- `from`, `to`: its time;
- `says`: the words of the voice under it;
- `sees`: the picture;
- `source`: one of `real`, `standin`, `graphic`, `type`, `fiction`, `ai`;
- `names`: the people or companies named in `says`;
- `from_where`: where the clip comes from;
- `big`: set when big type is on it;
- `hold`: the reason, when the shot is over 2.4 s;
- `flash`: set on the first shot of an act that opens on a flash.

`node engine/beats-check.mjs beats.json --brief brief.json` checks the numbers above before anything is cut.

After the finished video comes back, `node engine/pacing-check.mjs video.mp4 --brief brief.json` judges it with the essay pace. That pace allows the loud, fast cutting this style needs, and also counts how often the picture changes.
