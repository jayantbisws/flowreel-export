# Brief: flowreel (motion-graphics skill)

Target: a portable agent skill that turns any product website into a one-shot motion-graphics reel in the style of the north star. Stack: Node 18+, Canvas 2D scene code (`@napi-rs/canvas` offline, the same code in a browser for preview), ffmpeg for encoding.
References: cook/refs/V01.mp4 (north star, 30 s vertical reel). Same quality and grammar, own content per product. Never copy its scenes 1:1.
Bar: composition 9, light 9, color 9, materials 9, detail 9, motion 9 (out of 10; the reference counts as 8.5).
Calibration offset: none yet.
Rules: all visuals drawn in code, plus the product's own logo, colours and words collected from its website. Sound made in code. Default slop ban list. No source clip named in the skill files.
Time: no fixed floor given by the user. Started: 2026-12-13 21:10.
Hardware: 4 ARM cores, 3.8 GB RAM, no GPU, /tmp is RAM-backed. Offline rendering, parallel by frame range, adaptive motion-blur samples.
Deliverable: the skill folder (workflow, style bible, engine, preview player, checks) plus one proof reel rendered with it.
Permissions: download yes (the reference, npm packages, an open-licensed font). Push no. Publish no.
User's words: "We are developing a animation style to replicate it for anything. any product." "the end objective is to make a skill that I can use in any agent and it can create amazing motion graphics video around anything like this one." Workflow: "1. Take a product's website: Agent read understand and create/collect assets 2. Storyboards the whole thing, takes feedback from user 3. Starts building the whole thing, then gives output, and makes changes according to the user." "keep reporting to me."
