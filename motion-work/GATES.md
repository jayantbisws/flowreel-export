# Gates: flowreel skill

OWNS: flowreel/**, tools/**, cook/**

Scope: a portable skill that takes a product website to a moving storyboard and then to a film the user renders on their Mac

- [x] G1: the engine draws a still frame of the example film at the right size
  CHECK: node flowreel/engine/still.mjs flowreel/examples/ledgerly/film.js --at 6 --out cook/stills/gate-still.png --verify 1080x1920
  EXPECT: still verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=e75722f053b22ab7394b7ea91b7e194f7902ed55e8d32e03bb7068e2ae172395; exit=0; EXPECT=matched; output-sha256=acc4b4aa587ace1f9bd8cc7459ee020e5a0e7822c41fb127a9dcdd59e7ea61e4; output-bytes=79; shell=/bin/sh; cwd=/home/jb/motion-work; path=98a7b5c6570f/7 entries

- [x] G2: the pacing, beat map and type checks accept good work and reject bad work
  CHECK: node tools/controls.mjs
  EXPECT: controls passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=a3223281d75a4a114b2fc86805b26a1de99ff04898998e27d4dfc10efdae05d3; exit=0; EXPECT=matched; output-sha256=97ea1344e6386aa72657c2e2412327c32c27a47053fc9bf15e6ce25fc7c9137d; output-bytes=221; shell=/bin/sh; cwd=/home/jb/motion-work; path=98a7b5c6570f/7 entries

- [x] G3: the skill folder is complete and names no reference or client
  CHECK: node tools/skill-lint.mjs flowreel
  EXPECT: skill lint passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=5d9184196f66661a6f6d0110338ab827b752530eb2bd784d9b444fbd9ebf5e81; exit=0; EXPECT=matched; output-sha256=fe1891e8e054e05f7e74bc36526eaefafdf86954d1cfb656bf467f8eaebeec99; output-bytes=18; shell=/bin/sh; cwd=/home/jb/motion-work; path=98a7b5c6570f/7 entries

- [ ] G4: the Rosaville launch film, rendered on the Mac, passes the pacing check
  CHECK: node flowreel/engine/pacing-check.mjs /mnt/utm/Rosaville_Launch_9x16.mp4
  EXPECT: pacing verification passed
  EVIDENCE: pending

- [ ] G5: fresh critics score the rendered film against the reference, logged in cook/ROUNDS.md
  EVIDENCE: pending

- [ ] G6: a fresh session given only the skill makes a valid beat map for another product
  EVIDENCE: pending
