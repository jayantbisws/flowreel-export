---
name: type-helvetica-minus-60-no-italics
description: "Typography rule for the user's films - Helvetica, tracking -60, never italics"
metadata:
  node_type: memory
  type: feedback
  originSessionId: c82070dc-7b09-4555-b7ea-92669c8c7c27
  modified: 2026-12-14T09:26:41.549Z
---

Set all on-screen type in Helvetica with tracking -60 (-0.06 em), and never use italics or slanted type, not even for numbers.

**Why:** The user said on 2026-12-14, while a Rosaville 16:9 film was being built in Host Grotesk with a leaning counter: "use helvetical @-60 kerning for typography, no italics ever". "Ever" reads as a standing rule (my reading: for every film, not only this one).

**How to apply:** On this Linux VM bundle Nimbus Sans Regular and Bold (same letter widths) with `installed: 'Helvetica'`, so the Mac draws with its own Helvetica. Place letters by hand or with the engine's type module so the tracking is exact. See [[flowreel-skills]] and [[render-on-mac-with-raea]].
