---
name: vo-edit-typography
description: Set on-screen typography for voiceover-led video edits. Covers which words get set, when they land, how they are scaled, placed, treated for legibility, and moved. Use when building emphasis type, burned captions, or titles on a VO-driven edit, when auditing an editor's text work, when a cut feels noisy or redundant, or when defining a reusable type system for a channel or client.
---

# VO Edit Typography

Typography in a voiceover edit is an editorial decision before it is a design decision. The VO is the spine. Picture is subordinate to it. Type is the third voice, and it is the one most often wasted.

This skill governs that third voice.

## The governing rule

A VO edit runs three channels at once:

1. **Ear** hears the voiceover.
2. **Eye** sees the footage.
3. **Read** processes the type.

Each channel costs the viewer attention. When two channels carry the same information, one of them is wasted. When all three carry the same information, two are wasted and the cut feels loud without being dense.

So the operating rule is: **type exists to carry what the ear and eye cannot.**

That means type earns its place in four situations and almost nowhere else:

- **Precision the ear loses.** Numbers, names, dates, percentages, proper nouns, units. The ear hears "forty-one percent" and retains a vague sense of large. The eye reads 41% and keeps it.
- **A claim that needs to be fixed in place.** A thesis line, a definition, a label. Something the viewer should be able to screenshot.
- **Structure.** Chapter markers, step numbers, section titles. The viewer's map of where they are.
- **A beat the VO deliberately underplays.** The voice says something flat, the type says it loud. The gap between them is the joke, or the weight.

Everything outside those four is decoration. Decoration is the thing to cut first when a sequence feels cluttered.

## The three type layers

Treat these as separate systems with separate rules. Mixing their behaviour is the most common cause of a messy edit.

| Layer | Purpose | Driven by | Typical weight | Lives for |
| --- | --- | --- | --- | --- |
| **Captions** | Accessibility and sound-off retention | Full VO transcript | Light, small, consistent | Continuous, one fixed position |
| **Emphasis** | Editorial pointing | Selected words only | Heavy, large, variable | Short bursts tied to stress |
| **Structure** | Orientation | Script outline | Mid, small, consistent | Section-length holds |

Rules:

- Captions never change size, colour, weight or position mid-video. The moment they do, they stop reading as captions and start competing with emphasis type.
- Emphasis type never duplicates a caption that is already on screen. If captions are burned in, emphasis type must do something the caption is not doing: a different scale, a different position, a number pulled out, a graphic treatment.
- Structure type does not animate on every appearance. It enters once per section and sits.

If the edit has all three layers, confirm they are visually separable at a glance with the sound off. If they are not, collapse to two.

## Workflow

### 1. Mark the VO first

Before any type is set, listen to the VO track alone and mark the stressed syllables. Not the stressed words. The stressed syllables, because that is where type lands.

Place a marker on the attack of each stress. In a clean read there will be two to four per sentence. Those markers are the only legal in-points for emphasis type.

If the VO is unscripted or the read is flat, this step still applies. Flat reads have stresses, they are just shallower. Find them.

### 2. Select load-bearing words

Go through the transcript and mark every word that carries the meaning on its own. Test: if the word were deleted, would the sentence lose information or just lose fluency.

Keep:

- Nouns that name the subject
- Numbers, in every form
- Proper nouns
- Verbs of change (collapsed, doubled, banned, acquired)
- One adjective per sentence at most, and only if it is doing work

Cut:

- Articles, prepositions, conjunctions
- Auxiliary verbs (is, was, has, will)
- Intensifiers (very, really, actually, literally)
- Discourse glue (so, now, look, here's the thing)
- Anything the footage is already showing

**Density ceiling:** no more than one emphasis set per two seconds of VO, and no more than roughly 15 percent of total VO words set as emphasis. Past that it reads as a karaoke track and stops pointing at anything.

A set is one to four words. Four is the hard ceiling for a single emphasis card. Longer than four words is a caption, not emphasis, and it should be demoted to the caption layer.

### 3. Set the hierarchy

One dominant element per screen. Not one per element type. One, total.

Within a single emphasis set, two sizes maximum:

- **Primary** carries the stressed word.
- **Secondary** carries the context the primary needs to make sense, at 40 to 60 percent of the primary's size.

If a set needs three sizes, the set is doing two jobs. Split it into two sets on two beats.

Scale maps to vocal emphasis, not to logical importance. A word the voice pushes hard gets big type even if it is strategically minor, because the type is tracking the performance. Type that disagrees with the read feels wrong in a way viewers notice without being able to name.

### 4. Time it

This is where most VO edits fail, and it is almost always the same failure: type that enters on the word and leaves on the next cut.

**In-point:** the first frame of the stressed syllable's attack. Not the first frame of the word. For a word like "collapsed", the stress is on the second syllable, so the type lands roughly three to five frames into the word. Scrub to the waveform transient and sit on it.

**Hold:** long enough to read, short enough to clear before the next idea.

- One word: 12 frames minimum at 30fps, 10 at 24fps
- Two to three words: 20 to 30 frames
- Four words: 35 to 45 frames

**Out-point:** before the next stressed syllable, not on it. Leave at least four frames of clean frame between one emphasis set and the next. Type stacking on type is the single clearest signal of an unplanned edit.

**Never** carry emphasis type across a cut unless the cut is a cutaway inside the same spoken clause. Type that survives a cut reads as a title, and the viewer re-parses it as structure.

### 5. Place it

Anchor type to a consistent baseline or grid across the whole edit. Emphasis type that appears in a different place every time forces the eye to search, and searching costs the exact attention the type was meant to capture.

Pick one of these and hold it for the full edit:

- **Fixed anchor.** Every emphasis set appears in the same zone. Cheapest to produce, cleanest to read, correct default for high-volume work.
- **Subject-relative.** Type sits in a consistent relationship to the subject in frame (always above the shoulder, always in the negative space). Slower to produce, stronger result. Requires footage with consistent framing.

Do not mix the two inside one video.

Hard constraints regardless of anchor:

- Keep all type inside a 10 percent horizontal margin and the middle 70 percent vertically for vertical video, unless you have verified current platform UI against a live screenshot.
- Never place type over a face. Specifically never over eyes or mouth.
- Never place type where it will be read as part of something in the footage (over a sign, over a label, over existing on-screen text).

See `references/specs.md` for per-platform UI encroachment and working margins.

### 6. Treat it for legibility

The test is not whether it reads on your monitor. The test is whether it reads on a phone, at reduced brightness, over moving footage, at a glance.

In order of preference:

1. **Place it in dead space.** Reframe or reposition the shot so the type sits over an area of flat, low-detail value. This is the correct fix and it costs nothing in the render.
2. **Scrim.** A soft-edged black field at 35 to 55 percent opacity under the type, feathered well beyond the text bounds. Invisible when done right.
3. **Shadow.** Low opacity (20 to 35 percent), large blur, tight or zero offset. Reads as separation, not as a 2009 drop shadow.
4. **Stroke.** Last resort. Above roughly 3px at 1080 width it closes the counters on letters like a, e and o and the word turns into a shape. If you need a heavy stroke, you needed a scrim.

Colour:

- Default to the brightest value in the footage's palette, usually near-white, rarely pure white. Pure white on video clips and buzzes on compression.
- One accent colour per edit, used only on numbers or on the single most important word. The accent stops working the moment it appears twice in ten seconds.
- Check contrast against the darkest and brightest frames the type sits over, not the average.

### 7. Move it, or do not

Default to no motion. A hard cut-on is the correct entrance for VO-synced emphasis type, because it matches the attack of the syllable and costs the viewer nothing.

If you animate:

- Entrance duration 4 to 8 frames. Nothing longer.
- The animation must fully settle before the stressed syllable ends. Type still moving while the word finishes reads as late.
- Animate one property, not three. Position or scale or opacity. Not all of them.
- Use the same entrance for every emphasis set in the edit. Varying entrances draws attention to the motion instead of the word.
- Exits can be harder and faster than entrances. 2 to 4 frames, or a straight cut.

Per-word animation (each word popping in sequence) is a specific style, not a default. It raises the density of the read channel substantially, so if you use it, cut the emphasis density ceiling in half.

## Numbers

Numbers are the strongest case for type and the most frequently botched.

- Every number spoken in the VO is a candidate for type. Most should get it.
- Set numerals, not words. 41, not forty-one.
- Use tabular or lining figures if the family has them. Proportional figures jitter on count-ups and look broken in columns.
- Units and symbols go at a smaller size than the figure, optically aligned to the cap height or to the baseline depending on the symbol. A percent sign at full figure size overwhelms the number it modifies.
- Count-ups are justified only when the VO is describing change over time. For a static figure, cut to it hard. An animated count-up on a static number delays the information for no reason.
- A number and its label are one set, not two. Label at secondary size, directly above or below, tight leading.

## Type system defaults

Lock these per channel or per client once, then stop re-deciding.

**Families:** one family for the whole edit. Two only if the second has a clearly separate job (for example, a grotesk for emphasis and a mono for data). Never three.

Register guide:

| Register | Family type | Example characteristics |
| --- | --- | --- |
| Neutral authority | Neo-grotesk | Even stroke, closed apertures, tight spacing |
| Urgency, density | Condensed grotesk | Narrow, high x-height, set in caps |
| Institutional, legacy | Transitional serif | Moderate contrast, sharp serifs, sentence case |
| Technical, data | Mono or grotesk with mono figures | Fixed width, clear 0 and O distinction |
| Editorial, human | Humanist sans or low-contrast serif | Open apertures, calligraphic skeleton |

**Weights:** three maximum across the whole edit. Typically one heavy for emphasis, one medium for structure, one regular for captions. If you need a fourth, you are using weight to solve a hierarchy problem that scale should solve.

**Case:** caps for sets of one to three words. Sentence case for anything longer. All-caps past four words drops reading speed sharply because word shapes disappear.

**Tracking** (thousandths of an em):

- Caps at display size: +20 to +60
- Lowercase at display size: -10 to -25
- Caption-size text: 0 to +10

**Leading:**

- Display type: 0.90 to 1.00 of the point size
- Caption and structure type: 1.20 to 1.35

Defaults above are starting points. Optical judgement overrides them, always.

## Failure modes

Run this list when a VO edit feels noisy, cluttered, cheap, or exhausting.

1. **Type is subtitling the VO word for word while captions are also on.** Two channels saying one thing. Cut the emphasis layer back to numbers and claims.
2. **Type is still on screen after the VO moved to the next idea.** The viewer is reading the last thought while hearing the new one. Trim every out-point.
3. **Type enters on the word, not the stress.** Everything feels slightly early. Nudge in-points to the transient.
4. **Five weights, three families.** Lock the system and re-set.
5. **Position changes every time.** Pick an anchor.
6. **Accent colour on every set.** Reserve it for one thing.
7. **Heavy stroke on display type.** Counters are closed. Switch to a scrim.
8. **Animation longer than the hold.** The word is gone before the move finished.
9. **Type over the subject's face.** Reframe or move the type.
10. **Emphasis on adjectives and intensifiers.** "Absolutely massive" set big says nothing. The number says it.
11. **Every single word animated in sequence, at full density.** Halve the density or drop the per-word style.
12. **Type that disagrees with the vocal performance.** A word the voice throws away is set as the hero. Match the read.

## QC pass

Before the edit leaves, run these four checks in order. Each one is fast and each one catches a different class of error.

1. **Sound off, full speed.** Does the type alone carry a coherent through-line. Can you tell what the video is about. If the type reads as a random word cloud, selection failed.
2. **Sound on, eyes closed, then eyes open.** Listen once for the stresses, watch once for the landings. Any type that feels early or late, nudge.
3. **Phone, arm's length, 50 percent brightness.** Every set legible. Any that is not, fix with placement first, then scrim.
4. **Scrub the timeline at 4x.** Look only for overlap and stacking. No emphasis set should ever touch another. No type should cross a cut it was not built to cross.

Then check the system: count families, count weights, count accent-colour uses, count anchor positions. If any count is higher than this skill allows, it is not a style choice until you can say why.
