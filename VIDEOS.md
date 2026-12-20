# Every film, every version

All films are drawn in code. From film 2 on they use the **flowreel** engine. They are rendered on a
Mac with **raea**. Paths below are inside this repository. Dates are India time (IST).

**Counts:** 14 films started · 36 packed versions (each a complete bundle that can be rendered again) ·
3 films never finished (ROCK, Muse, KAZE).

> The finished `.mp4` files are **not** in this repository. They are on the owner's Mac.
> See [NOT-INCLUDED.md](NOT-INCLUDED.md). Every packed version below can be rendered again from its files.

"Status" is what the session logs show. "Waiting" means no verdict from the owner or client was recorded.

## How to render any packed version

1. Copy the inner folder, for example `codeclaude/old-versions/Claude_Duet_9x16_v1_raea/Claude_Duet_9x16_v1_raea/`, to a Mac (Apple Silicon).
2. Install raea once: `curl -fsSL https://raea.io/install | sh`
3. In that folder run `bash render-mac.sh` (add `--draft` for a quick half-size look, `--shared DIR` to choose where the video goes).

Each packed folder is self-contained: film code, a copy of the engine, music, logos and fonts.

## How to change a film

Edit the "current code" folder, then pack it under a new name with
`node skills/flowreel/raea/pack.mjs <folder> --name <New_Name> --out <packs folder>` (details in
`skills/flowreel/references/delivery.md`). Each project has a link named `engine` that points at
the flowreel engine in this repository.

---

## 1. Planet Normal, first outro · 13 and 15 Dec · 16:9 · client work · before flowreel existed

A 5 to 8 second podcast outro: the planet logo forms, a rocket draws its ring. Made as a web page
with another motion skill first, then rebuilt for raea when the owner moved all rendering to the Mac.

| Version | Current code | Packed version | Status |
|---|---|---|---|
| v1, v2 (web page, rendered on the Linux machine) | `planet-normal-outro/film.html`, `film3.html`, `tools/render.mjs`, `tools/bake*.mjs` | none | v1 "rocket flies away" rejected, "rocket stays" approved, "liftoff" audio version superseded |
| v3 (raea, 30 fps, 8 s) | `planet-normal-outro/raea/` (`outro.tsx`, `timeline.json`, `render-mac.sh`) | `planet-normal-outro/old-versions/PlanetNormal_Outro_v3_raea` | rendered on the Mac, client comments followed |
| v4 | same | `..._v4_raea` | rejected ("Design wise, it looks horrible") |
| v5 | same | `..._v5_raea` | changed (wave band had to be straight) |
| v6 | same | `..._v6_raea` | waiting |

Music: `planet-normal-outro/audio/`. Logos: `planet-normal-outro/brand/`. Log: `log/01-*`.

## 2. Ledgerly Reel · 13 Dec · 9:16 · the skill's proof reel, for an invented product

| Version | Current code | Packed version | Status |
|---|---|---|---|
| v1 | (replaced by v2) | none | rendered, weak: critics scored it 6 to 7.5 against about 9 for the north star |
| v2 | `skills/flowreel/examples/ledgerly/film.js` (same file in `motion-work/flowreel/examples/ledgerly`) | `motion-work/old-versions/Ledgerly_Reel_9x16_v2_raea` | rendered, never scored; fails the later, stricter pacing check |

## 3. Rosaville Reel · 13 Dec · 9:16 · client work

| Version | Current code | Packed version | Status |
|---|---|---|---|
| v1 | `motion-work/projects/rosaville/reel/rosaville` | `motion-work/old-versions/Rosaville_Reel_9x16_raea` | rejected ("Horrible results"): an app tour, too busy, flat light, weak type |

## 4. Rosaville Launch · 13 to 14 Dec · 9:16 · 21.6 s · client work · built inside a cook loop

| Version | Current code | Packed version | Status |
|---|---|---|---|
| Storyboards v1, v2 | (pages deleted) | none | v2 approved ("Yes, build it") |
| v1 (dark) | `motion-work/projects/rosaville/reel2/rosaville2`, `motion-work/cook/out/stage/rosaville2` | `motion-work/old-versions/Rosaville_Launch_9x16_raea` | rendered, 20 polish notes |
| v2 (dark, polished) | same folders | `..._v2_raea` | superseded when light mode was asked for |
| Light | `motion-work/cook/out/stage/rosaville-light` | `..._Light_raea` | look approved on stills |
| Real v1 | `motion-work/cook/out/stage/rosaville-real` (also `reel2/rosaville3`) | `..._Real_raea` | rendered; purple tint on thumbnails rejected |
| Real v2 | `motion-work/cook/out/stage/rosaville-real2` | `..._Real_v2_raea` | superseded two minutes later |
| Real v3 | `motion-work/cook/out/stage/rosaville-real3` (also `reel2/rosaville4`) | `..._Real_v3_raea` | rendered, one last change |
| **Waitlist** (latest) | `motion-work/cook/out/stage/rosaville-waitlist` | `..._Waitlist_raea` | rendered (was in the Mac shared folder) |

**Open issue:** the "Real" and "Waitlist" cuts show another creator account's real post covers, view
numbers and one exact line. The owner later ruled that this account must stay anonymous in anything
public. Fix this before the film is published.

Cook loop notes (brief, motion rules, each round's scores): `motion-work/cook/BRIEF.md`, `MOTION.md`, `ROUNDS.md`.

## 5. HeyClicky "Buddy" · 14 Dec · 16:9 · spec film

| Version | Current code | Packed version | Status |
|---|---|---|---|
| v1 "again." (32.1 s) | `motion-work/projects/heyclicky/film/again` | none | storyboard only; rejected ("this is too little") |
| v2 "buddy" (34.95 s) | `motion-work/projects/heyclicky/film/buddy` | `motion-work/old-versions/HeyClicky_Buddy_16x9_raea` | approved ("Yes, finish it"), rendered on the Mac, then changes asked |
| v3 (45.78 s) | `motion-work/projects/heyclicky/film/v3` | `motion-work/old-versions/HeyClicky_Buddy_16x9_v3_raea` | waiting |

Briefs: `motion-work/projects/heyclicky/brief.json`, `brief-v2.json`. Brand study: `motion-work/brand/heyclicky/HEYCLICKY-BRAND.md`.

## 6. Rosaville Meet · 14 Dec · 16:9 · 17 s · client work

| Version | Current code | Packed version | Status |
|---|---|---|---|
| v1 | `motion-work/projects/rosaville/reel3/meet` | `motion-work/old-versions/Rosaville_Meet_16x9_raea` | rendered (was in the Mac shared folder); no verdict recorded; music still open |

A reference promo film rebuilt beat for beat with Rosaville's words and colours.
The Helvetica rule (tracking -60, never italic) was set during this film.

## 7. Jensen Huang "Time Machine" · 14 to 15 Dec · 9:16 · about 50 s · first film over real footage

Moving type and graphics over a podcast clip (YouTube `7ARBJQn6QkM`, clip 1 of five candidates).

| Version | Current code | Packed version | Status |
|---|---|---|---|
| v1 | `motion-work/projects/jensen/old/v1` | `motion-work/old-versions/Jensen_TimeMachine_9x16_raea` | rejected: dot, cards, voice line and bar "does not work" |
| v2 | `motion-work/projects/jensen/old/v2` | `motion-work/old-versions/Jensen_TimeMachine_v2_9x16_raea` | rejected: "the whole rotoscoped part is terrible" |
| v3 plan | `motion-work/projects/jensen/plan-v3` | none | approved ("Yes, build it") |
| v3 | `motion-work/projects/jensen/film/time-machine` | `motion-work/old-versions/Jensen_TimeMachine_v3_9x16_raea` | waiting for the Mac draft |

**Needs its footage back before it can render:** the footage frames and cut-outs were deleted. Fetch the
YouTube video again and run the cut-out tool in `motion-work/tools/matte-model`. Transcript and word
timings are kept in `motion-work/footage/7ARBJQn6QkM/`. Rights to the footage belong to the channel.

## 8. KAZE · 15 Dec · anime-look test, 13.5 s · **abandoned, nothing kept**

Started from an Instagram reel. The owner said stop and delete; all files were deleted for good.

## 9. ROCK · 15 Dec · 4:5 · test film for an invented notes app · **unfinished**

| Stage | Files | Status |
|---|---|---|
| Concept sheets A, B, C | `motion-work/projects/rock/concepts` | rejected ("The finesse, the design eye is missing") |
| Three style frames + art direction | `motion-work/projects/rock/film/rock`, `motion-work/projects/rock/ART-DIRECTION.md` | waiting: is this look the bar? |

No film file, storyboard or render command exists yet. Brief: `motion-work/projects/rock/brief.json`.

## 10. Planet Normal intro, outro and sting · 17 to 18 Dec · 16:9 · 60 fps · client work

Reusable podcast stings built with flowreel from the client's brand pack and theme tune.

| Film | Version | Current code | Packed version (in `codeclaude/old-versions/`) | Status |
|---|---|---|---|---|
| Intro | v1 (6.7 s) | `codeclaude/planet-normal/films/pn_intro` (shared code in `films/common`) | `PlanetNormal_Intro_16x9_60fps_raea` | rejected ("looks very boring") |
| Intro | v2 (18.9 s) | same | `..._v2_raea` | rejected ("terrible again") |
| Intro | v3 (15.9 s) | `codeclaude/planet-normal/v3/intro` | `..._v3_raea` | rejected (rocket still and pixelated) |
| Intro | v4 (15.9 s) | same | `..._v4_raea` | superseded |
| Intro | v5 (11.9 s) | same (built to `v3/build/pn_intro_v5`) | `..._v5_raea` | delivered, then the client asked for the 5-count with spoken lines |
| Intro | v6 (about 52 s) | `codeclaude/planet-normal/v3/intro6` (built by `v3/build6.sh`, audio by `v3/intro6/build-audio.mjs`) | `..._v6_raea` | rejected (levels uneven, blur disliked) |
| Intro | v7 | same | `..._v7_raea` | rejected (two speaker names wrong) |
| Intro | v8 | same | `..._v8_raea` | rejected ("Still wrong"); rendered |
| Intro | **v9** (latest) | same | `..._v9_raea` | rendered; waiting |
| Outro | v1 (11.8 s), v2 (11.6 s) | `codeclaude/planet-normal/films/pn_outro` | `PlanetNormal_Outro_16x9_60fps_raea`, `..._v2_raea` | both rejected |
| Outro | v3 (11.6 s) | `codeclaude/planet-normal/v3/outro` | `..._v3_raea` | the client liked it, one wording change |
| Outro | v4 | same | `..._v4_raea` | delivered |
| Outro | v6 long (22 s) | `codeclaude/planet-normal/v3/outro6` | `..._v6_long_raea` | rejected |
| Outro | **v7 lead-in** (latest) | same | `..._v7_leadin_raea` | waiting |
| Outro (raea, 30 fps copy of film 1) | 1 | `codeclaude/planet-normal/planet-normal-outro-raea` | same folder | base only |
| Sting | v1 (4.6 s) | `codeclaude/planet-normal/v3/sting` | `PlanetNormal_Sting_16x9_60fps_v1_raea` | waiting |

There is no outro v5. Brief: `codeclaude/planet-normal/brief.json`. Music: `codeclaude/planet-normal/music/`.
Logos and fonts: `assets/`, `v3/common/assets`. Render scripts per version: `codeclaude/planet-normal/packs/render-*.sh`.
Still open with the client: the real YouTube handle (`@PlanetNormal` is a placeholder), music stems, and the intro being longer than the 5 to 8 s brief.

## 11. Muse launch film · 17 to 18 Dec · 47 s · **stopped and deleted by the owner**

Brief, research, beat map, music cut and a first draft `film.js` were made. No storyboard or render
reached the owner. What was still in the system trash is in `extras/muse-launch/`. The footage, music
and fonts are gone. The log gives no reason for stopping.

## 12. Claude Duet · 18 Dec · 9:16 · 40 s · 30 fps · spec film

| Stage | Files | Status |
|---|---|---|
| Concepts A, B, C | `codeclaude/claude-duet/concepts` | idea A kept, look rejected ("great idea with, Terrible execution") |
| Research board, three style frames | `codeclaude/claude-duet/ART-DIRECTION.md`, `concepts/style.mjs` | approved ("Yes, build it") |
| Moving storyboard | (page deleted) | approved ("Yes, finish it") |
| **v1** | `codeclaude/claude-duet/film/duet` (packed copy in `pack/claude-duet`) | waiting for the Mac render; packed as `codeclaude/old-versions/Claude_Duet_9x16_v1_raea` |

Brief and beats: `codeclaude/claude-duet/brief.json`, `beats.json`. Music: `music/duet-cut.wav`
(a public-domain recording; full source notes in `music/SOURCES.md`). The two music joins were never checked by ear.

---

## All render commands that were handed over

`motion-work/cook/out/pack/render-*.sh` (HeyClicky, Jensen, Ledgerly, Rosaville),
`codeclaude/planet-normal/packs/render-*.sh` and `codeclaude/claude-duet/packs/render-claude-duet.sh`.
These download a `.tar.gz` from the Linux machine, so they only worked there, and the bundles were
deleted on 20 Dec. Use `render-mac.sh` inside the packed folder instead (see the top of this page).
