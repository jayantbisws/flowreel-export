# Video log

Where every video is and which files rebuild it. Last updated 20 Dec 2026.

Big media (finished videos, rendered frames, reference clips and packed bundles) was deleted from this
machine on 20 Dec 2026 to free space. Everything needed to change and re-render a video was kept and
backed up to GitHub. The full list of deleted files is in `DELETED-MEDIA.tsv` in each repo.

## The four backups (private GitHub repos)

| On this machine | GitHub | What's in it |
|---|---|---|
| `~/Desktop/CodeClaude` | [jayantbisws/codeclaude](https://github.com/jayantbisws/codeclaude) | Planet Normal intro, outro and sting; Claude Duet |
| `~/motion-work` | [jayantbisws/motion-work](https://github.com/jayantbisws/motion-work) | HeyClicky, Jensen, Rosaville, Ledgerly, Rock; flowreel dev copy, cook rounds |
| `~/Videos/planet-normal-outro` | [jayantbisws/planet-normal-outro](https://github.com/jayantbisws/planet-normal-outro) | First Planet Normal outro (raea build, v3 to v6) |
| `~/.claude/skills` | [jayantbisws/claude-skills](https://github.com/jayantbisws/claude-skills) | flowreel, flowreel-brief, cook, vo-edit-typography, writing-engine(-math), unlazy |

To get them back on a new machine: `gh repo clone jayantbisws/<name>`.

## Where the finished videos are

- **Mac shared folder** (`~/Desktop/MacShare`, the same as `/mnt/utm`). Not touched:
  - `PlanetNormal_Intro_16x9_60fps_v8.mp4`, `PlanetNormal_Intro_16x9_60fps_v9.mp4`
  - `PlanetNormal_Outro_v6_LeadIn_20s.wav` (outro music lead-in)
  - `Rosaville_Meet_16x9.mp4`, `Rosaville_Launch_9x16_Waitlist.mp4`
- **On the Mac, `~/Movies/<video name>/`**: every render script works there first. If it found the
  shared folder, it moved the finished video there; if not, the video stayed in `~/Movies/<video name>/`.
- **Deleted from this machine**: the local copies in `~/Videos/planet-normal-outro/out` and `/deliver`
  (Planet Normal outro, incl. `PlanetNormal_Outro_16x9.mp4` and `_liftoff.mp4`), and the test renders in
  `~/motion-work/cook/out`. They can all be re-rendered (see below).

## How to change or re-render a video

1. Pick the version in the table below.
2. **To change it**: edit the "current code" folder, then pack and render it as before (ask Claude to
   "pack and render <video> v<next>").
3. **To re-render an old version exactly**: every packed version's code, engine, music, logos and fonts
   are saved in `old-versions/<name>/<name>/` in its repo. Copy that inner folder into the Mac shared
   folder and on the Mac run `bash render-mac.sh` inside it (add `--draft` for a quick look).
   The old one-line `curl ... | bash` commands no longer work because the `.tar.gz` bundles were deleted;
   to use them again, re-pack with `tar -czf <name>.tar.gz -C old-versions/<name> <name>`.

## Every video

### Planet Normal: in `~/Desktop/CodeClaude/planet-normal` (16:9, 60 fps)

| Video | Version | Current code | Exact old version | Finished file |
|---|---|---|---|---|
| Intro | v1, v2 | `films/pn_intro` (shared code in `films/common`, copied in by `films/sync.sh`) | `old-versions/PlanetNormal_Intro_16x9_60fps_raea`, `..._v2_raea` | Mac `~/Movies` |
| Intro | v3, v4 | `v3/intro` | `old-versions/PlanetNormal_Intro_16x9_60fps_v3_raea`, `..._v4_raea` | Mac `~/Movies` |
| Intro | v5 | `v3/intro` (built to `v3/build/pn_intro_v5`) | `old-versions/PlanetNormal_Intro_16x9_60fps_v5_raea` | Mac `~/Movies` |
| Intro | v6 to v9 | `v3/intro6` (built to `v3/build/pn_intro6` by `v3/build6.sh`; audio by `v3/intro6/build-audio.mjs`) | `old-versions/PlanetNormal_Intro_16x9_60fps_v6_raea` ... `_v9_raea` | **v8, v9 in MacShare** |
| Outro | v1, v2 | `films/pn_outro` | `old-versions/PlanetNormal_Outro_16x9_60fps_raea`, `..._v2_raea` | Mac `~/Movies` |
| Outro | v3, v4 | `v3/outro` | `old-versions/PlanetNormal_Outro_16x9_60fps_v3_raea`, `..._v4_raea` | Mac `~/Movies` |
| Outro | v6 long, v7 lead-in | `v3/outro6` (built to `v3/build/pn_outro6`) | `old-versions/PlanetNormal_Outro_16x9_60fps_v6_long_raea`, `..._v7_leadin_raea` | Mac `~/Movies`; lead-in WAV in MacShare |
| Outro (raea, 30 fps) | 1 | `planet-normal-outro-raea` (`outro.tsx`, `render-mac.sh`) | same folder | Mac |
| Sting | v1 | `v3/sting` | `old-versions/PlanetNormal_Sting_16x9_60fps_v1_raea` | Mac `~/Movies` |

- Brief: `brief.json`. Music: `music/` (current) and `music/v1/`. Logos and fonts: `assets/`, `v3/common/assets`.
- Render scripts for each version: `packs/render-*.sh`.
- **Deleted:** the raw podcast recordings `podcast-source/2026_1217_1228.WAV` and `2026_1217_1350.WAV`.
  Their transcripts (`podcast-source/*.json`, `*.txt`, `*_base/`) are kept.

### Planet Normal outro, first build: in `~/Videos/planet-normal-outro` (16:9)

| Version | Current code | Exact old version | Finished file |
|---|---|---|---|
| v1 to v2 | `film.html`, `film3.html`, `tools/render.mjs`, `tools/bake*.mjs` | (none packed) | deleted (was `out/PlanetNormal_Outro_16x9*.mp4`) |
| v3 to v6 (raea) | `raea/` (`outro.tsx`, `timeline.json`, `render-mac.sh`) | `old-versions/PlanetNormal_Outro_v3_raea` ... `_v6_raea` | deleted (was `deliver/`) |

Music: `audio/`. Logos and banners: `brand/`. The 3.9 GB of rendered frames in `out/` were deleted.

### Claude Duet: in `~/Desktop/CodeClaude/claude-duet` (9:16)

| Version | Current code | Exact old version | Finished file |
|---|---|---|---|
| v1 | `film/duet` (packed copy in `pack/claude-duet`) | `old-versions/Claude_Duet_9x16_v1_raea` | Mac `~/Movies/Claude_Duet_9x16_v1` |

Brief: `brief.json`, `beats.json`, `ART-DIRECTION.md`. Music used: `music/duet-cut.wav`
(where it came from: `music/SOURCES.md`). Deleted: the unused music candidates and the storyboard page.

### motion-work: in `~/motion-work`

| Video | Current code | Exact old versions | Finished file |
|---|---|---|---|
| HeyClicky Buddy 16:9 | `projects/heyclicky/film/buddy`, `film/v3`, `film/again` | `old-versions/HeyClicky_Buddy_16x9_raea`, `..._v3_raea` | Mac `~/Movies` |
| Jensen Time Machine 9:16 | `projects/jensen/film/time-machine` (older: `projects/jensen/old/v1`, `v2`) | `old-versions/Jensen_TimeMachine_9x16_raea`, `_v2_`, `_v3_` | Mac `~/Movies` |
| Ledgerly Reel 9:16 (example film) | `flowreel/examples/ledgerly` | `old-versions/Ledgerly_Reel_9x16_v2_raea` | Mac `~/Movies` |
| Rosaville Reel 9:16 | `projects/rosaville/reel/rosaville` | `old-versions/Rosaville_Reel_9x16_raea` | Mac `~/Movies` |
| Rosaville Launch 9:16 (v1, v2, Light, Real v1 to v3, Waitlist) | `projects/rosaville/reel2/rosaville2..4`, `cook/out/stage/rosaville-*` | `old-versions/Rosaville_Launch_9x16_*` | **Waitlist in MacShare** |
| Rosaville Meet 16:9 | `projects/rosaville/reel3/meet` | `old-versions/Rosaville_Meet_16x9_raea` | **In MacShare** |
| Rock | `projects/rock/film/rock` | (none packed) | none |

- **Jensen needs its footage back before it can re-render.** The footage frames and cut-outs
  (`projects/jensen/film/time-machine/footage`, `matte`) were deleted. They came from YouTube video
  `7ARBJQn6QkM`: download it again and re-run the cut-out tool in `tools/matte-model`.
- Deleted reference material: downloaded clips (`dl/`, `refs/`, `footage/`), frame-by-frame breakdowns
  (`analysis/`), cook round stills and comparisons (`cook/stills`, `cook/compare`, `cook/out`), and the
  Rosaville source photos and Pinterest pins (`projects/rosaville/photos`). Where they came from is in the
  notes next to them (for example `cook/BRIEF.md`, `cook/ROUNDS.md`, `projects/*/` notes).

## What was kept and what was deleted

- **Kept (on GitHub):** all code, notes, briefs, beat maps, timings, render scripts, and the render
  inputs: music, logos, brand images, film assets and fonts.
- **Deleted for good:** finished videos, rendered frames and stills, packed `.tar.gz` bundles (their
  contents are in `old-versions/`), storyboard pages with pictures baked in, reference clips and stills,
  unused music candidates, and the two raw podcast WAVs.
- **Not touched:** `node_modules` folders (rebuilt with `npm install`), the Mac shared folder, and
  everything outside these four folders.
