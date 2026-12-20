# Metro Media House: the editing style, broken down

Based on the five latest reels, 2026-11-29 to 2026-12-12; the three pinned posts were skipped. Each reel has a full analysis in its own folder (`<ID>/analysis.md`), with a shot-by-shot table, a transcript read from the burned-in captions, and a B-roll study.

| ID | Posted | Subject | Length | fps | Shots |
|---|---|---|---|---|---|
| [DgVKfZ-Izk7](DgVKfZ-Izk7/analysis.md) | 11-29 | Musk, Altman and OpenAI ("real life Succession") | 84.96 s | 25 | 113 |
| [DgdeNj9R-Kg](DgdeNj9R-Kg/analysis.md) | 12-02 | Buffett tribute, in his own voice | 29.46 s | 24 | 26 (31 found) |
| [Dgks-ZTIi4_](Dgks-ZTIi4_/analysis.md) | 12-05 | a16z, the Oscars, distribution beats product | 75.80 s | 25 | 103 |
| [DgseSddIpQy](DgseSddIpQy/analysis.md) | 12-08 | Anthropic, Riemann: the story is the product | 75.71 s | 24 | 99 |
| [Dg3Bctwocj_](Dg3Bctwocj_/analysis.md) | 12-12 | ANTS, the new PayPal Mafia (paid, for USVC) | 96.18 s | 23.976 | 88 |

**How this was made**
- Every number was measured:
  - `video-analysis/analyze.mjs` measured cuts, light, colour and sound;
  - the new `video-analysis/broll.mjs` measured each shot (sharpness, noise, bars, grade, vignette, motion);
  - the new `video-analysis/captions.mjs` cut out one picture per caption phrase.
- Every shot was then looked at on sheets, stills and frame strips.
- **Sound was measured and never listened to.**
- **No speech-to-text** was used: the install was blocked. The words come from the captions burned into the picture, and those are close to the voice-over.
- On-screen claims are reported as shown, not checked.

---

## 1. The style in one paragraph

These are landscape 16:9 essay reels about tech and money, told by one off-screen narrator. The voice is set as small white centred captions that build word by word. A new picture comes every half second to second, roughly one per two or three spoken words. Real footage is used whenever a person or company is named; moody stock, 3D, AI art or a famous film stands in whenever an idea is said. Everything sits inside one dark frame: crushed blacks, highlights held well below white, low saturation and a heavy vignette. One accent colour carries meaning, and a white flash plus one inverted frame marks each act turn. Big type is rare and saved for the claim, the turn and the punchline. The film opens on a famous face and a counter-intuitive claim. It borrows a famous story (a TV drama, the Oscars, a 167-year maths problem, the PayPal Mafia) and turns it into a lesson about story and distribution. It ends by selling that lesson: a PDF, the studio's own service, or a sponsor. Then the studio's mark sits on black.

---

## 2. Story

### The shape (4 of 5 reels)

| Step | Typical time | What it does | Seen in |
|---|---|---|---|
| 1. Hook claim | 0 to 4 s | A famous face plus a sentence that contradicts what you know | "Sam Altman is not the founder of OpenAI." "Building the best product is the biggest trap." "The Riemann Hypothesis stood for 167 years." The PayPal Mafia photo. |
| 2. Borrowed frame | 4 to 17 s | A well-known story the viewer already feels about | Succession (OpenAI); the Oscars and DiCaprio (a16z); two million-dollar maths problems (Anthropic); the PayPal Mafia (ANTS) |
| 3. Turn | about 15 to 40% in | One short line on a card or flash: "Startups are no different", "And that's exactly what's happening" | All four |
| 4. Evidence | middle third | Real people, real events, real screens, cut fast | All four |
| 5. Thesis | last third | The lesson in one sentence: "the culture is what people follow", "the most valuable thing isn't the model, it's the story" | All four |
| 6. The sell | last 5 to 15 s | The lesson becomes the offer | Comment STORY for a PDF (OpenAI); "that's what we handle for startups" (a16z); "we build the whole narrative operation, link in bio" (Anthropic); sponsor, comment GUIDE (ANTS) |
| 7. Studio mark | last 1.5 to 3 s | Angular "M" mark on black | Buffett, a16z, Anthropic (OpenAI ends on its CTA card, ANTS on the sponsor's legal card) |

- **The sell is always the lesson.** The essay argues that story and distribution win. The pitch says the studio builds story and distribution.
- The sponsor in ANTS is held back the same way. It first appears at 83.96 s (87% in), when the last editorial line ("almost every one of those companies is still private") becomes the sponsor's problem.

### The other shape (Buffett)

A tribute in the subject's own voice:
- a question asked by someone else;
- his answer;
- a rule, a joke and a punchline list;
- the logo.

It has no narrator, no CTA and no stock. It is short (29 s).

### Hooks, measured

| Reel | First face | Question opened | Answered |
|---|---|---|---|
| OpenAI | 0 s, Altman cut-out | Who is the real founder? | 3.8 s |
| Buffett | 0 s, the questioner; Buffett held back to 5.2 s | Who do you go to? | 8.8 s |
| a16z | 0 s, a founder photo run | Why is the best product a trap? | 3.7 s ("the best never wins") |
| Anthropic | 0 s, Riemann portrait | Who cracked it? | 5.3 s |
| ANTS | 0 s, PayPal Mafia photo | Who is the next mafia? | 6.3 s |

The opening is always a person's face, never an object or a type card. The first answer comes within 4 to 9 s, and it opens the next question straight away.

---

## 3. B-roll study

### 3a. Source mix, share of running time

| Source | OpenAI | Buffett | a16z | Anthropic | ANTS | What it is used for |
|---|---|---|---|---|---|---|
| News, event, stage | 30.3% | 49% | 7.8% | 9.8% | 6.1% | Named people at famous moments |
| Interview, podcast, talk | 17.3% | 8% | 3.0% | 0.6% | 14.8% | Named people, almost never with their own sound |
| Documentary, archival clip | in event | 8% | 4.7% | - | 14.3% | Founders young; old tours and labs |
| Photo (press, historical) | 2.0% | 29% | 5.2% | 7.6% | 5.7% | Fast runs of a person; graphic cards |
| Brand or company film | 0 | 0 | 0 | 14.5% | 11.6% | Proof that the company exists and looks good |
| Screen, UI, document | 0 | 0 | 2.2% | 10.2% | 0 | Proof: a post, a README, a chat box |
| Cinematic stock | 20.5% | 0 | 24.2% | 33.8% | about 0 | Ideas: money, crowds, fire, chess, horses, phones |
| 3D, VFX, motion graphic made for the edit | 21.8% | 5% | 28.4% | 9.5% | 17.0% | Logos, CRTs, cards, grids, corkboards |
| Type card | (in graphics) | 0 | (in graphics) | 5.1% | 15.9% | Beats and turns |
| Likely AI-made | 1.3% | 0 | 11.8% | 5.5 to 10% | 1.9% | Abstract ideas only |
| Fiction (film or TV) | 5.1% | 0 | 9.3% | 2.8% | 2.5% | The borrowed frame, or one feeling word |
| Sponsor asset | - | - | - | - | 8.9% | - |

- **Real against stand-in, by reel:** real assets fill 52% (OpenAI), 89% (Buffett), 35% (a16z), 37.5% (Anthropic) and 59% (ANTS; 78% of footage time) of the running time.
- The more an essay argues, the more it runs on stand-ins. The more it reports, the more it runs on the real archive.

### 3b. The rule that decides real against stand-in

**A name gets its real face; an idea gets a picture of the idea.** It holds in every reel, act by act:
- **Real assets go where a fact must be believed.**
  - Anthropic's proof act is 87% real; its pitch is 0% real.
  - OpenAI's twist (named people) is 8 of 9 shots real; its setup (ideas such as "kill switch" and "safest structure") is 15 of 23 shots stand-in.
- **The literal link dominates when names are said.** ANTS footage is 81% literal to the words; Buffett 56%.
- **Metaphor is one idea per word:**
  - "million dollar" → money;
  - "not an accident" → chess;
  - "heading for the same place" → horses;
  - "everyone" → phones in hands;
  - "machine" → a wall of TVs;
  - "kill switch" → an End key;
  - "walks out the door" → a dark door.
- **Who appears is not who is named on screen.** No reel adds a lower-third name super; there is one exception, a Munger super in Buffett. People are named by:
  - the voice-over;
  - a big title (the "Sam Altman" hook);
  - a company label under a face;
  - handwriting on a polaroid;
  - a logo behind a cut-out.

### 3c. Content-type bias (archival, cinematic, fictional, AI)

| Bias | Evidence | How it is used |
|---|---|---|
| **Archival and real public footage first** | Real footage 35 to 89%. Only ANTS and Buffett lean on old SD clips (ANTS archival 66% of footage). | The face and the moment, never the paperwork |
| **Dark cinematic stock for every abstract word** | 20 to 34% in the three essay reels, 0% in Buffett and ANTS | Shallow focus, low-key, scope ratio often kept with bars |
| **Fiction only as a frame or a feeling** | 0 to 9.3%; Succession (3.7 s), DiCaprio films, unnamed drama faces | Only in the first quarter, or on one feeling word ("breaks you"); never after the turn and never for a fact |
| **AI art only for the abstract** | 0 to 11.8%; never a real person | Engravings, embroidery, orbs, robot hands, mannequin heads, silhouettes with props |
| **Graphics built from real photos** | Cards, grids, corkboards, collages, cut-outs: 13 to 28% | A real asset made to look designed |
| **Avoided** | Charts and data (0 in all five, though every story has a number), product interfaces (only a chat box and a README), maps, news chyrons, the studio's own work | - |

**Recurring stand-in vocabulary** (each in at least two reels):
- **money:** banknote macros, a burning bill, a dollar stack, the eye on a bill, a duotone $100, a flick of dollar bills;
- **crowds** from above;
- **Earth from orbit;**
- **rocket launches;**
- **eyes;**
- **fire;**
- **silhouettes** before light;
- **phones in hands.**

Retro CRTs and 1980s computers are the a16z reel's own motif (21% of its time).

### 3d. Technical specs of the B-roll

| Measure | OpenAI | Buffett | a16z | Anthropic | ANTS | Reading |
|---|---|---|---|---|---|---|
| Delivered size | 1916x1078 | 1916x1078 | 1916x1078 | 1916x1078 | 1916x1080 | Landscape 16:9, even on Instagram |
| Frame rate | 25 | 24 | 25 | 24 | 23.976 | Follows the edit timeline; no slow motion, no speed ramps |
| Grain / noise (median) | 0.07 | 0.03 | 0.03 | 0.03 | 0.03 | **No added grain anywhere.** Texture comes from the sources or from screens (scanlines, static, halftone, glyphs). |
| Added texture | Fine dot screen (about 6 px), probably over everything | None | Scanlines, static, halftone on CRTs | None | None | - |
| Soft shots, first run | 11% | 41% | 14% | 18% | 16% | Too low: the sharp captions raised the reading |
| Soft shots, corrected (560 lines or less, share of time) | **43%** | **67%** | **39%** | **57%** | **31%** | About half the footage carries no more detail than a 540-line picture |
| Median real sharpness, corrected | 539 | 539 | 832 | 539 | 1080 | Out of 1078 to 1080 |
| Off-ratio footage | 41% (letterbox 16, pillarbox 10, borders) | 7% pillarbox | 18% (pillarbox 12, letterbox 6) | 22% (pillarbox 14, letterbox 8) plus cards | a few pillarboxes; cards | **Kept at its own ratio on black.** Never a blurred fill, never a stretch. |
| Black and white | 11% | 8% | 9% | 8% | 24% (9.3% pictures) | For a group, a rival or the past |

**3d-note.**
- The first run of `broll.mjs` read sharpness over the whole frame. The pin-sharp burned-in captions made soft archival footage read as full resolution: a median of 1078 lines in every reel.
- The tool now leaves the caption band out, and all five reels were measured again into `v2/`.
- With the caption band left out, the soft share roughly doubled or tripled: OpenAI 11 → 43%, Buffett 41 → 67%, a16z 14 → 39%, Anthropic 18 → 57%, ANTS 16 → 31%.
- In three of the five reels, the median shot holds no more real detail than a 540-line picture scaled up.
- "Soft" here means the picture loses nothing when halved, so it also catches:
  - shallow-focus stock;
  - motion blur;
  - very dark frames.
- It does not prove an upscale on its own, but by eye most soft shots are upscaled web video, old SD or compressed clips.
- The ANTS figure is the least reliable. Its many type cards are sharp, and the tool reads some of them as small pictures.
- The per-reel `analysis.md` files were written from the first run. The corrected tables are in `v2/<ID>/broll.md`.

**What this means for the style:** the reels are delivered at 1080 but mostly made of 540 to 720-line footage. Sharpness is not part of the look. The crushed blacks, dim whites, vignette and small centred captions make soft and sharp sources sit together.

**How soft and mismatched sources are handled:**
1. **Left soft, never sharpened or hidden by grain.** Buffett opens on 8 s of upscaled SD. Anthropic shows a 227-line AI shot full screen for 1.17 s.
2. **Hidden by speed.** In a16z all 9 shots under 400 lines last 0.4 s or less. Soft shots are kept to 0.12 to 0.3 s in fast runs.
3. **Made small.** Weak sources sit on floating cards, in grids, inside a CRT or on a polaroid.
4. **Joined by one frame treatment:** crushed blacks, held-down whites and a heavy vignette. The colour grade does not have to match.

### 3e. Grade bias

| Measure | OpenAI | Buffett | a16z | Anthropic | ANTS |
|---|---|---|---|---|---|
| Black point | 3 | 5 | 7 | 4 | 7 |
| White point | **167** | 220 | 227 | **170** | 200 |
| Saturation | 0.15 | 0.24 | 0.16 | 0.19 | 0.16 |
| Warmth (red minus blue) | +4.7 | +8 | +6.7 | **-5** | +1.7 |
| Shadows / highlights tint | +2 / +4.5 | +2.6 / **+20.8** | +4 / +15.8 | **-8.7** / +2 | 0 / -1 |
| Vignette median (strong share) | 26 (47%) | 66 (**91%**) | 53 (80%) | 43 (70%) | 9 (about a third) |
| Share near black | 47% | 42% | 45% | 47% | 29% |

**What is common to all five:**
- crushed blacks (black point 3 to 7);
- low saturation (0.15 to 0.24);
- no split toning except where noted;
- no added grain;
- a dark world: 42 to 47% of the pixels near black in the four narrated or tribute reels.

**What varies, and how:**
- **"One look" reels** (OpenAI, Anthropic) hold whites down to about 170 and push every source into one dim, matte frame.
  - OpenAI is neutral-warm.
  - Anthropic is teal in the shadows (teal 56% of the time). It pushes stock and even a real Nasdaq shot hard to cyan, while leaving the brand film untouched.
- **"One frame" reels** (Buffett, a16z) leave each source's colour but add a heavy vignette and edge darkening. Buffett's warmth ranges from -2 to +47 across shots two seconds apart.
- **"Light hand" reel** (ANTS, sponsored): no global look and little vignette. Each source keeps its colour, and black and white is used for crowds of people.

**Accent colours, one job each:**
- **Red:** danger, betrayal, conflict and structure: "A KILLER", "NEVER WINS", the 01/02 chapter cards, corkboard string.
- **Teal or cyan:** a brand (OpenAI's opening card) or a group (duotone founders).
- **Amber or orange:** fire, value, drive: rockets, the glowing chip, the a16z run, the guide folder.
- **Sponsor blue:** only in the sponsor's 12 s.
- **Colour inside black and white:** money only.

### 3f. Treatments on the footage

| Treatment | OpenAI | Buffett | a16z | Anthropic | ANTS |
|---|---|---|---|---|---|
| White flash plus one inverted frame on act turns | 6 | - | 2 flashes | 8 (+2 near-white) | inverted exits, overexposed entries (at least 15) |
| Mosaic / pixel reveal or dissolve | yes | - | yes | yes | yes |
| Cut-outs of people | yes | - | yes (duotone) | yes (duotone collage) | - |
| Floating cards, frames in frame | yes | - | yes | yes | yes (grid, corkboard) |
| HUD tracking boxes, arcs, x/y tags | 6 shots | - | crowd, terrain | 4 shots | - |
| Duotone / gradient map | sepia, red | - | cyan | 7 shots | - |
| Glitch (RGB split, glyph scramble, smear) | logo | - | several | split screen | - |
| Blur-in, focus pull on entry | - | 6 | - | - | blur-in on words |
| Digital push / drift on found footage | some | most | some | most | grid and corkboard moves |
| **Never:** film burn, light leaks, added grain, shake (one handheld CRT aside), speed ramps, blurred-fill backgrounds | | | | | |

---

## 4. Captions and type

### Running captions (the narrator)

| Trait | Rule | Range seen |
|---|---|---|
| Face | Neo-grotesque sans, medium to bold (Helvetica Neue, SF Pro or Inter look) | All five |
| Case | Sentence case | Buffett: UPPERCASE |
| Tracking | Tight, letters nearly touching (about -40 to -60) | - |
| Colour | Pure white, faint soft shadow, no outline, no box | Black only on white cards or bands, and inside inverted frames |
| Size | Line about 3.5 to 4% of frame height; cap height about 3% | Buffett 3.6% |
| Position | **Dead centre of the frame**, one line, over the subject | Buffett: bottom centre, then lower left, then right |
| Phrase length | 3 words (median); 1 to 2 in the fastest reel (a16z) | Buffett 5 |
| Build | Word by word, each word placed at its final spot. Pops in (OpenAI, Anthropic) or sharpens from a grey blurred ghost in 3 to 4 frames (ANTS, Buffett). | - |
| Clear | The whole line clears at the phrase end | Buffett rolls word by word |
| Across cuts | **Always survives the cut**; one phrase often spans 2 to 4 shots | - |
| Light backgrounds | **No fix**: white on white loses contrast | A flaw in every reel |

### Big type

- **About 6 moments a film, in a different face:**
  - condensed bold caps (Bebas or Anton look) for kinetic titles;
  - huge words with picture inside ("A KILLER");
  - stacked small-big-small titles ("The / Riemann / Hypothesis");
  - typed big numbers ("$10,000,000,000");
  - a 1.4x to 2.5x scale break on the peak word.
- **Full-frame type cards mark beats:**
  - ANTS: 9 cards, 15.9% of the time;
  - a16z: red numbered chapter cards "01", "02";
  - OpenAI: black one-word cards and white curved bands.
- **Never:** lower-thirds, data graphics, italic, outline type.

---

## 5. Cutting and pace

| Reel | Shots a minute | Median shot | Under 0.5 s | Words a shot | Longest hold |
|---|---|---|---|---|---|
| OpenAI | 80 | 0.64 s | 32% | 2.4 | 2.64 s (drama line) |
| Buffett | 53 (26 units) | 0.63 s | 12% | 3.5 | 5.21 s (sync questioner) |
| a16z | 82 | **0.36 s** | **59%** | 1.6 | 4.2 s (collage) |
| Anthropic | 78 | 0.63 s | 39% | 2.3 | 2.79 s (collage, end card) |
| ANTS | 55 | 0.65 s | 14% | 2.6 | 6.88 s (portrait grid) |

- **Cut on words, not on beats.** In every reel, sharp sounds sit next to cuts no more often than by chance (69 against 68%, 86 against 83%, 73 against 70%, 70 against 68%). The phrase decides the cut.
- **Pace follows the job of the act:**
  - the borrowed frame and the hook are slow (a16z's analogy: 1.74 s median);
  - lists and "everyone" proofs are fastest (0.20 s; 10 phone shots in 1.7 s);
  - the turn stops (a 2 s card);
  - the thesis medium, the pitch fast, then a hold on the mark.
- **Every hold over about 2.4 s carries type to read, a number, a move inside a graphic, or live sync sound.** Plain stock is never held.
- **Hard cuts are 85 to 96% of changes.** The rest:
  - flash plus inverted frame (turns);
  - mosaic dissolves;
  - card moves;
  - zoom-through;
  - flicker into a card;
  - one or two soft dissolves at most.
- **Match cuts are rare,** and mostly on subject or shape: eye to grid, orb to sun to fire, rocket to rocket, Oscar out of a card.

---

## 6. Sound (measured, not listened to)

| Reel | Loudness | Range | Peak | Sides vs centre |
|---|---|---|---|---|
| OpenAI | -14.3 LUFS | 3.0 LU | -0.6 dB | -14.9 dB |
| Buffett | -14.1 | 5.2 | -1.9 | -15.5 |
| a16z | -14.4 | 2.6 | +0.3 | -14.1 |
| Anthropic | -14.4 | 3.3 | +0.1 | -9.8 |
| ANTS | -14.3 | 3.6 | -0.5 | -13.8 |

- **Mastered to about -14 LUFS with a very flat range** (2.6 to 3.6 LU in the narrated reels): voice over a steady bed, never quiet.
- **Level steps of +3 to +6 dB fall on story turns.**
  - OpenAI: the betrayal and the comeback.
  - a16z: the OpenAI turn and chapter 02.
  - Anthropic: the thesis and the pitch.
  - ANTS: the black turn card (+6 dB).
  - This suggests the music rises at act turns. It is a measurement, not a listening result.
- The sound is silent only under the end mark, if at all.
- The tempo readings are unreliable (pulse 0.04 to 0.28), so cutting on the beat cannot be judged. The sync numbers above say there is none.

---

## 7. Variations the style allows

| Lever | Essay with pitch (OpenAI, a16z, Anthropic) | Report with sponsor (ANTS) | Tribute (Buffett) |
|---|---|---|---|
| Voice | Narrator | Narrator | The subject |
| Real assets | 35 to 52% | 59% (78% of footage) | 89% |
| Stock + AI | 26 to 44% | about 2% | 0 |
| Grade | One look (dim, matte) or one frame | Light hand, B&W for groups | One frame (vignette) |
| Graphics | Cut-outs, HUD, CRTs, duotone | Grids, corkboard, type cards | None but the logo |
| Median shot | 0.36 to 0.64 s | 0.65 s | 0.63 s |
| End | Studio pitch or lead magnet, then mark | Sponsor, legal card | Mark |

---

## 8. Flaws they repeat (do not copy)

- White captions on white or washed frames, with no dark switch. Seen in every reel.
- Small words dropped from captions ("[is] the most powerful", "so no [one] could").
- Soft archive left full screen next to sharp 4K, with no rule for when.
- AI clichés (robot hand in the Creation of Adam pose, glowing android) in reels about credibility.
- The same stand-in meaning two opposite things (the rocket as failure, then as the promise).
- Labels on the wrong face ("Elon" on Palmer Luckey).
- The flash plus invert used 8 to 10 times, until it is a tic.
- Endings that hold a dead frame (a 5.1 s legal card; a silent logo).
- Numbers said but never shown: no charts anywhere.

---

## 9. Rulebook: measurable rules to rebuild the style

Each rule gives the target and the range seen across the five reels.

**Story**
1. Open on a famous face plus a claim that contradicts what the viewer knows. Answer within 4 to 9 s, and open the next question with the answer.
2. Borrow one famous story (drama, award, history) for the first 15 to 20% of the film. Drop fiction completely after the turn.
3. Mark the turn with a short sentence on a full-frame card or a flash, at 15 to 45% of the running time.
4. Make the closing offer the same thing as the lesson. Hold any sponsor until the last 13 to 15%, and bring it in with the edit's own transitions and type.

**Pictures**

5. A named person or company: real footage or a real photo of them, at a recognisable public moment.
6. An idea: one stand-in picture per idea word. Use dark cinematic stock first, AI only for the abstract, and never AI for a real person.
7. Real assets: 35 to 60% of the time in an essay, up to 89% in a tribute. Put them where a fact must be believed. The pitch may be all metaphor.
8. Fiction: no more than 10% of the time, only as the borrowed frame or on one feeling word.
9. No charts, maps, chyrons or name supers. Name people by the voice-over, a big title, a label under the face, or a logo behind them.

**Technical**

10. Deliver landscape 1916 to 1920 x 1078 to 1080, at the timeline's 24 or 25 fps. No speed ramps.
11. No added grain, light leaks or film burn. Texture only from sources or from screens (scanlines, halftone, a fine dot screen).
12. Keep off-ratio footage at its own ratio on black, or put it on a card, a grid or a screen. Never a blurred fill.
13. Leave soft archive soft. Do not chase resolution: 31 to 67% of the running time is footage with no more than 540 lines of real detail. Keep the softest under about 0.4 s in fast runs, or make it small inside a frame.

**Grade**

14. Black point 3 to 7; white point about 170 for the "one look" or up to 220 to 227 for the "one frame"; saturation 0.15 to 0.24.
15. A strong vignette (centre about 25 to 65 levels brighter than the corners) over most of the running time (47 to 91%).
16. One accent colour per meaning. Red is for conflict and structure. Colour inside black and white is for money only.
17. Black and white is for groups of people, the rival or the past: 8 to 11% of the time (24% when type cards count).

**Type**

18. Captions: neo-grotesque, white, sentence case, tight tracking, about 3.5 to 4% of frame height, dead centre, about 3 words a phrase, built word by word into a fixed line. They survive every cut.
19. Big type about 6 times a film, each a different treatment, saved for the claim, the turn, a number and the punchline.

**Cutting**

20. Median shot 0.36 to 0.65 s; about 55 to 82 shots a minute; 1.6 to 2.6 spoken words a shot.
21. Cut on the phrase, not the beat.
22. Slow for the borrowed frame, fastest on lists and "everyone" proofs, stop on the turn.
23. Every hold over about 2.4 s must carry type, a number, motion inside a graphic, or sync sound.
24. 85 to 96% hard cuts. A white flash plus one inverted frame only on act turns: about 5 or 6 in 80 s, not 10.

**Sound and end**

25. Mix to -14 LUFS with a 2.5 to 3.5 LU range. Lift the bed +3 to +6 dB on act turns.
26. End on the offer, then the studio's mark on black for 1.5 to 3 s.

---

## 10. What was not checked

- **Sound:** measured, never listened to. Music, effects and the voice were never heard. Level steps are read as music lifts, which is a guess.
- **Words:** the transcripts come from burned-in captions, read from crops. A few fast words are marked [?] or added from context. Speech-to-text could not be installed.
- **Sources:** names of films, people and companies are given only where they are certain. "Likely AI-made" is a judgement from visible tells, and some may be artist 3D. Stock libraries were not traced.
- **Fonts:** guessed by eye, not identified.
- **Sample size:** 5 reels over 2 weeks. Trends over time cannot be claimed.
- **Shot boundaries:** `broll.mjs` over-splits some shots and merges others. The agents corrected these by eye where it mattered (for example Buffett: 26 units, not 31).
