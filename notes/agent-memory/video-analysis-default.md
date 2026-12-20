---
name: video-analysis-default
description: Default way to analyse any video for this user - the standalone tool and method in motion-work/video-analysis
metadata:
  node_type: memory
  type: feedback
  originSessionId: ebfdaedc-795f-421d-bfa5-8fa45f7ca93c
  modified: 2026-12-15T04:17:13.444Z
---

When the user gives a video or a site with videos, analyse it fully by default with `/home/jb/motion-work/video-analysis/analyze.mjs` and follow `METHOD.md` beside it: measure, look at the sheets, then write up story, transitions, object behaviour, light, texture, type, colour, sound and flaws.

**Why:** the user asked on 2026-12-14 to keep the method used on the two reference reels as a standing analysis system, and to analyse a site's videos "for everything as default".
Since 2026-12-15 every analysis also includes a B-roll study (user asked for it on the metromedia.house reels): run `broll.mjs` (per-shot sharpness, noise, bars, grade, motion) and `captions.mjs` (burned-in caption crops, used as transcript since speech-to-text install was blocked), then judge source type, real vs stand-in, archival/cinematic/fiction/AI, grain, grade per METHOD.md section 3b.

**How to apply:** it is separate from the flowreel skills ([[flowreel-skills]]). Brand research goes in `motion-work/brand/<name>/`; HeyClicky's is there as the first example.
