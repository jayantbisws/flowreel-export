---
name: jensen-time-machine-film
description: "First film over real footage (Jensen Huang podcast, clip 1 \"time machine\"); where it lives, what state it is in, what the user asked for"
metadata:
  node_type: memory
  type: project
  originSessionId: 0ab0b0a0-4a68-49b2-8376-b53fafc8d7ff
  modified: 2026-12-14T18:25:15.596Z
---

On 2026-12-14 the user picked clip 1 of five from Cleo Abram's Jensen Huang interview (youtube 7ARBJQn6QkM): word-by-word type plus motion graphics over the playing footage, 1080x1920, about 50 s.

- Film: `/home/jb/motion-work/projects/jensen/film/time-machine/`; footage, voice and word times come from `projects/jensen/tools/prep.py`. Other four candidates: `/home/jb/motion-work/footage/7ARBJQn6QkM/clips/`.
- v1 (2026-12-14) was rejected: glowing dot, voice waveform, text cards and the bar leaving the glass panel all had to go; city looked like pastel shapes. Kept in `projects/jensen/old/v1/`.
- The user asked for: an idea, not a product showcase; slightly smaller type; NVIDIA green `#76b900` as the accent; worlds that are lit, textured and colour graded; grainy texture in 3D and around the footage; more on the footage and more full-screen scenes.
- v2 delivered 2026-12-15: speakers cut out and placed inside path-traced worlds (`worlds/plates.mjs`), storyboard page `projects/jensen/TimeMachine_Storyboard.html`, pack `Jensen_TimeMachine_v2_9x16`. Rejected the same day: the user called the rotoscoped part terrible (people cut out and put in other worlds) and asked for better planning, visual storytelling and "ultimate experience". Cut-outs may only be used to put elements behind people. Kept in `old/v2/`.
- v3 plan made 2026-12-15, shown and waiting for a yes: `projects/jensen/TimeMachine_Plan_v3.html` (built by `plan-v3/build.mjs`). Idea: sunlight is time, one day is one lifetime; a scientist's desk by a window, seen twice; sun and shadow on the real wall behind the speakers (`worlds/daylight.js`, `worlds/desk.js`). The user said yes; v3 was built and packed as `Jensen_TimeMachine_v3_9x16` the same day (cut-outs for frames 55-190 are made on the Mac by `prepare.sh`). No storyboard page this time: the user asked to keep load off this machine, so the Mac draft is the first moving look. Notes and answers: `film/time-machine/feedback.json`.

**Why:** the user wants real footage to go through the same pipeline as the drawn films: storyboard first, then one command for the Mac.
**How to apply:** take notes on the storyboard, change the film, re-pack under a new name, give a new command. See [[flowreel-skills]] and [[render-on-mac-with-raea]].
