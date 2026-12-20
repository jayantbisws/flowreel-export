# HeyClicky: the full brand document

Everything found about the brand, its design language, its films, and the kits you can build with. Researched on 14 December 2026 from the live site and its code, the open-source app, the studio's case study, the filmmaker's site, 64 videos and the press.

**How sure is each thing?** Values marked **code** were read from the site's CSS or the app's source. **Measured** came from the video files. **Seen** was judged by eye. **Claimed** is what a company or article says and was not checked further. Open questions are in section 19.

## Contents

1. [At a glance](#1-at-a-glance) · 2. [Company](#2-company) · 3. [The idea behind the design](#3-the-idea-behind-the-design) · 4. [Logo](#4-logo) · 5. [Colour](#5-colour) · 6. [Type](#6-type) · 7. [Shape, light and depth](#7-shape-light-and-depth) · 8. [Layout](#8-layout) · 9. [Components](#9-components) · 10. [Pictures and props](#10-pictures-and-props) · 11. [Motion on the site](#11-motion-on-the-site) · 12. [The buddy](#12-the-buddy) · 13. [The app today](#13-the-app-today) · 14. [Voice and words](#14-voice-and-words) · 15. [The films](#15-the-films) · 16. [Sound](#16-sound) · 17. [UI kits and resources](#17-ui-kits-and-resources) · 18. [What this means for a film](#18-what-this-means-for-a-film) · 19. [Unsure or conflicting](#19-unsure-or-conflicting) · 20. [Sources](#20-sources)

---

## 1. At a glance

| | |
|---|---|
| **What it is** | An AI buddy for Mac and Windows. Hold a key, talk, and it sees your screen, answers aloud, points, draws, and does jobs for you |
| **Tagline** | "an ai buddy that lives on your computer" |
| **Design goal, in their words** | "make it feel like the computer we fell in love with" |
| **Style** | The internet and desktops of about 2000 to 2009: glossy Aqua buttons, window frames, green hills under clouds, stickers. Placed on a very clean, pale, modern page |
| **Logo** | A face made of keyboard symbols. Eyes shut, it is the Mac option key ⌥. Eyes open, it has the ^ of the control key |
| **Main colours** | Black on #f5f5f5, link blue #0f7fff, glossy sky-blue buttons, cursor blue #3380ff |
| **Type** | Inter on the site, letter spacing −0.03em. Lato Bold in the films, spaced even tighter. All lowercase |
| **Character** | A small glowing triangle beside your mouse. It becomes sound bars, then a spinner, then flies in an arc to point at things |
| **Films** | Warm, funny, real people, real screens, cuts on the beat, short white captions, plain end card |
| **Public brand kit** | **None.** No press page, no Figma file, no downloadable logo pack was found |

---

## 2. Company

- **Name:** written "heyclicky" in the brand and "HeyClicky" in running text. Until July 2026 it was "Clicky".
- **Company:** Humansongs, Inc., San Francisco. **Founder:** Farza Majeed, who earlier ran Buildspace.
- **Backing:** Y Combinator, Spring 2026 batch (P26), partner Aaron Epstein. Also listed in the portfolio of Founders, Inc.
- **Start:** grew out of the open-source app [farzaa/clicky](https://github.com/farzaa/clicky) (created 7 April 2026, MIT licence, 8,117 stars when checked).
- **Mission, from the note on the home page:** everyone has the same AI models, so what is missing is a better interface. They want to break out of chat windows and terminals and make the AI interface "the next billion people will use".
- **YC one-liner:** "The simplest interface in the world to talk AI models + spawn agents".

**What it does:** answers by voice about what is on screen · points at and circles things · draws diagrams and 3D models over any app · walks you through steps · runs agents you start by voice, with 100+ connected apps · dictation in 117 languages · voices in 130+ languages · routines · morning suggestions · controls the computer.

**Plans:** free $0 · pro $20 a month, or $16 paid yearly · max $100, or $80 paid yearly · half price on the first month of pro for students and people building their own project.

**Needs:** macOS Sonoma 14.2 or later, or Windows 10/11.

**Claimed size:** "80,000+" users on the site. The Windows film names 43,000 people on the waitlist.

**Where:** [site](https://www.heyclicky.com/) · Instagram `_heyclicky` · X `heyclicky` · LinkedIn `heyclicky` · YouTube `@HeyClicky` · hi@heyclicky.com

**Who made the brand**

| Who | What |
|---|---|
| [Outpace Studios](https://outpacestudios.com/work/heyclicky) | Brand, website, product and motion, 2026 |
| [Vikrant Patankar](https://vikpat.com/) | Films: writes, directs, shoots, edits and colours them (their own site) |
| Farza Majeed | Face and voice of most films |

The site has an [Awwwards Honorable Mention](https://www.awwwards.com/sites/heyclicky) (3 August 2026), tagged retro, colourful, sound, microinteractions and WebGL.

---

## 3. The idea behind the design

The studio says the brand "takes its cues from Y2K's internet". The launch film opens with the same thought being typed into a note: missing the era when computers and the internet felt new. It ends with the hope that the product makes you feel like a curious 12-year-old again.

Five principles follow, each visible in the work:

1. **An old computer, remembered kindly.** Gloss, window frames, folders, wallpaper hills. Always crisp and well spaced, never dirty, glitchy or pixelated.
2. **Calm page, loud toys.** The background is nearly white and the type is black. The colour lives in small objects scattered on it.
3. **The computer is a desktop you can play with.** Windows can be dragged, the trash shakes, the beachball spins, the rainbow of folders ripples.
4. **It has a face and manners.** The logo blinks and looks around. The buddy says "on it!" and "nah" is a valid answer.
5. **Made by people.** The team, the office and jokes are part of the brand. Films show real hands on real keys.

**What it is not:** no dark "AI" gradients, no purple glow, no robots, no sparkles icon as a symbol, no corporate stock pictures, no capital-letter headlines.

---

## 4. Logo

**Meaning.** You hold **control + option** to talk. The studio describes the logo as the ctrl, option and happy-face keys. In the code it has two states:

- **Eyes shut** it is exactly the Mac option symbol **⌥**.
- **Eyes open** both flat strokes turn into **^**, the control symbol, and a face appears: `⌥ → ^_^`.

The Windows 1.1.7 film ends on this: first ⌥, then the face opens its eyes.

**Drawing (code).** View box 48 x 31, black line 3 wide, round ends and corners, no fill.

```svg
<svg viewBox="0 0 48 31" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
  <!-- eyes open -->
  <path d="M9.5 12.4 L14.5 6.5 L24.3 23.3"/>   <!-- left eye and nose line -->
  <path d="M24.3 23.3 L33.4 23.3"/>            <!-- mouth -->
  <path d="M27.1 12.4 L32.86 6.5 L38.4 12.4"/> <!-- right eye -->
  <!-- eyes shut: replace the first and last path with
       M9.5 9.5 L14.5 9.5 L24.3 23.3   and   M27.1 9.5 L32.86 9.5 L38.4 9.5 -->
</svg>
```

**Living logo (code).** A 7-second loop. It leans left and right (skew ±7°) while the right eye moves 1 px with it, blinks twice at about 60% and 66% of the loop, and squashes a little on the blink (height 0.95, width 1.011) with `cubic-bezier(.34,1.75,.6,1)`.

In the studio's demo the mark follows the mouse: it leans toward the pointer and bends like rubber, up to a clear tilt.

**Forms**

| Form | Where |
|---|---|
| Black mark, no text | Site header, 54 x 35 px (44 x 28 on phones) |
| White mark on blue sky with clouds | App icon, laptop sticker, phone app |
| White mark on a solid colour photo | Five framed posters: red flowers, blue sky, yellow sunflowers, green grass, silver |
| Word "heyclicky" in Inter Medium | Site hero, very large |
| Word "heyclicky" in Lato Bold | Film end cards |
| Handwritten word | Name tags and the signature on the home page note |
| Word built from light-blue folders | Footer. Folders near the pointer open as it passes |

**Files on the site:** `/icon-light.svg`, `/icon-dark.svg`, `/apple-icon.png`. No usage rules are published, so clear space and minimum size are not defined.

---

## 5. Colour

### 5.1 Website (code)

| Use | Value |
|---|---|
| Page | `#f5f5f5` |
| Text | `#000` |
| Text, quieter steps | `#0009` 60% · `#00000080` 50% · `#0006` 40% · `#0000004d` 30% |
| Hairline / dotted line | `#0000000d` / 2 px `#00000026` |
| **Link and accent** | **`#0f7fff`** |
| Keyboard focus | `#1d6ee5` |
| Empty picture | `#e9e8ea` |
| Saving badge | `#0f9d3a` on `#19c33226` |
| Error | `#c0392b` |
| Terminal card | `#1a1a1ae6` |
| Text marker | `#feea3d59` |
| Name tags | red `#ed1b26`, blue `#1b49ed` |
| Trust page sticky notes | cream `#ffeec8`, blue `#d7e5ff`, pink `#ffc8e1` |

**Gloss gradients,** all top to bottom. They are the signature of the brand.

| Name | Stops | Border |
|---|---|---|
| Aqua blue button | `#edf4ff 0, #d6e7ff 18%, #a2c7ff 50%, #99cbf8 80%, #a2d2f7` | `#221898` |
| Grey button | `#fbfbfb 0, #ededed 42%, #e4e4e4` | `#626262` |
| Blue bubble (you) | `#d6e6ff 0, #9ec5ff 42%, #d2f1f7` | `#221898` |
| Orange bubble (heyclicky) | `#ffe9d6 0, #ffc999 42%, #ffe9d6` | `#9a5518` |
| Teal bubble | `#d6fffb 0, #00c8b3 42%, #d6fffb` | `#158479` |
| Section label | `#fff 0, #e7e7e7 42%, #fbfbfb` | `#0000004d` |
| Window frame, left to right | `#d6d5d7, #f0f0f0 50%, #d6d5d7` | `#000` to `#0000001a` |

**Folder rainbow:** `#001eff #1900ff #ff00fb #ff0080 red #ff8000 #00ff80 #26ff00 #5aff00 #a0ff00 #e6ff00 #ffe100 #fa0 #ff7800`, laid over blue folders with the blend mode `hue`, so the gloss stays.

**Sky:** a photo of blue sky with clouds. Fallback gradient `#2a6fb5, #7db0dd 52%, #dcecf7`.

### 5.2 Open-source app, dark (code)

The first version of the product. The shipped app looks different now (section 13), but this is the only full set of tokens in public.

| Use | Value |
|---|---|
| Background, then surfaces 1 to 4 | `#101211` · `#171918` `#202221` `#272a29` `#2e3130` |
| Borders | `#373b39` `#444947` |
| Text | `#eceeed` `#adb5b2` `#6b736f` |
| Accent, hover, accent text | `#2563eb` `#1d4ed8` `#60a5fa` |
| **Cursor blue** | **`#3380ff`** |
| Good, warning, danger, info | `#34d399` `#ffb224` `#e5484d` `#70b8ff` |
| Sound bars | `#f3fbff` to `#8fd2ff`, glow `#aee3ff` |
| Jewel gradient | `#8f46eb` `#e84d9e` `#ff8c33` |

**The buddy's colour is the user's choice:** red, blue, yellow or green on first start. Films use this: each feature demo has its own colour.

### 5.3 Film colour (measured)

| Thing | Value |
|---|---|
| Whites on graded film | `#efeeea` to `#dde2cc`. Never pure white |
| Wall and shadow tint | grey-green to teal: `#a2b7a8` `#90947c` `#829b8e` |
| Skin and wood | `#b68f65` `#716653` `#4d382a` |
| Desert wallpaper | sky `#5f9eb1` `#b1c9cd`, sand `#ad946c` `#887759` |
| Ending blue, version 1.1.7 | about `#195cc8` |
| Sky card, version 1.1.4 | about `#96bae0` |

---

## 6. Type

### On the site (code)

**Inter** for everything. **Geist Mono** for the terminal-style discount card. Instrument Serif is loaded but hardly used.

Letter spacing is always **−0.03em**. All text is lowercase, set with CSS.

| Role | Size / weight | Spacing | Line height |
|---|---|---|---|
| Hero word | 88 / 500 | −2.64 px | 1.1 |
| Section title, price | 56 / 500 | −1.68 | 1.2 |
| Card title | 28 / 500 | −0.84 | 1 |
| Speech bubble | 24 / 400 | −0.72 | 1 |
| Note text | 20 / 400 | −0.6 | 1.5 |
| Button | 18 / 500 | −0.54 | 1 |
| Body | 16 / 400 | −0.48 | 1.5 |
| Menu, badges | 14 / 500 | −0.42 | 1 |
| Captions, labels | 12 / 400 | −0.36 | 1 |

On phones the hero word is 56 px and titles are 36 px. Small section labels are the one place with capitals. Text on gloss gets a soft white shadow, `0 2px 2px #fffc`, which makes it look pressed in.

### In the films (seen, then compared)

**Lato Bold**, white. Set beside the real font, the letter shapes match. On large words the spacing measures about **−0.075em**, so letters nearly touch. Captions use the same face, smaller, with a soft dark shadow.

### In drawings

Labels the buddy draws use a friendly handwritten marker face. The font was not identified.

---

## 7. Shape, light and depth

| Thing | Value (code) |
|---|---|
| Buttons, bubbles, labels | full pill |
| Windows, plan cards | radius 8, the picture inside 4 |
| Hero video | 16 |
| Toggle, phone tiles | 24 to 32 |
| **The one shadow** | `0 10px 24px #0000001f` |
| Light on top edge | `inset 0 1px 1px #fffc` |

**The glossy button,** built from five layers:

```css
.btn {
  height: 40px; padding: 0 20px 1px 16px; border-radius: 999px;
  font: 500 18px Inter; letter-spacing: -.54px; color: #000;
  text-shadow: 0 2px 2px #fffc;
  background: linear-gradient(#edf4ff 0,#d6e7ff 18%,#a2c7ff 50%,#99cbf8 80%,#a2d2f7);
  border: 1px solid #221898; box-shadow: 0 10px 24px #0000001f;
  position: relative; overflow: hidden;
}
.btn::before { content:""; position:absolute; inset:0; border-radius:inherit;
  mix-blend-mode: screen;     box-shadow: inset 0 -15px 2px -12px #ffffff40; } /* light from below */
.btn::after  { content:""; position:absolute; inset:0; border-radius:inherit;
  mix-blend-mode: color-burn; box-shadow: inset 0 -8px 0 4px #b3b3b3; }        /* darker rim */
.btn .gloss  { position:absolute; top:3px; left:12px; right:12px; height:12px; border-radius:999px; }
/* On the site the gloss is an image. A white-to-clear gradient in this box does the same job. */
.btn:active  { transform: scale(.97); }
```

**Liquid glass** (plan cards, toggle): blur 2 px plus one SVG displacement filter, scale 20.8. The fill is `linear-gradient(#ffffff4d, #e7e7e74d 42%, #fbfbfb4d)`. Browsers that cannot do it get `blur(8px) saturate(1.3)`.

**Light in general** comes from straight above. Highlights sit high and narrow, the middle is the most coloured, and the bottom lightens again.

---

## 8. Layout

- **Stage:** 1440 px wide, scaled as a whole down to 1024. Below that a separate phone layout.
- **Column:** 1090 px, so 175 px free on each side. Props live there.
- **Background:** pale grey with a fine dot grid, one dot every 34 px: `radial-gradient(#00000021 1px, #0000 1.3px)`.

**Home page, top to bottom**

1. **Menu bar,** 52 px, copied from the Mac: name and links left, logo in the middle, wifi, headphones, battery and clock right
2. **Hero,** 966 px high: the big word, one line, two glossy buttons, a wide video below, and a desktop of small windows, folders, stickers and text faces all around
3. **Three feature rows:** a talking column (320 px) beside a window (706 x 474) lying on the green-hill wallpaper. Rows you are not looking at fade to 30%
4. **The note:** yellow-tinted Notes window under a rainbow arch of folders, signed by hand
5. **Quotes** as small windows with coloured title bars
6. **Plans** as glass windows in the sky, with a dark terminal card for the student offer
7. **Questions,** a plain list 834 px wide
8. **Footer:** the word built from folders, and a trash can

---

## 9. Components

| Component | How it looks and acts |
|---|---|
| **Window** | Light grey frame, three dots on the left, grey title in the middle, small x on the right. Names are like files: `something.mov` |
| **Glossy button** | Blue for the main action, grey for the other. A 20 px icon on the left |
| **Speech bubbles** | Yours is blue and types itself with a blinking caret. The reply is a small orange "on it!" |
| **Sound bars** | Short vertical bars above a bubble. Black while talking, pale when quiet |
| **Section label** | Small glossy grey pill with capitals |
| **Sticky note / Notes window** | Yellow pad with lines, blue pen circles and arrows |
| **Card on a tilt** | White, dotted background, radius about 10, rotated 2 to 8° |
| **Choice buttons** | "Do it" (blue gloss), "Adjust" (outline), "Nah" (plain grey text) |
| **Stamp** | "ON IT" or "DONE" in a tilted outline, like a rubber stamp |
| **Plan toggle** | Glass track with a glossy knob. Prices roll digit by digit |
| **Name tag** | "HELLO my name is" in red or blue, handwritten name |
| **Status pills** | Menu-bar jokes: "iPod Touch", "farza's airpods", "buildspace" as a wifi name |

---

## 10. Pictures and props

**Worlds:** green hill with blue sky (like the Windows XP wallpaper) · sky with clouds · desert dune with a lone person and a tripod (the films' own wallpaper) · the Mac and Windows 11 default wallpapers, in films.

**Props on the page:** blue Aqua folders · spinning beachball · trash can · name tags · vintage phone · old laptop · "you've got mail" · chat-program butterfly · a cat · a small astronaut · stickers reading "No Regrets!", "just ship it", "no cap!" · looping gifs of cartoons and office scenes.

**Text faces:** `^ω^` `{ ^-^ }` `(¬_¬)` `¯\_(ツ)_/¯` `＼(^o^)／` `(・∀・)` `(˘ω˘)`

**Photography:** warm and everyday. Brick office with big windows, park benches, a supermarket fridge, friends squeezed into the frame.

> Many props belong to others: cartoon characters, old system icons, the XP hill, film stills. Their use on the site gives nobody else a right to use them. See section 17.

---

## 11. Motion on the site

| Move | Time and curve (code) |
|---|---|
| Hero objects appear | 0.45 s ease-out, 8 px up, each 16 ms after the last, from 0.11 s |
| Press | scale 0.97 |
| Feature row gets focus | 0.35 to 0.4 s, `cubic-bezier(.22,1,.36,1)` |
| Reply pops in | 0.5 s, `cubic-bezier(.34,1.56,.64,1)`, then a wink of 0.45 s |
| Window opens | 0.36 s, `cubic-bezier(.2,.7,.25,1)`, from 94% size |
| Footer mark | 0.62 s, `cubic-bezier(.2,.9,.25,1)`, from 82% |
| Beachball | one turn in 0.8 s while the pointer is on it |
| Sound bars | 0.62 to 0.94 s, each bar its own time |

**Character:** quick, soft landing, small overshoot only on friendly things (replies, the logo). Nothing bounces for long. People who ask for less motion get still versions.

**Studio loops (measured and seen)**

| Loop | What to learn |
|---|---|
| Notch opens | A window pours out of the notch like a genie: the bottom edge leads and is wider, the sides bend, the picture is blurred while it moves and sharpens as it lands. About 0.3 s to full size, 0.45 s with the settle. Closing takes about 0.3 s |
| Folder arch | Folders fall away one after another and grow back in the same order, under 1 s each way |
| Folder word | Only folders within a short distance of the pointer open |
| Logo follows pointer | Leans and bends first, then shifts, then settles |
| Plans | Old digits slide down while new ones drop in from above, out of step with each other |

![The window pouring out of the notch](img/notch-open.jpg)

---

## 12. The buddy

A small triangle that lives beside the mouse. Values are from the open-source app (code).

**Body:** equal-sided triangle, 16 x 16, turned −35°, with a glow of radius 8 in its own colour. It rests 35 px right of and 25 px below the pointer, and follows on a spring (response 0.2, damping 0.6), so it always trails a little.

**States:** resting triangle → **listening**: five sound bars (heights 0.4, 0.7, 1, 0.7, 0.4) → **thinking**: a ring, one turn in 0.8 s → **answering**: triangle again.

**Flying to a target**

- Path: a curve, height 20% of the distance, at most 80 px
- Time: distance ÷ 800 seconds, never under 0.6 or over 1.4
- Speed: soft start and soft stop
- Size: grows to 1.3 in the middle, back to 1 at the end
- Turns to face along its path

**Landing:** a label pops from half size with a spring (response 0.4, damping 0.6) and types itself, 30 to 60 ms a letter. It stays 3 s, fades in 0.5 s, and the buddy flies home. Label text is 11 pt on the buddy's colour, radius 6.

**Lines it says:** "right here!" · "this one!" · "over here!" · "click this!" · "here it is!" · "found it!" · "hey! i'm clicky"

**In the current demos (seen):** the ring around a target is double, a thin outer circle and a dashed inner one, with the label above it. It also draws dashed boxes around areas and long straight arrows between places. Your own drawing, made while holding the keys, is a soft fading brush stroke in the buddy's colour.

![The buddy at work: bars, ring, flight, circle and label](img/clicky-fl.jpg)

**Newer faces:** agents can be puffy clouds ("Dreamy Cloud", "Puff Pals") in the colour you choose. They react while listening and thinking, and doze off when stopped. When the app first starts, the logo changes shape into your cursor.

---

## 13. The app today

From the changelog up to 1.1.7 (21 November 2026) and the release films.

- **Everything lives in the notch:** a home screen, chat and settings unfold from it. On Windows it is a black island at the top.
- **Look:** black shell, soft dotted background, flat cards, large page icons, few words. Light and dark.
- **Morning cards:** "3 things I can take off your plate", fanned under the notch, with doodles that draw themselves.
- **Plans** appear on a yellow pad. The result is circled in blue pen.
- **Working:** green glow and a green bar with "2 of 4 steps". **Done:** green stamp.
- **Next steps:** small glossy pills after an answer, two blue and one orange.
- **Sound:** soft chimes when you press the keys, when a job starts and when it is done. Silent during calls.

![Release film 1.1.7](img/heyclicky-mac-1.1.7.jpg)

---

## 14. Voice and words

**Rules seen everywhere**

- Lowercase. Short. Like a friend texting.
- Say the thing: "it remembers." "it does it every monday." "click away. it keeps answering."
- Jokes are dry and quick. Text faces and `<3` instead of emoji.
- Admit things: "no soc 2 or iso 27001 yet" on the trust page, and an accordion of everything that was broken.
- Thank people by name in release notes.

**How the assistant is told to speak** (open-source prompt, in short): write for the ear, be warm and casual, no emoji, never "simply" or "just", no dead-end yes-or-no questions, end by planting an idea.

| They say | Not |
|---|---|
| "on it!" | "Your request is being processed" |
| "Do it / Adjust / Nah" | "Confirm / Edit / Cancel" |
| "you asked, so now it can:" | "New features" |
| "finally do the thing" | "Boost your productivity" |
| "see what the fuss is about" | "Free tier" |
| "thanks for asking <3" | "Thank you for your feedback" |

---

## 15. The films

64 videos were measured and looked at: every video on the home page, the studio's loops, and every clip in the changelog. Sound was measured, not listened to. Numbers for each are in `analysis/clicky/<name>/report.md`.

### 15.1 Four kinds of film

| Kind | Examples | In short |
|---|---|---|
| **Person and laptop** | Real-time graphics, drawing demos | Someone asks a real question out loud. The screen answers |
| **Comedy or mood** | Studio song, "daddy's home", launch film | One strong idea, played straight, product as the punchline |
| **Weekly diary** | "everything we shipped", "everything we're fixing" | The team squeezed in one frame, huge words over them, fast cuts |
| **Release film** | 1.1.3, 1.1.7 for Mac and Windows | No people. The real interface, redrawn and animated, on a beat |

### 15.2 Rules shared by all of them

**Picture**

- **Hand first, then screen.** Feature demos open with about 1 s of a hand pressing the real keys, then cut to the screen at the same spot: keys → buddy → sound bars.
- **Screens are never shown flat and full.** They float as a window on a wallpaper, or are filmed as a real laptop with blur at the edges, or cropped in very close.
- **Crop in by cutting,** not by slow zooming, when detail matters. Cut back out to show where you are.
- **Laptop turned to the camera,** person looking at it: reads as "we are watching this together".
- **Soft, green-tinted grade.** Screens get the same grade as the room, so white becomes cream.
- **Low depth of field,** natural window light, plants and wood behind.

**Words**

- Captions: one short phrase, white Lato Bold, centred, about 80% down, soft shadow. Vertical films use two or three words at a time in the middle or near the top.
- Big words: the same font, huge and tight, lowercase, over the people.
- Release films reveal captions **word by word**: each word fades in, sharpens and rises a few pixels in about 0.17 s, one every 0.1 to 0.13 s.

**Endings**

- Black, or plain blue with a faint city, then one centred line: "heyclicky", "try it for free", "heyclicky.com", "update now". About 3 to 5 s.
- The main film hides a **bonus moment after the end card**.

### 15.3 Cutting to the beat (measured)

| Film | Tempo | Cuts on a beat | By luck | Cuts on a bar |
|---|---|---|---|---|
| 1.1.7 Mac | 144 | **16 of 16** | 4 | **16 of 16** |
| 1.1.7 Windows | 144 | **15 of 15** | 4 | 12 of 15 |
| Documentary trailer | 148 | 41 of 48 | 12 | 23 of 48 |
| Real-time graphics | 142 | 23 of 39 | 9 | 9 of 39 |
| 1.1.3 | 150 | 10 of 22 | 6 | 5 of 22 |

At 144 beats a minute a bar lasts 1.667 s, and the 1.1.7 Mac film is built on that grid: shots last one, two or three bars. The tempo of the real-time graphics film is a weaker reading, because speech covers the music.

### 15.4 Film by film

**Real-time graphics launch** (147 s, 16:9, on the home page). Three questions, each harder: what is a tensor, can a jet hover, how do I fit this camera cable. Each goes person → laptop → floating screen → close crop → person reacts. 39 cuts, about 2.7 s a shot. Logo posters in five colours sit behind the person all the time, so the brand is always in frame. The 3D jet breaks out of its window and over the page, which is the film's strongest image. Its maker states 1.2M views on X.

![Real-time graphics](img/hello-full.jpg)

**Launch film** (66 s, 16:9). A thought is typed in a note. Flashes of old games, old desktops, a person alone in a garden and in a phone booth. Then building, first start, choosing a colour, the buddy waking up as a red pulse. 33 cuts, 1.6 s a shot, yet very little moves inside each shot (median energy 0.14). The typed words do the work.

![Launch film](img/footer-heal.jpg)

**Release film 1.1.3** (72 s). Opens on a Notes list being typed: "you asked, so now it can:". Each feature is one short scene, then back to the list: the pointer ticks the line, the line turns gold and drops to the bottom. "Start a big job tonight" turns the desert from day to night while the menu-bar clock races through the hours, then dawn: the job is done. Ends with "thanks for asking <3", circled by the buddy in blue.

**Release film 1.1.7, Mac and Windows** (47 and 49 s). Same skeleton, better rhythm. Cards fly out of the notch one by one, turning as they fall, about 0.13 s apart, and each doodle draws itself only after its card has landed. The room dims when there is a choice to make. "Nah" throws a crumpled card in the bin. A stamp says ON IT. The end flips "update now" through many languages, then the mark. Windows gets its own wallpaper, to-do app and window frames.

![Cards falling out of the notch, and words arriving one by one](img/cards-and-captions.jpg)

**Feature demos** (10 to 17 s, home page). Each has one colour: yellow for making music, red for anatomy, green for agents. A thin progress line in that colour runs along the bottom edge.

**Drawing demo** (140 s). In front of a chalkboard. The idea is drawn in chalk first, then the product does the same on screen. Maths first, then making a beat, so the last part is also the music.

**Two drawing demos with another team member** (75 and 109 s). One is vertical: the presenter draws on glass between them and the camera. The other holds the laptop right up to the lens.

**"daddy's home"** (55 s, vertical). Feet on the desk, three screens, a spoken evening report. One locked wide shot, broken by close-ups over the shoes. Warm brick against blue screens.

**Studio song** (30 s). Two people, one hanging microphone, everything orange. Three sizes only: wide, medium, wide. The loudest film of all.

**Documentary trailer** (95 s). Black cards with big words ("30 days of building", "in san francisco") between interview and office pictures.

**No-hands demo** (104 s) **and demo-day talk** (179 s). Nearly raw recordings. Proof, not polish.

**Careers film** (22 s, silent). One fixed office view, people ghosting through in fast motion, then "come work with us".

**Teaser before the first launch** (10 s). Old games, old editors and old films, 18 cuts, 0.4 s a shot. The only steady thing is the mouse pointer with its blue triangle, always near the middle. A perfect example of one object holding a fast montage together.

**Weekly clips** (about 10 s each, silent in the changelog).

![Twelve of the changelog clips](img/changelog.jpg)

**On the filmmaker's site but not watched here:** [the Windows launch comedy](https://vikpat.com/heyclicky-windows) (an exercise ball in front of every old Windows, with a paper clip who wants to help), ["I have a dream"](https://vikpat.com/heyclicky-i-have-a-dream) (35 s, wide cinema format, the buddy over a city at dusk) and [1.0.49](https://vikpat.com/heyclicky-v1-0-49) (a release note as a 26 s night film).

### 15.5 All films with sound (measured)

| File | Length | Cuts | Middle shot | Loudness | Peak |
|---|---|---|---|---|---|
| Real-time graphics | 146.8 s | 39 | 2.7 s | −16.3 LUFS | −0.5 dB |
| Documentary trailer | 95.0 | 48 | 1.6 | −15.5 | −0.6 |
| Studio song | 29.9 | 4 | 3.6 | −10.2 | +1.3 |
| Launch film | 65.9 | 33 | 1.6 | −17.2 | +1.3 |
| Demo-day talk | 178.6 | 4 | raw | −20.6 | −0.5 |
| Drawing demo | 140.3 | 24 | 3.5 | −15.6 | +2.9 |
| Drawing, vertical | 74.9 | 18 | 2.4 | −15.3 | −0.5 |
| Use cases | 108.9 | 18 | 4.1 | −18.6 | +0.2 |
| "daddy's home" | 55.0 | 10 | 2.9 | −16.8 | −0.5 |
| No hands | 104.1 | 3 | raw | −22.2 | −4.3 |
| Feature: music | 16.9 | 7 | 2.0 | −22.1 | +1.4 |
| Feature: anatomy | 10.0 | 3 | 1.8 | −24.9 | +1.4 |
| Feature: agents | 14.8 | 4 | 2.5 | −22.2 | +1.4 |
| Release 1.1.3 | 71.8 | 22 | 3.2 | −14.2 | −1.3 |
| Release 1.1.7 Mac | 46.7 | 16 | 1.7 | −18.4 | −1.9 |
| Release 1.1.7 Windows | 49.2 | 15 | 2.9 | −18.4 | −2.6 |

### 15.6 Weak spots worth avoiding

- Captions often cross busy interface text and become hard to read, mostly in the real-time graphics film.
- Loudness differs by more than 14 LU between films, and several go above 0 dB, which can distort.
- In the demos with a filmed laptop, the pale interface is sometimes too washed out to read.

---

## 16. Sound

Measured from the files. Nobody listened for this document, so styles of music are not named.

- **Voice leads** in most films. The product's spoken answers are part of the scene.
- **Release films use a clear, steady beat** (144 and 150) and no voice captions to read against. In 1.1.7, 85% of fast picture moments have a sharp sound within 0.1 s, against 72% by luck. That is a small gap, so the music grid matters more than single effects.
- **Feature demos are nearly quiet:** key press, chime, short spoken answer, pauses of half a second and more.
- **Product sounds:** chimes for keys down and up, start, done and "needs you". The changelog shows how much care they get: one was made 30% quieter, and clicks at the start and end were removed.

**Sound files in the open-source repo:** `enter.mp3`, `eshop.mp3`, `ff.mp3`. The names suggest music from elsewhere. The MIT licence covers the authors' own work, so **do not reuse these**.

---

## 17. UI kits and resources

**There is no official HeyClicky kit.** Searches of the web and Figma found none. One [brand exploration on Contra](https://contra.com/p/lUQXQWUW-hey-clicky-ai-cursor-brand-exploration) says itself that it is unsolicited: do not use it as a source. The closest things to a kit are sections 4 to 12 of this document and the open-source app.

Licences below were read from the project or file page itself on 14 December 2026.

### Closest to the brand

| Resource | What for | Licence |
|---|---|---|
| [farzaa/clicky](https://github.com/farzaa/clicky) | The buddy's real movement, colours and states, in Swift (`DesignSystem.swift`, `OverlayWindow.swift`) | MIT |
| [Mac OS X Aqua Button](https://www.figma.com/community/file/1336790603971127398/mac-os-x-aqua-button) (Figma) | Best match for the glossy buttons, with auto layout | CC BY 4.0 |
| [MacOS Aqua Buttons](https://www.figma.com/community/file/1196289142358929691/macos-aqua-buttons) (Figma) | How the gloss is layered | CC BY 4.0 |
| [Frutiger Aero / Skeuomorphic buttons](https://www.figma.com/community/file/1103808872270733275/frutiger-aero-skeuomorphic-buttons) (Figma) | Off, pressed and on states | CC BY 4.0 |
| [Aqua Button Prototype](https://www.figma.com/community/file/1079437503379646746/aqua-button-prototype) (Figma) | Small, for reference | CC BY 4.0 |
| [aqua.css](https://github.com/ahzs645/aqua.css) | Whole early Mac OS X look in CSS: windows, tabs, scrollbars, progress bars. New and little used, so test it | MIT |

### Windows, glass and old systems

| Resource | What for | Licence |
|---|---|---|
| [XP.css](https://github.com/botoxparty/XP.css) | Windows XP windows | MIT |
| [7.css](https://github.com/khang-nd/7.css) | Windows 7 glass windows | MIT |
| [98.css](https://github.com/jdan/98.css) | Windows 98 | MIT |
| [system.css](https://github.com/sakofchit/system.css) | Black-and-white early Mac | MIT |
| [shuding/liquid-glass](https://github.com/shuding/liquid-glass) | Short, copy-paste glass with an SVG filter | MIT |
| [liquid-glass-react](https://github.com/rdev/liquid-glass-react) | Glass for React | MIT |
| [archisvaze/liquid-glass](https://github.com/archisvaze/liquid-glass) | Glass demo to tune by hand | MIT |
| [macOS UI Kit for Sketch](https://github.com/alexkaessner/macOS-UI-Kit) | Detailed Mac parts and cursors | MIT |
| [Apple's macOS 27 kit](https://developer.apple.com/design/resources/) (Figma, Sketch) | Exact current Mac interface | Apple's own terms, see below |

### Pictures, icons, sound

| Resource | What is in it | Licence |
|---|---|---|
| [Frutiger Aero Wallpapers](https://knightanni.itch.io/frutiger-aero-wallpapers) | 9 backgrounds in 4K, made without AI | CC0 |
| [AeroMedia](https://onnoff.itch.io/aero-media) | 100+ glossy shapes and 50 icons, PNG | CC BY 4.0 |
| [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds) | Clicks and chimes | CC0 (check on the page when downloading) |
| [Frutiger Aero Archive](https://frutigeraeroarchive.org/) | Examples to look at | Reference only |
| [Make Aero](https://makeaero.com/) | Makes glossy buttons, orbs and glass | Licence not checked |

### Fonts and tools

| Resource | Use | Licence |
|---|---|---|
| [Inter](https://rsms.me/inter/) | Site text | SIL Open Font License |
| [Lato](https://fonts.google.com/specimen/Lato) | Film text. Already installed on this machine | SIL Open Font License |
| [Geist Mono](https://github.com/vercel/geist-font) | Terminal text | SIL Open Font License |
| [Instrument Serif](https://github.com/Instrument/instrument-serif) | Rarely | SIL Open Font License |
| [Rive](https://github.com/rive-app/rive-react) | The site animates its footer with it | Player is MIT |
| [SF Pro](https://developer.apple.com/fonts/) | Mac interface text | Restricted, see below |

### Read before using

- **SF Pro:** Apple's licence allows it only for mock-ups of interfaces for software that runs on Apple systems, and forbids embedding it. Use **Inter** in films and on the web.
- **Not free to reuse:** HeyClicky's logo, pictures, films and site images · the Windows XP hill and Windows 11 wallpaper (Microsoft) · Mac wallpapers, the beachball and original Aqua icons (Apple) · cartoon characters, office gifs and film clips · logos of other apps.
- **CC BY** means you must name the author.
- **A CSS kit's MIT licence covers its code,** not the trade marks or icons of the system it imitates.
- **Not recommended:** `tailwind-aqua-ui`, whose website no longer opens, and `lucasromerodb/liquid-glass-effect-macos`, which has no licence.

---

## 18. What this means for a film

Guidance only. No film was started.

**Must have**

1. **The buddy is the lead.** One glowing triangle beside a normal pointer carries every scene. It changes into bars, ring, label and drawing. This is the object that survives each transition.
2. **Open with the gesture:** control + option pressed, then bars. It is the product's promise and also the logo.
3. **A real question, asked by a real person,** answered on a real screen.
4. **Aqua gloss on small things only:** buttons, bubbles, pills. Large areas stay sky, hill, dune or pale grey.
5. **Lowercase, few words.** Lato Bold with spacing of about −0.075em, or Inter Medium with −0.03em to match the site. Not both in one film.
6. **Cut on bars.** 144 beats a minute gives 1.667 s blocks: one for a beat of the story, two for a feature.
7. **End on the mark:** eyes shut (⌥), then open.

**Transitions the brand gives you for free**

- Pour out of the notch, and back into it (about 0.45 s)
- Buddy flies in an arc and the view follows it
- Cards drop from the notch one by one, then one turns to face us
- The dune goes from day to night while the clock runs
- Folders ripple away to uncover the next picture
- A pen circle around a word becomes the next frame
- Tick the line on a list, and it drops

**Keep away from:** purple "AI" glow, neon, heavy glitch, capital-letter titles, long bounces, slow zooms on flat screenshots, captions over busy text, and any character or wallpaper the film does not own.

**Make your own version of:** the green hill, the clouds, the dune, the folders. They are general ideas. The originals are not free.

---

## 19. Unsure or conflicting

| Question | What is known |
|---|---|
| **When did it start?** | The site's timeline begins on 14 September 2025. The first public code and launch were 6 and 7 April 2026. Founders, Inc. says 2025. The likely reading is a private start in 2025 and a public launch in 2026 |
| **Main blue** | Link blue in code is `#0f7fff`. Cursor blue in the old app is `#3380ff`. One third-party page names `#65a8ef` as the main colour. That is wrong: in the code it is only a border on one small button |
| **Who drew the logo?** | Outpace shows it in its case study and says it did the brand. The changelog announced "a fresh new logo" in July 2026 without naming anyone |
| **Money raised** | Articles mention $500k from YC and as much as $12M in total. No primary source was found, so treat both as unconfirmed |
| **Views and income** | Press numbers disagree with each other. Only the filmmaker's own view counts are quoted here |
| **Current app colours** | Not public. Section 5.2 is the older open-source version |
| **Handwriting font** | Not identified |
| **Music** | Not identified, not listened to |
| **Phone layout** | Read from code, not looked at on a phone |
| **X and Instagram posts** | Not read: the site's rules ask automated visitors to stay off its links to them |

---

## 20. Sources

**First-hand**
- [heyclicky.com](https://www.heyclicky.com/) with its pages [about](https://www.heyclicky.com/about), [careers](https://www.heyclicky.com/careers), [trust](https://www.heyclicky.com/trust), [changelog](https://www.heyclicky.com/changelog), [for-mac](https://www.heyclicky.com/for-mac) and [for-windows](https://www.heyclicky.com/for-windows), plus its CSS and scripts
- [github.com/farzaa/clicky](https://github.com/farzaa/clicky)
- [Outpace Studios: heyclicky](https://outpacestudios.com/work/heyclicky)
- [Vikrant Patankar: films](https://vikpat.com/), including [real-time graphics](https://vikpat.com/heyclicky-real-time-graphics) and [Windows](https://vikpat.com/heyclicky-windows)
- [Y Combinator: HeyClicky](https://www.ycombinator.com/companies/heyclicky)

**Others**
- [Awwwards](https://www.awwwards.com/sites/heyclicky) · [Founders, Inc.](https://f.inc/portfolio/heyclicky) · [Contra exploration, unofficial](https://contra.com/p/lUQXQWUW-hey-clicky-ai-cursor-brand-exploration)
- [neatprompts](https://www.neatprompts.com/p/how-heyclicky-posted-its-way-to-1m-arr) · [dailydropout](https://www.dailydropout.fyi/startup/heyclicky)
- [Frutiger Aero resources, designpieces](https://www.designpieces.com/2026/08/frutiger-aero-design-resources/)
- [Apple design resources](https://developer.apple.com/design/resources/) · [Apple fonts and licence](https://developer.apple.com/fonts/)

**On this machine**
- Videos: `dl/clicky/` · Reports and frame sheets: `analysis/clicky/` · The analysis tool and method: `video-analysis/`
