# Rosaville: visual style sheet for social posts

For human editors. Taken from the two finished films, measured with `video-analysis/analyze.mjs` and checked against the film and site source in `projects/rosaville` (read only).

- **Meet** (`Rosaville_Meet_16x9.mp4`): 17 s, 1920 x 1080. Bright: hot pink, violet and coral on blush-white paper, plus one dark night scene.
- **Launch** (`Rosaville_Launch_9x16_Waitlist.mp4`): 21.6 s, 1080 x 1920. Quiet: one plum and its tints on pale pink paper, ends on the serif wordmark and a "Join the waitlist" button.

Rule of thumb: **plum is the brand, pink is the party.** The plum system comes straight from rosaville.ai and is the default. The pink and violet system was redrawn for Meet and is not on the site, so keep it for hype moments.

---

## 1. Palette

### Shared base (both films)

| Role | Hex | Notes |
|---|---|---|
| Paper | `#fffafb` | Blush white, never pure `#ffffff` as a background |
| Ink | `#14081e` | All dark type, the CTA button. Never pure black |
| Muted ink | `#4d4456` | Small labels, captions |
| White | `#ffffff` | Type on plum, on pink fields and on the night scene |

### Plum system (Launch, the default)

| Role | Hex | Notes |
|---|---|---|
| Plum, logo | `#8e0f66` | The mark as it shows in the film (measured about `#8a0e66`) |
| Plum, UI accent | `#961e68` | Site token: highlight bars, chart line, the dot on "WHY?" |
| Deep plum | `#7d1857` | Pressed or dark state |
| Night plum | `#4d0f37` | Darkest tile, white type on it |
| Tint 6 | `#ae4d89` | Thin icons and strokes |
| Tint 5 | `#c77dab` | Mid tile, rings |
| Tint 4 | `#d9a7c6` | Light tile, haze |
| Tint 3 | `#ead2df` | Paper shade, lower half of frame |
| Tint 2 | `#f1dfe9` | Paper shade |
| Tint 1 | `#f6ebf1` | Paper shade, top of frame |

The four reasons are always four shades of the one plum: **Hook** `#961e68`, **Topic** `#4d0f37`, **Format** `#c77dab`, **Style** `#d9a7c6`. White type on Hook and Topic, ink on Format and Style.
Measured on screen: 57 % `#f6ebf0` paper, 31 % `#e6ccdb` paper shade, saturation 0.09. The frame is almost all paper, and plum is used in small, sharp amounts.

### Pink system (Meet, hype only)

| Role | Hex | Notes |
|---|---|---|
| Hot pink | `#f758a7` | As it renders (source `#ff4fa8`). 13 % of the film; full-bleed fields and spheres |
| Violet | `#a08bff` | Logo field and haze (renders `#a98cf8`) |
| Deep violet | `#7a5cff` | Spheres in the night scene |
| Coral | `#ff9672` | Warm core of the bloom (renders `#fc838a`) |
| Blush | `#ffc4e0` | Soft fill between pink and paper |
| Night | `#14081e` | The dark scene renders as `#200c2a` to `#2b072d` with haze |

Gradient direction is always **violet, then pink, then coral**, cool to warm, left to right or top to bottom (the word "Meet", the logo bloom, the "Clearer" field).

### Which to use where

- **Plum:** product and UI posts, data and "why it worked" posts, tips, end cards, every CTA, anything 4:5 in the feed. Default for all posts.
- **Pink:** launch teasers, announcements, one big kinetic word ("Meet", "Clearer"). At most one pink field per post, then back to paper.
- **Never mix** plum UI with pink fields in one post. Both share paper, ink and the mark, so a series can move between them post to post.

---

## 2. Type

- **All film type: Helvetica, tracking -60 (-0.06 em). Never italic or slanted, not even numbers.** On the Linux machine use Nimbus Sans (same widths); the Mac draws Helvetica.
- **Weights:** Bold 700 for headlines, big words, numbers and the CTA. Regular 400 only for small connecting lines (Meet: "Most creators on social media", "guess what to post", "Join", "tracking").
- **Case:** sentence case, full stop at the end of a headline ("Know what to post."). Caps only for one-word shouts ("WHY?").
- **Sizes against the frame:**
  - 9:16: headline 84 px of 1080 wide, two lines, line height about 1.03 (baselines 86 px apart). CTA 54 px. One-word shout about 150 to 160 px.
  - 16:9: big word 300 to 470 px of 1080 high; small line 66 to 98 px; counter 340 px.
- **Colour:** ink on paper; white on plum, pink and night. Big pink-system words may carry the violet to coral gradient.
- **Line breaks:** short lines, two at most, broken by sense ("Know what / to post next.").

### Wordmark (separate from film type)

- **Official wordmark is the serif one** from the site (`site/rosaville-wordmark.png`): "Rosaville" in an ink serif (`#14081e`) beside the four-petal mark in plum `#8e0f66`. Launch uses this one on its end card. Use it on every end card and in any plum post. Never retype it in Helvetica or any other face. Place the image.
- **Meet's sans lockup** (mark plus "Rosaville" in Helvetica Bold, all white on the violet and pink bloom) belongs to the pink system only, and only on a coloured field. Do not use it on paper.
- **The mark alone** (four petals, clockwise Format, Hook, Style, Topic) may sit inline in a line of text at cap height (Meet 1.9 s: "Most creators [mark] on social media") or large and cropped at 10 % opacity behind the end card (Launch).

---

## 3. Layout and safe margins

Both films keep one idea per frame and lots of empty paper.

### 9:16 (1080 x 1920), from Launch

- Grid: **margins 90 px left and right, four columns of 210 px, gutters 20 px** (90 + 4 x 210 + 3 x 20 + 90 = 1080).
- Type sits **flush left on the 90 px margin**. Headlines in the upper third, objects (tiles, chart line) below and to the right.
- End card: mark and wordmark around y 800, headline at y 990 and 1076, button at y 1200. All content between y 740 and 1260.
- Platform overlays (platform conventions, not measured from the films): keep words and logo out of the **top 250 px**, the **bottom 420 px** and the **right 140 px** (buttons). For the profile grid, which shows the middle 3:4 (1080 x 1440), keep the headline inside y 240 to 1680.

### 4:5 (1080 x 1350), no film exists, so this applies the same grid

- Same 90 px side margins and four-column grid. Keep 90 px top and bottom as well.
- The profile grid may show only the middle 3:4 (about 1012 x 1350), so keep text more than 120 px from the left and right edges.
- Headline top-left, one object or number in the middle, the wordmark bottom-left only on a last slide.

### 16:9, from Meet

- Everything is **centred on one line**, at the middle of the frame. Hazes and spheres stay at the edges and crop off-frame.

---

## 4. Numbers and multipliers

- **Multiplier:** one decimal and the real multiplication sign: `3.0×`, `1.1×`, `2.8×`. Never "3x", never "300 %". Bold, ink, with a small Regular label under it: "your typical post".
- **Rows:** reason, value, multiplier in a table (Format / 30 to 40s / 1.0×). The winning row gets a plum `#961e68` bar with white type, and the others stay white with ink.
- **Bars:** "Typical" as a pale dashed tint, the result as a solid plum bar beside it.
- **Big counters (Meet):** Helvetica Bold, thousands comma (18,900), ink with a slight plum tint. The number rolls up and changes once per frame, so blur never mixes two numbers. A pink chart line draws in underneath, with a violet to pink gradient fill.
- **Label every figure** with what it is and that it is an example ("median views", "example cohort from rosaville.ai"). The site does not claim a style causes a result, so never promise growth.
- Only Rosaville's own example figures. Never show another account's view counts. Show other accounts only as multiples.

---

## 5. Motion

### How type enters

- **Rise (Launch, the house move):** each letter slides up into place from under an invisible line (masked), 0.42 s each, starting 0.024 s apart, fast start and soft landing (expo-out). The second line starts 0.08 s after the first.
- **Word by word (Meet):** words join one at a time on the beat, each 0.12 to 0.2 s, rising 16 to 30 px as they fade in.
- **Typed (Meet):** a short line typed letter by letter with a thin pink cursor, then framed by two big gradient brackets.
- **Scatter (Meet):** letters arrive from slightly different heights, 0.022 s apart ("tracking").
- **Exits:** speed up as they leave (ease out of frame, often a slight shrink to 0.7 to 0.76). Nothing fades out slowly.

### Cut rhythm

- **Launch: no hard cuts.** One continuous shot. Each scene turns into the next through an object: the dot falls into a sphere and the camera flies into it, a post card shrinks into a ring, the ring curls into four petals, the petals become the mark. Cut to 138 bpm: one bar is 1.304 s, and lines land on the bar or half bar.
- **Meet: 3 hard cuts** (6.93 s, 8.83 s, 16.4 s), each a full change of colour world (paper, then the violet logo field, then night and pink, then paper). Inside a world, words change every 0.15 to 0.5 s.
- **Holds:** the longest calm moment in both films is 1.5 s. Read-time holds go on the logo and the end card only.
- **Sound:** in Meet, 61 % of fast picture moments have a sound hit within 0.1 s (a random moment would in 23 %), so effects follow the picture. In Launch the measure shows no link (11 % against 10 %). (Sound measured, not listened to.)
- **Fast moves get motion blur**, not strobing copies.

---

## 6. Texture and light

- **Paper, not flat colour.** Launch paper has slow, soft diagonal light folds that move through the tints (`#fffafb` to `#d9a7c6`), lighter at the top. The corners are 17 levels brighter than the centre.
- **Haze:** big soft radial blooms of pink (Meet) or tint 4 (Launch) at the frame edges, drifting slowly. They are never sharp shapes.
- **Gloss:** spheres and tiles have a soft highlight and a soft plum-tinted shadow. One light flare per film at most (Meet, 10.2 s).
- **Grain:** a fine dither only (Launch grain 0.06 plus dither 2.5, Meet dither 1.6 in source). The measure shows 0 levels after compression. No visible film grain, no bloom on paper (it washes the plum out).

---

## 7. Do not

- Do not use italics, slanted numbers, or any face other than Helvetica for film type.
- Do not retype the wordmark. Place the serif image, and keep the sans lockup for pink fields only.
- Do not use pure black or pure white as a background. Use ink `#14081e` and paper `#fffafb`.
- Do not mix plum UI and hot pink fields in one post.
- Do not use more than one pink field per post, and do not put plum type on pink.
- Do not write "3x" or percentages for multipliers. Use `3.0×`.
- Do not show figures without a label, or promise growth.
- Do not show another account's covers, names, view counts or exact lines (the Launch film's opening and "why it worked" sections contain some; do not reuse those frames). Rebuild them as plain mocks and show only multiples.
- Do not centre type in 9:16 or 4:5. Use flush left on the 90 px margin (centring is for 16:9 only).
- Do not use slow fades, drop shadows on type, outlines or emoji.
- Do not hold any non-final frame longer than about 1.5 s.

---

## 8. Reference frames

In `/tmp/claude-1000/s/241872891474/scratchpad/five/briefs/brand_frames/` (JPG, 900 px wide). Only Rosaville type, mark, UI and abstract graphics.

| File | Film, time | Shows |
|---|---|---|
| `01_meet_small_line_on_paper_with_brackets.jpg` | Meet 4.25 s | Regular-weight small line, centred on paper, framed by violet to pink gradient brackets. The quiet setup state |
| `02_meet_title_word_violet_pink_coral_gradient.jpg` | Meet 6.4 s | One big Bold word with the violet, pink and coral gradient, pink haze at the edges |
| `03_meet_sans_wordmark_white_on_violet_pink_bloom.jpg` | Meet 8.1 s | Pink-system lockup: white mark and Helvetica Bold "Rosaville" on the violet field with the pink and coral bloom rising |
| `04_meet_big_word_on_hot_pink_field.jpg` | Meet 10.6 s | Full-bleed hot pink field, violet corners, white Bold word. The one-pink-field-per-post moment |
| `05_meet_counter_number_with_chart_line.jpg` | Meet 16.1 s | Big Bold counter with thousands comma and the pink chart line with gradient fill underneath (Rosaville's own example figure) |
| `06_launch_why_ink_with_plum_dot.jpg` | Launch 5.9 s | One-word caps shout in ink, flush left, with the question mark's dot in plum. Pale paper |
| `07_launch_flush_left_headline_with_four_plum_tiles.jpg` | Launch 13.6 s | Two-line flush-left headline on the 90 px margin, the four reason tiles in four plum shades, and the plum chart line |
| `08_launch_end_card_serif_wordmark_and_waitlist_button.jpg` | Launch 21.06 s | End card: plum mark plus serif ink wordmark, two-line headline, ink pill button with white type, large cropped mark at low opacity behind |
