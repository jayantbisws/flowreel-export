---
name: flowreel-skills
description: "Where the flowreel and flowreel-brief skills are edited, built and installed, and how brief and feedback flow between them"
metadata:
  node_type: memory
  type: project
  originSessionId: ebfdaedc-795f-421d-bfa5-8fa45f7ca93c
  modified: 2026-12-15T09:27:06.721Z
---

The user is building two linked skills for product films. Since 2026-12-14 (v1.1.0) the chain is: raw input -> `flowreel-brief` (asks about every preference, writes brief.json) -> `flowreel` -> feedback panel -> numbered notes -> standing taste rules in `~/.flowreel/taste.json`.

- Sources: `/home/jb/motion-work/flowreel` and `/home/jb/motion-work/flowreel-brief`. Installed copies in `~/.claude/skills/` are real folders, no longer links.
- `bash tools/build-skills.sh` in motion-work tests, installs and packs `.skill` files into `dist/`.

- House styles (v1.4.0, 2026-12-15): the brief's first question picks a style; `flowreel-brief/styles/<id>.json` fills its answers (source `style`), `flowreel/styles/<id>.json` holds the numbers for beats-check and pacing-check, `references/style-<id>.md` is the guide. First style: `footage-essay`, built from the metromedia.house analysis (`motion-work/analysis/metromedia/STYLE.md`). Inside the skills it is never named after the studio (lint enforces it).

**Why:** the user wants to be asked for every preference, wants structured feedback into the skill, and wants to use it from anywhere.
**How to apply:** edit only the sources, then run the build script; raise the version in `flowreel/package.json`. New account uploads are needed for claude.ai after each build. See [[render-on-mac-with-raea]].
