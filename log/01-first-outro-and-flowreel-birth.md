# Chapter 01 · The first outro and the birth of flowreel (13 to 15 Dec 2026)

This chapter covers three sessions:

1. `0d0e4830`: a rush job, a 16:9 outro animation for the **Planet Normal** podcast. This was made before flowreel existed. It is where the "render on the Mac with one command" habit started.
2. `1fd2e86b`: a short session that installed the **cook** and **unlazy** skills.
3. `3639fea8`: the origin of **flowreel**. The user gave one Instagram reel as the "north star", asked for it to be studied frame by frame, and asked for a reusable skill that makes films like it. The same session built a proof reel (Ledgerly), a first real film (Rosaville), and ended with the skill installed.

All times are IST (UTC + 5 h 30 min). The work ran on a Linux ARM64 virtual machine (VM). The user's Mac shares one folder with the VM; on the VM it is `/mnt/utm`.

Privacy note: names of private people are left out ("the client's contact", "the client"). The VM's network address is written as `<VM address>`.

---

## 13 to 15 Dec 2026 · Planet Normal outro animation, before flowreel (session 0d0e4830)

**Time:** 13 Dec 14:46–16:29 IST, then 15 Dec 14:52–15:24 IST   **Worked in:** `/home/jb/Videos/planet-normal-outro/` (the session started in `/mnt/utm`, which the VM user cannot write to)

**What the user asked for:**
The user pasted WhatsApp messages from the client's contact. In plain words, the contact asked for: a very simple 5 to 6 second outro animation, made from the existing brand assets, keeping the music, with the rocket flying away, in 16:9 (an earlier file had the wrong dimensions). The contact said the video was going live in about 3 hours and was upset about the delay.
The user added: a Google Drive folder of brand assets, one Pinterest pin as the animation reference ("This is your reference for asset style, lighting, typography, animation, composition, everything."), and two skills to use: `claude-motion-design` to make it and `raea` to render it. The music file was in the Mac shared folder.

**What happened, in order:**

*13 Dec*
- 14:46 Claude read both skill repos, opened the Drive folder and the Pinterest pin in the browser.
- 14:47 User: the music file is in the Mac shared folder. Claude found it (`PLANET NORMAL INTRO BASIC.mp3 (3).mpeg`, 67.9 s) and copied it to `audio/music-source.mp3`.
- The shared folder `/mnt/utm` turned out to be read-only for the VM user, so all work moved to `/home/jb/Videos/planet-normal-outro/`.
- Downloaded 16 logo PNGs and 11 banner PNGs from Drive, and the Pinterest clip as `ref/reference.mp4` (study only). Made contact sheets (grids of small frames) of the reference clip and the brand assets. Main logo used: `PN_Logo_Stacked_Full-Colour.png` (3893x4000). Brand colours read from the assets: navy `#152266`, red `#CE2030`, cream `#F5F1E6`.
- Measured the music's loudness curve to choose which part to use. Installed the Outfit font and a browser-driver library (playwright-core).
- 14:57 Wrote `film.html` (the whole film as one web page where every value is computed from the time, with a `seek(t)` function) and `tools/render.mjs` (captures frames in a **visible** Chrome window). Cut a 5.8 s music section. Captured 12 stills to check.
- A bug: `window.seek` called itself forever because a global function had the same name. Fixed by renaming to `draw`.
- ~15:00 User looked at the first sheet (dark background version) and rejected the look: wanted grain, a light background, and no black strip on the planet. Claude switched to a cream background with film grain, the full-colour logo (navy planet), and a soft red glow.
- 15:04 User: a white strip was already on the planet in frame 2 before the ring arrived; it should not be there. User also asked whether raea was being used.
- 15:05 Strip fixed: the planet now comes in whole, and the ring's slot only opens as the rocket draws the ring through. Full render started: 174 frames, 6 motion-blur samples each (1,044 captures), in a visible Chrome window.
- Claude admitted raea was **not** being used: raea only ships builds for Linux x86_64, macOS arm64 and Windows, and this VM is Linux arm64. So the render used the motion-design skill's own pipeline (Chrome frame captures blended for motion blur with ffmpeg `tmix`, then ffmpeg encode).
- 15:07–15:11 User asked for the MP4 as soon as possible, asked for an ETA twice, then asked for a live progress bar. Claude found a leftover older render (the dark version) still running and competing; killed it. Speed was then about 2 frames per second. Wrote `progress.html`, a page that refreshed every 2 seconds showing frames done.
- 15:21–15:23 Render finished. Blended to 30 fps, added music, checked a contact sheet. Delivered `out/PlanetNormal_Outro_16x9.mp4`: 1920x1080, 30 fps, 5.8 s, H.264 + AAC, 66 MB (the grain makes it heavy). In this first version the rocket flew off top-right with a trail.
- The user had asked for a Google Drive upload with a public link. It was **not done**: the Chrome extension was not connected, the built-in browser was not signed in to Google, and the upload tool has a 10 MB limit.
- 15:24 User: the rocket must **not** fly away; it must stay after its lap. Fix it the fastest way. Claude changed the ending and re-rendered only the last 2.4 s (the first 3.4 s were unchanged).
- 15:25 User: write all the code, then write a script that renders it in raea on macOS; the user will render on the Mac.
- The first "rocket stays" re-render stopped early and the encode still ran with old frames (last frame had no rocket). Claude caught this on the contact sheet and re-ran it with a success check.
- Claude read raea's docs. raea's page engine is not Chrome (it is called Blitz), and Claude could not confirm it supports masks or blur. So Claude wrote `tools/bake.mjs` to "bake" the film into flat PNG layers plus a per-frame table, and `raea/outro.tsx` (a raea composition that only places pictures), and `raea/render-mac.sh`. Baked planet frames first had faint seams; fixed.
- 15:30 Delivered: final MP4 (rocket stays) and `PlanetNormal_Outro_raea.tar.gz` (25 MB, the raea project, never run). Because the shared folder is read-only, Claude gave the user a `sudo cp` command to type (the user types the password) and also served the files over HTTP from the VM at `http://<VM address>:8800/`. The user ran the copy; both files were verified byte-for-byte in the shared folder.
- 15:31 User: "The video is nice", but wanted the audio from the part where the voice says "ready for liftoff". Claude transcribed the track with Whisper (speech recognition) to get word timings. The actual line is "We have liftoff", after a 5-4-3-2-1 countdown. Spoken words in the track: "5" at 2.3 s, "4" 5.4, "3" 7.8, "2" 10.3, "1" 12.5, "We have liftoff" 16.2–17.76 s.
- 15:34 Delivered `PlanetNormal_Outro_16x9_liftoff.mp4` (same picture, audio cut from 15.25 s to 21.05 s of the track). User copied it to the shared folder.
- 16:13 User pasted round 2 of the client contact's notes and wrote "FEEDBACK. Let's plan it first". In plain words the contact liked it and asked for: much louder sound, remove the "we have lift off" voice, make it a bit longer, make "subscribe" bigger, and make the animation a bit cooler.
- 16:14 Claude's plan: (1) raise loudness to about -14 LUFS; (2) remove the voice by joining the voice-free build (12.95–16.2 s) to the tail (17.8 s on) with a crossfade; (3) lengthen from 5.8 s to 8 s; (4) subscribe line about 1.8x larger plus the red SUBSCRIBE pill from the promo banner; (5) cooler animation: rocket streaks in with a glowing trail and sparks, a shockwave ring when it locks in, dust streaks, wordmark letter by letter, pill pops with a bounce. Estimated 35 minutes.
- 16:15 User approved the plan and added a new rule: do not render here with Chrome and FFmpeg; make a script the user can run on the Mac.
- 16:21 Version 3 built and packaged, **not rendered on the VM**. Wrote `film3.html` (8 s, 240 frames, 30 fps, 1920x1080), `tools/bake3.mjs`, a new `raea/outro.tsx`, `raea/render-mac.sh` and `deliver/render-planet-normal.sh`. One command for the Mac: `curl -fsSL http://<VM address>:8800/render-planet-normal.sh | bash`. It downloads the project, unpacks to `~/Movies/PlanetNormalOutro`, renders nine check stills, then writes `out/PlanetNormal_Outro_v3_16x9.mp4` and shows it in Finder.
  - Audio: voice-free cut (13.0–16.05 s joined to 17.95–23.15 s, 0.25 s crossfade, fade-out from 6.9 s), +12 dB with a limiter. Measured -13.8 LUFS, -1.0 dBTP (the raw cut was -25.0 LUFS).
  - Wordmark rises in 8 letter groups, not 12 single letters, because some letters touch.
  - The raea version has no motion blur and its layers are pre-made pictures.
- 16:28 User feedback: (1) the streak the rocket leaves on the planet should be transparent and a little less thick; (2) the first frame should be empty and the planet should pop up from the bottom in 0.5–0.7 s "using a velocity graph for motion".
- 16:29 Both done and repackaged under the same v3 name. Frame 0 is empty paper. The planet rises from 0.1 s to 0.72 s on a velocity curve (fast at first, easing out, slight overshoot). The ring slot is cut from the ring's own shape and is see-through. The rocket entrance moved to 0.8 s; lock-in stays at 2.45 s. The old light-sweep reveal was removed. A tiny notch remained on the planet's left edge.

*15 Dec*
- 14:52 User: a folder "Planet normal feedback" in the shared folder holds two client comments to address. Claude read the two WhatsApp screenshots. The client wanted "Subscribe at" and the web address in bigger lettering (comment #4), and the address on its own line (comment #5).
- 14:54 **Version 4** packaged: "Subscribe at" about 40% bigger, web address nearly twice its size and slightly bolder, on its own line; logo and button moved up about 15 px. Output `~/Movies/PlanetNormalOutro/planet-normal-outro-raea-v4/out/PlanetNormal_Outro_v4_16x9.mp4`. Claude noted the comments screenshot was cut off, so comments #1–#3 might exist.
- 15:02 User rejected v4's look: "Design wise, it looks horrible. Apply design principles visual hierarchy in the ending." Claude agreed: five centred items stacked up and competing, "subscribe" said twice, the address heavier than the logo.
- 15:04 **Version 5**: the end card was redesigned after the brand's own promo banner: logo alone on cream, a navy wave band along the bottom, the web address as the largest white text in the band, "Subscribe at" smaller right above it, the red Subscribe button on the right as the only red. Text set in Helvetica at -60 letter spacing ("your standing type rule"). The planet-edge notch was removed. Output `.../planet-normal-outro-raea-v5/out/PlanetNormal_Outro_v5_16x9.mp4`.
- 15:23 User drew on a screenshot of the preview: "Make this straight, instead of wavy" (the top edge of the navy band).
- 15:24 **Version 6**: the navy band has a straight top edge, spacing evened out. Same Mac command. The log ends here.

**Reference videos / links the user gave:**
- `https://in.pinterest.com/pin/1115555770231334836/`: a Pinterest motion clip, given as the reference for "asset style, lighting, typography, animation, composition, everything". Downloaded to `ref/reference.mp4`, turned into a contact sheet, used for study only. What exactly was learned from it is not written in the log.
- `(private Google Drive folder, link not recorded here)`: Planet Normal brand assets. 16 logos and 11 banners downloaded to `brand/logos/` and `brand/banners/`.
- `https://github.com/howseen-ai/claude-motion-design`: a motion-design skill. Its pipeline (film as a web page, Chrome frame capture, ffmpeg) was used for the first MP4s.
- `https://github.com/shinyobjectz/raea`: raea, a renderer. It could not run on the Linux ARM64 VM, so a raea project was written for the Mac from the docs only.

**Files and folders made:**
- `/home/jb/Videos/planet-normal-outro/film.html` (v1/v2, 5.8 s), `film3.html` (8 s versions), `progress.html`
- `tools/render.mjs`, `tools/bake.mjs` (old), `tools/bake3.mjs`
- `raea/outro.tsx`, `raea/render-mac.sh`, `raea/media/*` (baked layers, `music.wav`), `raea/timeline.json`
- `audio/music-source.mp3`, `audio/v3_raw.wav`
- `brand/`, `ref/reference.mp4`, `out/` (stills, contact sheets, MP4s)
- `deliver/` (served on port 8800): `render-planet-normal.sh`, `PlanetNormal_Outro_v3_raea.tar.gz` (36 MB), `PlanetNormal_Outro_16x9.mp4`, `PlanetNormal_Outro_16x9_liftoff.mp4`
- In the shared folder `/mnt/utm`: `PlanetNormal_Outro_16x9.mp4`, `PlanetNormal_Outro_raea.tar.gz` (v2, superseded), `PlanetNormal_Outro_16x9_liftoff.mp4`

**Versions delivered:**
- 13 Dec 15:23 `PlanetNormal_Outro_16x9.mp4` (5.8 s, rocket flies away), rendered on the VM.
- 13 Dec 15:30 `PlanetNormal_Outro_16x9.mp4` (same name, rocket stays) plus `PlanetNormal_Outro_raea.tar.gz`.
- 13 Dec 15:34 `PlanetNormal_Outro_16x9_liftoff.mp4`.
- 13 Dec 16:21 v3 Mac command (8 s), updated 16:29 → `PlanetNormal_Outro_v3_16x9.mp4`.
- 15 Dec 14:54 v4 → `PlanetNormal_Outro_v4_16x9.mp4`.
- 15 Dec 15:04 v5 → `PlanetNormal_Outro_v5_16x9.mp4`.
- 15 Dec 15:24 v6 (same command; output file name is not shown in the log).

**The user's feedback, in their words:**
- "The grain / noise etc is missing, I want a light BG, and not that black strip on the planet"
- "In frame 2, there is a white strip already there in the sheet that you have. That white strip should not already be there."
- "aren't you using raea to render?"
- "send me the mp4 as soon as it's ready with audio - try to fast forward it"
- "update, actually write a live progress bar of how many frames rendered"
- "Don't let the rocket fly away, it needs to stay after it's lap, we have very less time, fix it fastest possible way"
- "Write all the code then write a script that renders it in raea in mac os, I'll render on my mac"
- "The video is nice, I want the audio to be of that part where he says ready for liftoff"
- "ETA - NEED IT FAST"
- "FEEDBACK. Let's plan it first"
- "instead of you rendering it using Chrome and FFmpeg, make a script with all the code inside it that I can run on my Mac."
- "the streak that the rocket leaves on the planet, should just make that area transparent and a little less thick."
- "The first frame should be empty, and the planet pops out from the bottom in 0.5-0.7 s using a velocity graph for motion."
- "Design wise, it looks horrible. Apply design principles visual hierarchy in the ending."
- "Make this straight, instead of wavy"

**Decisions, rules and lessons:**
- **Rendering moved to the Mac.** After the first two MP4s, the user did not want renders on the VM. The pattern "one `curl ... | bash` line that downloads the project and renders it on the Mac" was born here and was reused for every later film.
- raea has no Linux ARM64 build. Anything written for raea on the VM is untested until the user runs it.
- Say early when a requested tool is not being used. The user had to ask.
- The user wants light backgrounds with grain, not dark ones, for this brand.
- Motion should follow a velocity curve (fast then easing out), not a plain fade or sweep.
- End cards need a clear order of importance: logo first, then the address, then the supporting line, one accent colour. Follow the brand's own banners.
- Helvetica at -60 letter spacing is treated as the user's standing type rule by 15 Dec.
- Claude cannot hear audio. Music cuts were chosen from loudness curves and speech timestamps, and the user was asked to check by ear each time.
- The shared folder is read-only from the VM; the user copies files in with `sudo cp` and types the password themselves.
- Things that failed: a leftover render process wrote into the same frame folder; a partial re-render was encoded with old frames; headed Chrome runs sometimes died partway (retry loops were added); preview servers stopped between sessions and had to be restarted.

**Where it stood at the end:** Version 6 was packaged and the Mac command was given. No render result or reply from the user is in the log. All raea renders of this outro were never seen by Claude. The Google Drive upload was never done.

---

## 13 Dec 2026 · Installing the cook and unlazy skills (session 1fd2e86b)

**Time:** 13 Dec 21:08–21:09 IST   **Worked in:** `~/.claude/skills/`

**What the user asked for:** install the cook skill from GitHub, then "install unlazy too", then asked what unlazy is.

**What happened, in order:**
- 21:08 Claude downloaded the cook repo to a scratch folder, read its README, skill file and its one script, scanned the docs for risky instructions, and copied it by hand into `~/.claude/skills/cook` (commit `b23cac6`). It did not run `npx skills add` and did not run the script. Needs Node and ffmpeg; both were present (Node v26.14.0, ffmpeg 7.1.6).
- Claude explained cook: built for long runs on its own (default floor of 8 hours for demos), asks all questions once at the start, uses many parallel helper agents, does not publish by default, and holds the final render until the user approves stills. The author's showcase run took about 45 hours.
- 21:08 Installed unlazy the same way at `~/.claude/skills/unlazy` (commit `1667149`, unreleased 2.1.0 source). No network access was found in its scripts. Its optional "Stop hook" (which blocks Claude from ending a turn while checks are unmet) was **not** installed because it changes Claude settings and needs consent.
- 21:09 Claude explained unlazy: before work starts, write a checklist file (`GATES.md`) with one checkable outcome per line and a command that proves it; do the work in passes; re-run every check before reporting. For big jobs it splits work into a tree of pieces (the "Depth Tree"). Cook sets the visual target and bar; unlazy makes sure the work gets finished.

**Reference videos / links the user gave:**
- `https://github.com/Leonxlnx/cook/tree/main`: the cook skill. Installed.
- unlazy: the user gave no link ("install unlazy too"). The repo address is unclear from the log.

**Files and folders made:** `~/.claude/skills/cook/`, `~/.claude/skills/unlazy/`

**Versions delivered:** none (no film work).

**The user's feedback, in their words:** "install this", "install unlazy too", "what is unlazy?"

**Decisions, rules and lessons:** third-party skills were read and checked before installing, and copied by hand. Hooks that change settings are not installed without consent.

**Where it stood at the end:** both skills installed. One minute later the user started the flowreel session using both.

---

## 13 to 14 Dec 2026 · The north star, the flowreel engine, Ledgerly and the first Rosaville films (session 3639fea8)

**Time:** 13 Dec 21:10 IST to 14 Dec 02:42 IST (about 5.5 hours, one long session that ran out of context six times and continued from summaries)   **Worked in:** `/home/jb/motion-work/` (session started in `/mnt/utm`, which is read-only for the VM user); skills in `~/.claude/skills/`; the user's renders land in the Mac shared folder (`/mnt/utm`)

**What the user asked for:**
The opening message (pasted note plus "/cook and /unlazy to develop the system"):
- "We are developing a animation style to replicate it for anything. any product."
- The **north star**: `https://www.instagram.com/p/Dejo2d9MgDk/`. Download it with yt-dlp. Break it down frame by frame with ffmpeg or another method, keeping the weak hardware in mind. Then read "animation speed, velocity graphs, textures, motion, asset style, depth, transitions, smoothness, lighting,pacing, everything end to end. and keep reporting to me."
- The objective: "make a skill that I can use in any agent and it can create amazing motion graphics video around anything like this one."
- The intended workflow of the skill: (1) take a product's website, read it, create or collect assets; (2) storyboard the whole thing and take the user's feedback; (3) build it, give output, make changes the user asks for.

Later in the same session the user asked for a real film for **rosaville.ai**, which went through many rounds.

**What happened, in order:**

*Part A. Studying the north star (21:10–21:16)*
- 21:10 Both skills loaded. Claude read cook's intake and target notes. pip, venv, sudo, numpy and OpenCV were not available, so Claude used the single-file official yt-dlp script (saved at `~/.local/bin/yt-dlp`) and did all analysis with Node and ffmpeg.
- 21:13 Reel downloaded: 3.9 MB, saved as `dl/northstar.mp4` (also `cook/refs/V01.mp4`). It is 1080x1920, 30 fps, 900 frames, 30 s. `/mnt/utm` was read-only, so work moved to `/home/jb/motion-work`.
- How it was broken down (cheap methods chosen for the weak machine):
  - ffmpeg scene-cut detection: **0 hard cuts** found.
  - Timestamped contact sheets at 5 frames per second (`cook/refs/V01/sheet_01.jpg` to `sheet_05.jpg`).
  - 24 key frames as eight three-up montages (`cook/refs/V01/keys/k1.jpg` to `k8.jpg`) for close reading of texture, light and depth.
  - Dense frame strips of five transitions (`cook/refs/V01/dense/cards.jpg`, `orb.jpg`, `logo.jpg`, `iris.jpg`).
  - `tools/motion-metrics.mjs`: per-frame motion energy (how much the picture changes), camera shift, brightness, and audio loudness, written to `analysis/metrics.csv`.
  - `tools/axis-shift.mjs`: full-resolution camera travel, with an easing curve fitted to the six main camera moves.
  - Colour samples of background and accents at 15 points, and grain strength.
- 21:15 First numbers: camera moves accelerate into each handoff, peaking at up to about 4000 px/s.
- 21:16 Full write-up saved as `cook/MOTION.md` and sent to the user. What it says about the north star:
  - One unbroken shot. No hard cuts. 9 scenes joined by 8 or more transitions in which **an object on screen becomes the next scene**.
  - Exactly 3 energy peaks (about 6.0 s, 13.0 s, 17.5 s), with calm within 0.5 s after each. Calm, peak, calm.
  - Outgoing camera moves speed up (ease-in); incoming scenes settle with a long ease-out. Entrances are staggered by about 0.13 s. No bounce.
  - Light structure: a dark stage, one bright gradient world in the middle, a dark close. A still logo hold of at least 1.2 s at the end.
  - Depth by blur and parallax on three planes (near moves 1.5x, far 0.5x).
  - Named moves: blocks falling in grid steps, follow-the-line, fly into a sphere, iris (a circle opening or closing), shrink to a ring, collapse to the logo.
  - Sound hits line up with picture events; the loudest sound is at the biggest transition.
  - Measured later for comparison: motion energy median 1.53 and 90th percentile 5.92; brightness range 4–171.
- Found a little later from full-size crops (added to MOTION.md as findings 10–13): the glass smooths away the grain behind it, so **grain belongs to the bright world, not the whole frame**; the backdrop is smeared and bent inward at card edges (refraction); lamp light is a broad flat arc with a soft edge, not a point glow; grain is fine and visible in shadows; falling blocks each have a gradient fill. Grain measured at 2.59 (14.6 s) and 1.51 (19.0 s), near zero in dark scenes.
- What product or brand the north star reel was for is unclear from the log. A rule was set: the source clip is never named in the skill's public files and no scene is copied 1:1.

*Part B. First engine and the Ledgerly proof reel (21:16–22:02)*
- 21:18 Wrote `cook/BRIEF.md` (bar: 9 out of 10 on six dimensions: composition, light, colour, materials, detail, motion), `cook/ROUNDS.md` (round log) and `GATES.md` (nine acceptance checks, G1–G9).
- 21:18–21:23 Wrote the render engine in the new folder `flowreel/engine/`: `core.js` (timing, easing, camera, `defineFilm`), `env.js` (canvas, layers, grain), `draw.js` (cards, glass, orbs, lines, text reveals, transitions), `index.js`, `host.mjs`, `still.mjs`. This is the first appearance of the name **flowreel**; why the name was chosen is not in the log.
  - Design: scenes are plain Canvas 2D code, drawn in Node with the `@napi-rs/canvas` library. No browser and no headless browser. Motion blur by drawing several sub-frames and averaging. ffmpeg encodes.
- 21:23 User switched the model and asked "ETA?". Answer: 45–60 minutes to a first watchable proof reel, 2–3 hours to an installed, tested skill.
- 21:24 Bug: all four Inter font weights rendered the same (each measured 536.72 px). Fix: register each weight under its own name ("Inter 400" and so on).
- Wrote `engine/render.mjs` and `engine/audio.mjs` (a synthesised soundtrack: a bed plus cue sounds such as tick, pop, tap, whoosh, rise, thud, chime). A smoke test rendered 120 frames in 21 s: 1080x1920, 4.0 s, 13.7 MB, -13.7 LUFS.
- 21:28 Wrote the proof film `flowreel/examples/ledgerly/film.js`: 26 s for **Ledgerly**, an invented bookkeeping product in teal and peach. Story: payment slips fall, tidy into rows, become one line, receipts match to the bank, merge into a check orb, fly into a bright world, "Travel spend this month?", a $1,284.60 chart, pan along months, a Tax pack card, iris to dark, pages and a ring, the ring shrinks, 12 to 0 hours, the orb becomes the mark, wordmark, "Books that close themselves", "Start free". Round 1 stills sent.
- ~21:30 **User feedback:** grain, lighting, diffusion and refraction were not visible in the sheets. Claude agreed: the glass was flat tinted, lighting was weak, grain was only in the bright world and vanished in small sheets.
- 21:31–21:33 Wrote `engine/optics.js`: one light per scene, real refraction (the glass samples the picture behind it, frosts it, bends it inward at the bevel), a broad top lamp, lit edges, bloom, clumpy grain. Compared a test card side by side with full-size crops of the reference (`cook/compare/r02/`). Applied to every Ledgerly scene.
- ~21:34 **User:** do not render here; give a render script; the user renders on the Mac with raea, and the output goes to the shared folder. Claude stopped the local render.
- 21:35–21:38 Claude studied raea's docs and source. raea's canvas replays every drawing step on the CPU each time pixels are read, which is too slow for the glass effect. Decision: **flowreel's own engine draws the frames on the Mac's processor, and raw frames are piped in order into `raea media encode`**, which makes the H.264 video with sound. Wrote `engine/render-raea.mjs`, `flowreel/raea/render-mac.sh`, `flowreel/raea/pack.mjs`, and `tools/fake-raea/raea` (a stand-in for raea, built on ffmpeg, used only to test the plumbing on the VM with a few tiny frames).
- 21:39 **User:** wanted a single command that downloads and renders, like the Planet Normal one. Claude wrote `flowreel/raea/get-and-render.sh` and served the package on port 8801.
- 21:41 Delivered: `curl -fsSL http://<VM address>:8801/render-ledgerly.sh | bash` (add `-s -- --draft` for half size). It downloads a 135 KB project to `~/Movies/Ledgerly_Reel_9x16`, fetches the drawing library (about 30 MB) and Node if needed, renders, and moves `Ledgerly_Reel_9x16.mp4` to the shared folder, which it finds by looking for two known marker files. Saved a memory note `render-on-mac-with-raea.md`.
- 21:55 User: rendered, check it. File: 780 frames, 26 s, 1080x1920, 30 fps, -14.1 LUFS, but **258 MB** (79 Mbit/s), far too big.
- Claude measured it against the north star: no hard cuts; grain too strong and coarse (ours 2.94 / 3.51 against 2.59 / 1.51); 84 nearly-still frames against 14; the biggest energy burst came at the wrong time.
- A helper agent with no context scored unlabelled stills (north star counted as about 9): colour 7.5, light 7, composition 6.5, materials 6.5, motion 6.5, detail 6.
- 22:02 Fixed on stills only and packed **Ledgerly v2**: slower pan past three month cards, not five; softer motion blur; the line now breaks into eight coloured pieces; the iris opens onto the next scene; smooth background fade at about 20 s; a larger hours counter with twelve lights; a slow camera push on frozen moments; finer grain; softer folds; lower encoder quality. Same command, output `Ledgerly_Reel_9x16_v2.mp4`.

*Part C. Rosaville, first attempt (22:10–23:00)*
- 22:10 **User:** make a real project with it for `https://rosaville.ai/`: find modern music, source all assets, storyboard, build, then give the Mac render command.
- Claude read the site in the browser. Brand: a four-petal rose made of dots, deep plum ink `#14081e`, magenta `#961e68`, blush white, Inter font. The site marks its numbers as "Example" and says it does not claim a style causes a result, so the film makes no growth promises.
- Downloaded the site's logo, mark and demo clip. Downloaded 16 free house tracks from Mixkit and measured tempo and drops with `tools/track-scan.mjs`.
- 22:14 Unsplash showed an automated-browser check. Claude did not work around it and used Burst (Shopify's free photo library).
- ~22:15 **User:** fast classical violin would be preferred. Claude chose Vivaldi's "Summer" Presto, a recording by Gregor Quendel on Pixabay (track 175720, Pixabay Content License: free for ads, credit optional). A track called "Vivaldi Storm" was rejected because it was Content ID registered. The 16 house tracks were dropped.
- 22:20 Music edit `summer-presto-edit.wav`: 29.5 s, splice in a silence; finale starts at 13.10 s, last chord at 26.14 s. Tempo 138 bpm, bar 1.304 s. `tools/hits.mjs` finds exact note attacks. User asked how long the video is: 29.5 s, 885 frames.
- Added photo support and music support to the engine. Wrote `projects/rosaville/STORYBOARD.md` (a clothes-shop story with "One product, three ways to wear it").
- 22:21–22:23 User asked why images were downloaded, then said to use their browser and Pinterest for good reel thumbnails, then "Use ytdlp to download" when Chrome's extension would not connect. Claude saved 86 cover images from four public Pinterest boards with yt-dlp.
- 22:26 User: "show me storyboard". Claude drew `storyboard.png` (ten frames with the real logo, colours and words).
- 22:28 **User:** wanted an imagined interface of the tool, with the background and gradient taken from the Rosaville website, and a lot of motion and dynamism. Claude read the site's live background (three blurred colour blobs drifting over 22, 27 and 31 s).
- 22:34–22:36 Wrote `engine/plane.js` (real perspective: a tilted plane the camera can fly over), `app.js` (five imagined app screens on one big board) and `film.js` in `projects/rosaville/reel/rosaville/`.
- 22:39 **User:** too crowded, and the image section is terrible; the user offered to supply images. Claude listed the 9 images needed and a declutter plan (one large post at a time, one app screen at a time, four posts not six, six posts in the ending not fifteen).
- 22:43 **User** gave a Pinterest pin and asked to download all its images. It was a 13-slide carousel (1080x1350 each): a designer's social post set for a savings app called Stacko, with green glass objects. Saved to `projects/rosaville/photos/pin-599893612913348806/`. Claude said slides 3–11 would work as posts but using them needs permission from the designer and the brand, and offered to design original posts.
- 22:44–22:51 User: "Design original posts", then "Extremely similar to the one I sent", then "Not just these graphics, but believable posts", then "Don't use images, just design generic finance posts for a demo client".
  - Claude wrote `flowreel/glass/glass.c`, a small C program that traces light through glass shapes (lens, moon, sprout, lock, bell, piggy bank and more) to make realistic glass objects.
  - `projects/rosaville/posts/posts.mjs` draws ten 1080x1350 finance posts for an invented client **"Pocado"**, with headlines such as "Where does your money actually go?" (the winning post) and "How do you save your first $1,000?". "Tuckaway" was dropped as a name because a similar app exists.
- 22:57–23:00 Film rebuilt around one post and one screen at a time. Three overlaps fixed on stills. Packed and tested with the stand-in encoder on a half-second slice.
- 23:00 Delivered: `curl -fsSL http://<VM address>:8801/render-rosaville.sh | bash` → `Rosaville_Reel_9x16.mp4`, 29.5 s, 1080x1920. Also reported that Ledgerly v2 had arrived: 25.4 s, 40 MB, fine technically, with two half-second freezes (21.0 s and 24.6 s). It was never scored.

*Part D. Rejection, concepts, and the moving storyboard (23:16–23:51)*
- 23:16 **User rejected the Rosaville reel:** "Horrible results." Problems named: motion dynamism and typography. The user gave a typography skill to use, asked for a full re-plan as a launch video using cook, with every beat mapped, helper agents drawing several storyboards, and match cuts. Also: prepare the flowreel skill, install it, and start this task in a new session.
- Claude measured the rejected render against the north star: 90th-percentile motion energy 22.3 against 5.9; brightness 153–238 against 4–171. Claude's own diagnosis: no idea (a feature tour); it jumped on every beat for five seconds then sat still; flat pale pink light throughout; about nine text sizes near the edges; almost no real transitions; a distorted logo. Process failure: it was approved from stills and never watched in motion.
- 23:20 User: "present me with concepts first".
- 23:23 Three concepts shown as key-frame sheets (`projects/rosaville/concepts/`):
  - **A. Taken apart:** one post worked, so why? It splits into four glass layers (hook, format, topic, style), which become the four petals of the logo.
  - **B. Stop refreshing:** it is 3 a.m., a post has 12 views; one circle stays in place and keeps changing (spinner, clock, record button, lens, chart, logo).
  - **C. Grow on purpose:** posts fall like seeds, one grows and blooms into the logo.
  - Claude recommended A. The user did not pick.
- 23:24 **User:** apply all principles, techniques and the visual concept of the north star; lots of dynamic movement; "amazing" animated typography in Helvetica at -60 kerning; redo the storyboards and show the animation concepts with diagrams. Shorter is fine.
- 23:27–23:34 Claude built a **moving storyboard**: a playable film, not static boards. Cut from 29.5 s to about 21 s, seven scenes, concept A with B's circle running through it. New folder `projects/rosaville/reel2/rosaville2/` with `film.js` and `type.js` (an animated type system with moves named drop, tighten, rise, shoot, roll, orbit). The VM has no Helvetica, so Nimbus Sans Bold (a lookalike with the same letter widths) stood in; the Mac's real Helvetica is used at render time if its widths match.
  - Three diagram sheets in `sheets/`: `1-scenes-and-motion.png` (camera and object paths), `2-match-cuts.png` (seven match cuts), `3-type-moves.png` (seven type moves with timing).
  - A self-contained playable page `Rosaville_Storyboard.html` (play, scrub, loop a scene, half and quarter speed), shown in the browser pane and sent to the user.
  - Busiest-moment motion score: new film 11, north star 6, rejected reel 22.
- 23:36 User: "Not yet, changes first".
- 23:41 **User's change notes (pasted):**
  1. Scene 1 should read "you post and post and post": add a third drop where cards and text fall to the lower third.
  2. Scene 2 ("one worked") has too much empty space: add Instagram stats (likes, views, graphs) as small cards scattered like a collage around the main card.
  3. The move into "why" does not work: use a camera whip, not a dissolve or a match cut with a wire. "WHY" fully capitalised. The falling dot must be the question mark's own dot.
  4. The dots-fall scene is fine.
  5. In the sphere scene, show a UI (even an imagined one), not the "1.6x versus typical post" text.
  6. "Know what to film" is fine but "know what" should be white. Text should always be white.
  7. Typography should be smaller with more white space. Use Swiss and especially Bauhaus design principles for type and multiple cards.
- 23:51 **Storyboard v2** shown (`Rosaville_Storyboard_v2.html`, 21.6 s, plus a fourth sheet `4-grid.png`). All notes applied. Layout on a four-column grid (margins 90, columns 210, gutters 20), type flush left, flat colour blocks and quarter circles. Busiest moments now score about 10.
- 23:51 User: "Yes, build it".

*Part E. The dark launch film and the skill install (23:51–00:27)*
- A check that drew every frame at small size was running. **User:** "again, don't render here - i'll render on mac". Claude stopped it and saved a stricter rule: no whole-film frame loops on the VM, not even tiny ones. Only single stills, small sheets, audio work, and measuring videos the Mac has made.
- Recut the violin track to 21.6 s (`summer-presto-21s.wav`): it stops as the camera whips to WHY?, the finale crashes in at 10.10 s on entering the sphere, the last chord lands at 19.30 s as the logo locks. Added 35 small sound cues.
- 23:58 Delivered: `curl -fsSL http://<VM address>:8801/render-rosaville2.sh | bash` → `Rosaville_Launch_9x16.mp4`.
- **The skill was finished and installed in the same step:** `flowreel/SKILL.md`, `references/` (story, motion, type, engine, delivery, lessons), `templates/beats.json` (a beat map), and check scripts (`pacing-check.mjs`, `type-check.mjs`, `beats-check.mjs`, `measure.mjs`, `player.mjs`). Installed as a link `~/.claude/skills/flowreel` → `/home/jb/motion-work/flowreel`. The typography skill was installed at `~/.claude/skills/vo-edit-typography` (it is text only; nothing in it runs). The pacing check **passes the north star and fails the rejected reel**. Claude finished the film in this session and did not start a new one, because the approved storyboard was already most of the film.
- 00:13 User: rendered; a few places need polish; go through the export, make a checklist, and show it before changing anything.
- 00:17 Claude checked the export (21.6 s, 1080x1920, 30 fps, 648 frames, 11.6 Mbps, -14.1 LUFS, pacing check passed) and built a **20-item polish checklist** page (`cook/out/board/polish.html`) with problem spots circled. Examples: an almost empty first frame (also the thumbnail), fast moves breaking into stacked copies, a post turning grey as it grows, words cut by a hard edge, "0.0×" showing on the product screen, upside-down words in the wheel, the name colliding with the logo, visible banding (steps) in dark gradients, a one-second stall in the product scene, no web address at the end, flat music volume.
- 00:19 User: fix all, plus a screenshot in the shared folder showing a card that stays too long and looks odd (the $1,000 post at about 16.4 s).
- 00:27 All 20 fixed, plus the card (it now lands, grows towards the centre as the dark closes in, then shrinks into the wheel in one move). Engine gains: floating-point motion-blur averaging with up to 64 samples (default 48), fine dither noise against banding, real Helvetica on the Mac when its widths agree within 2%. Same command, output `Rosaville_Launch_9x16_v2.mp4`; about twice the render time.

*Part F. Light mode, real posts, waitlist (00:41–02:42)*
- 00:41 **User:** showed it to Rosaville's founder. The founder wants brand colours in multiple shades, and light mode, not dark. Show a sheet of light-mode frames first.
- Claude read the live site colours: paper `#fffafb`, main plum `#961e68`, strong `#7d1857`, soft `#f6ebf1`, tints `#f1dfe9 #ead2df #d9a7c6 #c77dab`, ink `#14081e`, deep `#690b35`. The old orange, violet and hot pink were dropped because they were not brand colours.
- 00:45 Light sheet sent: 12 frames in film order with the shade strip along the bottom. Near-white paper with soft pink clouds; everything in shades of the one plum (11 shades, 9 from the site, 2 added to fill gaps); dark ink text, white only on dark plum blocks; white cards with soft shadows; the two demo posts redone in light mode. Built as a separate film so the dark one stays. User: "Approved, prepare it".
- 00:47 After 25 more in-between stills and two fixes (a grey smudge behind "Topic", grey joints in the spinning ring), delivered: `curl -fsSL http://<VM address>:8801/render-rosaville-light.sh | bash` → `Rosaville_Launch_9x16_Light.mp4`.
- 00:48 **User:** replace the placeholder posts with real ones; write a prompt for another Claude agent, which has the user's logins, to download real videos from a list of accounts.
- 00:49 Claude wrote the prompt: per account, look at the 30 most recent videos, work out median views, score each post as views ÷ median, download the top 5 and 3 ordinary ones, save all 30 covers, write `posts.csv` and `overview.jpg` into a `Rosaville_Posts` folder; look-only rules; stop at any captcha; never expose cookies. Claude also warned that the account owners must agree to appear in an ad.
- 01:11 The folder arrived with **30 cover images and no videos**, all from one Instagram account (metromediahouse).
- 01:15 Stills sent with real posts: the 120 small opening tiles are real covers (tinted plum); the winning post is a real one that opens with a "Why..." question (1,318 views against a typical 466, 2.8×); the product screen's "question hook 1.6×" is now a real figure from five posts; the "next post" is a later real post at 3.0×. Only 10 of the 30 covers were used; the others showed film stills, public figures, small children, other brands or other creators' clips. User: "Approved, prepare it".
- 01:18 Delivered: `render-rosaville-real.sh` → `Rosaville_Launch_9x16_Real.mp4` (one change: the post's first-line card now lands first so it can be read for a second).
- 01:26 User: rendered; the purple-tinted thumbnails at the start are not working; keep their own colours; check for other polish.
- 01:29 Thumbnails back in full colour, about 40% wider (11 across, not 15), brighter covers shown more often, three crops reframed so they do not cut through words; four other polishes. Delivered `render-rosaville-real2.sh` → `Rosaville_Launch_9x16_Real_v2.mp4`.
- 01:29 User: choose a coloured thumbnail for the stats section.
- 01:31 Claude chose a colourful group photo on white (a real winner: 1,392 views, 3.0× typical, 35 s) and switched that scene to this post's own numbers and first line. The winning reason became "Bold claim, 3.0×". Delivered `render-rosaville-real3.sh` → `Rosaville_Launch_9x16_Real_v3.mp4` (replaces the v2 command).
- 02:26 User: one last change, the call to action should ask people to join the waitlist. Claude also checked the v3 render in motion: nothing broken.
- 02:27 User: remove the "rosaville.ai" beside the button.
- 02:28 Delivered: `curl -fsSL http://<VM address>:8801/render-rosaville-waitlist.sh | bash` → `Rosaville_Launch_9x16_Waitlist.mp4`. It ends on the logo, "Know what to post next." and a "Join the waitlist" button. Claude noted the site's own button says "Get started", and that permission from the account owner is still needed.
- 02:42 User asked what the skill is called and whether it is installed. Answer: **flowreel**, installed; type `/flowreel` with a product website. It has not been tried from scratch on another product. The lessons from the real-posts rounds were not yet added to it.

**Reference videos / links the user gave:**
- `https://www.instagram.com/p/Dejo2d9MgDk/`: **the north star**, a 30 s vertical motion-graphics reel. Downloaded with yt-dlp (3.9 MB) to `dl/northstar.mp4` and `cook/refs/V01.mp4`. Studied with scene-cut detection, 5 fps contact sheets, 24 key frames, dense transition strips, per-frame motion, camera and brightness measurements, easing fits, colour and grain samples. Findings written to `cook/MOTION.md` (see Part A). It became the measuring stick for every film and the "must pass" example for the skill's pacing check. Whose product it advertises is unclear from the log.
- `https://rosaville.ai/`: the product site for the first real film. Read in the browser; logo, mark, colours, background gradient, wording and a demo clip collected (the demo clip was not used in the film).
- `https://in.pinterest.com/pin/599893612913348806/`: a 13-slide carousel of finance social posts with green glass objects (a designer's work for a savings app called Stacko). All 13 slides downloaded. Used as the style model for ten original "Pocado" posts; the slides themselves were not used in a film.
- `https://github.com/thestorytimekid/vo-edit-typography.git`: a typography skill for voiceover-led edits (three text files). Read in full, applied (one font, at most four words per set, safe margins, hold times), installed at `~/.claude/skills/vo-edit-typography`. The user's own choices (Helvetica, -60, lots of animated type) override it.
- Not given by the user but used: Pixabay track 175720 (Vivaldi "Summer" Presto, Gregor Quendel); public Pinterest boards (86 covers, later unused); Burst photos (later unused); Mixkit house tracks (rejected).

**Files and folders made** (all under `/home/jb/motion-work/` unless a full path is shown):
- `dl/northstar.mp4`, `dl/northstar.info.json`; `cook/refs/V01.mp4`, `cook/refs/V01/` (sheets, keys, dense)
- `cook/MOTION.md`, `cook/BRIEF.md`, `cook/ROUNDS.md`, `GATES.md`, `analysis/metrics.csv`, `analysis/ledgerly.csv`
- `tools/`: `motion-metrics.mjs`, `axis-shift.mjs`, `bench.mjs`, `grain.mjs`, `track-scan.mjs`, `hits.mjs`, `skill-lint.mjs`, `controls.mjs`, `smoke/`, `fake-raea/raea`
- `flowreel/` (the skill): `SKILL.md`; `references/{story,motion,type,engine,delivery,lessons}.md`; `templates/beats.json`; `engine/{core,env,draw,optics,plane,type,index}.js`; `engine/{host,still,render,render-raea,audio,measure,pacing-check,type-check,beats-check,player}.mjs`; `glass/glass.c`; `raea/{pack.mjs,render-mac.sh,get-and-render.sh}`; `examples/ledgerly/film.js`; `assets/fonts/` (Inter)
- `projects/rosaville/`: `site/`, `music/`, `photos/`, `posts/posts.mjs` and `posts/out/`, `STORYBOARD.md`, `storyboard.png`, `concepts/` (A, B, C sheets), `reel/rosaville/` (rejected first reel: `film.js`, `app.js`, `rose.js`), `reel2/rosaville2/` (launch film: `film.js`, `type.js`, `cut-music.mjs`, `diagrams.mjs`, `sheets/`, `Rosaville_Storyboard.html`, `Rosaville_Storyboard_v2.html`), `reel2/polish-page.mjs`. The exact folder names of the light, real-posts and waitlist copies are unclear from the log.
- `cook/stills/` (`r01`–`r04`, `rosa`, `rosa2`, `rosa3`, `rosa4`, `light`, `real`), `cook/compare/`, `cook/out/pack/` (served packages), `cook/out/stage/`, `cook/out/board/` (preview player, `polish.html`)
- `~/.local/bin/yt-dlp`; `~/.claude/skills/flowreel` (link); `~/.claude/skills/vo-edit-typography`
- `/home/jb/.claude/projects/-mnt-utm/memory/render-on-mac-with-raea.md` (the render rule)
- In the shared folder, made by the user's Mac renders: `Ledgerly_Reel_9x16.mp4`, `Ledgerly_Reel_9x16_v2.mp4`, `Rosaville_Reel_9x16.mp4`, `Rosaville_Launch_9x16.mp4`, `Rosaville_Launch_9x16_Real.mp4`, `Rosaville_Launch_9x16_Real_v3.mp4`, and the `Rosaville_Posts/` folder. Whether the dark v2 and the Light renders were made is not confirmed in the log.

**Versions delivered** (each is one Mac command of the form `curl -fsSL http://<VM address>:8801/<script> | bash`):
- 13 Dec 21:16 `cook/MOTION.md`, the north-star breakdown (document).
- 13 Dec 21:41 `render-ledgerly.sh` → `Ledgerly_Reel_9x16.mp4`
- 13 Dec 22:02 `render-ledgerly.sh` → `Ledgerly_Reel_9x16_v2.mp4`
- 13 Dec 23:00 `render-rosaville.sh` → `Rosaville_Reel_9x16.mp4`
- 13 Dec 23:23 three concept sheets (A, B, C)
- 13 Dec 23:34 `Rosaville_Storyboard.html` + 3 diagram sheets
- 13 Dec 23:51 `Rosaville_Storyboard_v2.html` + 4 diagram sheets
- 13 Dec 23:58 `render-rosaville2.sh` → `Rosaville_Launch_9x16.mp4`; flowreel skill installed
- 14 Dec 00:17 `polish.html`, the 20-item checklist
- 14 Dec 00:27 `render-rosaville2.sh` → `Rosaville_Launch_9x16_v2.mp4`
- 14 Dec 00:45 light-mode sheet of 12 frames
- 14 Dec 00:47 `render-rosaville-light.sh` → `Rosaville_Launch_9x16_Light.mp4`
- 14 Dec 00:49 the prompt for the post-collecting agent
- 14 Dec 01:18 `render-rosaville-real.sh` → `Rosaville_Launch_9x16_Real.mp4`
- 14 Dec 01:29 `render-rosaville-real2.sh` → `Rosaville_Launch_9x16_Real_v2.mp4`
- 14 Dec 01:31 `render-rosaville-real3.sh` → `Rosaville_Launch_9x16_Real_v3.mp4`
- 14 Dec 02:28 `render-rosaville-waitlist.sh` → `Rosaville_Launch_9x16_Waitlist.mp4`

**The user's feedback, in their words:**
- "I don't see the grain and lighting and the diffusion and refraction happening in the sheets of the proof reel"
- "Don't render here, give me render script, then I will render on my nac using raea, then move the output to shared folder"
- "rather give me one that downloads and renders like you did with that planet normal one"
- "classical fast paced violin would be preferred"
- "Why did we download images"
- "Rather use my broweser and pinterest to find good reel thumbnails"
- "I would want imagined interface of the tool + Steal BG and Bg gradient fro0m the rosaville website"
- "Like I want a lot of motion and dynamism"
- "I feel it's too crowded + The image section is terrible, You tell me what images you need, I'll give you the images"
- "Extremely similar to the one I sent"
- "Not just these graphics, but believable posts"
- "Don't use images, just design generic finance posts for a demo client"
- "Horrible results. WTF is wrong? Motion dynamism, typography."
- "map every beat, use subajents to draw multiple storyboards, There should be match cuts etc too. Overall you are making a banger video for rosaville.ai."
- "present me with concepts first"
- "apply all principles , techniques anf visual concept from the north star video. i need a lot of dynamic movement, amazing an9imated typography using hjelvetica @-60 kerning"
- "re do the storyboards,, even if not full, show me the animation concepts using diagrams"
- "even if we have to make it shorter it works"
- "Not yet, changes first"
- From the pasted change notes: "I would want a camera whip instead of it dissolving or trying to do a match cut with wire." / "In general I would want the color combination in a way where text is always white." / "overall typography needs to get smaller and needs to take more space. Think of white space when using typography. Implement a little bit of Swiss design principles, especially Bauhaus design principles"
- "again, don't render here - i'll render on mac"
- "there are a few places that need polish, look through the export and make a checklist and show me before moving"
- "that card stays there for too long looks odd"
- "He wants us to use brand colors, with multiple shades, and overall instead of dark, things should be in light mode in layman's terms"
- "In the start, the purple coloured thumbnails are not working well, keep them with their color please"
- "Choose a colored thumbnail for the stats section"
- "The CTA should be for people to join waitlist."
- "remove the \"rosaville.ai\" beside the button"

**Decisions, rules and lessons:**
- **How the skill came out of the north star.** The reel was measured, the findings became `cook/MOTION.md`, the findings became engine functions (iris, fly into a sphere, shrink to ring, follow the line, glass refraction, grain on the bright world only), and the measurements became automatic checks. The pacing check is built so that it accepts the north star and rejects the reel the user called horrible. Each failure in this session was turned into something a script can reject: the beat map, measured pacing, type rules, real match cuts.
- **Style rules taken from the north star:** one unbroken shot; no hard cuts; every scene change is an object becoming the next scene; calm, peak, calm with about three peaks; outgoing moves speed up, incoming moves settle long; no bounce; dark, one bright world, dark; depth by blur and parallax; a still hold of at least 1.2 s on the logo.
- **Never render the film on the VM.** No loops over all frames, even tiny ones. Allowed: single stills, small sheets, audio work, a live preview page in the visible browser, and measuring a video the Mac made. The user renders with one `curl ... | bash` line; the output goes to the shared folder; each new version gets a new file name so nothing is overwritten.
- **Show before building.** Concepts first, then a moving storyboard with diagrams, then the build. For polish: a checklist first, then fixes. For a new look: a sheet of stills first.
- **Typography:** Helvetica Bold at -60 letter spacing. Smaller type with more empty space. A four-column Swiss/Bauhaus grid, type flush left. On dark film, text always white; in light mode, dark ink text with white only on dark brand blocks.
- **Brand colour:** use the brand's own colours in several shades of one hue. Do not invent accent colours. The founder wanted light mode.
- **Do not judge from stills alone.** The first Rosaville reel was approved from stills and failed in motion. After that, Claude measured motion on every Mac render.
- **Do not tint real photos in the brand colour** when they are small; they read as texture, not posts. Show them in their own colours and big enough to read.
- **A film needs an idea,** not a tour of features. The winning idea tied the product's four things (format, topic, hook, style) to the logo's four petals.
- **Rights and honesty:** no real brand's posts without permission; invented numbers are labelled or disclosed; site numbers marked "Example" stay examples; real account posts need the owner's OK, most of all photos with recognisable faces. Small samples (five posts) were flagged.
- **Do not work around bot checks** (Unsplash); do not expose cookies or logins in the collecting prompt.
- Cook's "slop ban list" was carried into the style: no eyebrow labels, monospace uppercase text, random serif fonts, purple gradients, beige, 01/02/03 counters, decorative orbs or particles, shockwave rings, em dashes.
- The source clip is never named in the skill's public files, and a skill example must not carry a real company's brand (so the example is the invented Ledgerly).
- Claude cannot hear. All music choices and cuts were made by measurement and the user was asked to listen.
- Things that failed and why: flat tinted "glass" (no refraction); grain applied to the whole frame and too coarse; a 258 MB file from too high an encoder quality; fast moves strobing into stacked copies (fixed with more and better-weighted blur samples); banding in dark gradients (fixed with dither); a colour helper that returned an array and was silently ignored by the canvas (black bars and grey smears, twice); stock and Pinterest photos that looked like many different shops; download servers on the VM stopping when a session closed.

**Where it stood at the end:**
- The latest film is `Rosaville_Launch_9x16_Waitlist.mp4` (light mode, real posts, "Join the waitlist" button, no web address). The command was given at 02:28 IST on 14 Dec; no render result is in the log.
- Still open: permission from the metromediahouse account owner (especially the large group photo); a real waitlist link for the caption; the collecting agent delivered only covers, no videos.
- The flowreel skill is installed on the VM only and has never been run from scratch on a new product. Lessons from the real-posts rounds were not yet written into it. Of the skill's acceptance checks, G1–G3 passed; G4 (pacing gate on the export) was passed by hand but not re-run as a gate; G5 (critic scores) and G6 (a fresh-session beat-map test) were not done.
- Ledgerly v2 was never scored against the north star.
- The download server on the VM only runs while a session is open.

---

### References seen in these sessions

| Link | What it is | Date | What we did with it |
|---|---|---|---|
| `https://www.instagram.com/p/Dejo2d9MgDk/` | **The north star**: a 30 s vertical motion-graphics reel (1080x1920, 30 fps, one unbroken shot) | 13 Dec | Downloaded with yt-dlp. Broken down with scene-cut detection, contact sheets, key frames, transition strips, per-frame motion, camera, brightness, grain and colour measurements. Findings in `cook/MOTION.md`. It set the style rules, the engine's moves and the pacing check of the flowreel skill. |
| `https://in.pinterest.com/pin/1115555770231334836/` | Pinterest motion clip, style reference for the Planet Normal outro | 13 Dec | Downloaded as `ref/reference.mp4`, made into a contact sheet, studied only. |
| `(private Google Drive folder, link not recorded here)` | Planet Normal brand assets | 13 Dec | 16 logos and 11 banners downloaded and used in the outro. |
| `https://github.com/howseen-ai/claude-motion-design` | Motion-design skill | 13 Dec | Its web-page film and Chrome-capture pipeline made the first outro MP4s. |
| `https://github.com/shinyobjectz/raea` | raea, the renderer the user wants on the Mac | 13 Dec | No Linux ARM64 build. Used on the Mac: directly for the outro, and as the video encoder for flowreel films. |
| `https://github.com/Leonxlnx/cook/tree/main` | The cook skill (long build-and-compare loops against references) | 13 Dec | Read, checked, installed at `~/.claude/skills/cook`; used to run the flowreel build. |
| unlazy (no link in the log) | The unlazy skill (written acceptance checks before work) | 13 Dec | Installed at `~/.claude/skills/unlazy`; used for `GATES.md`. |
| `https://rosaville.ai/` | Product site for the first real flowreel film | 13–14 Dec | Read in the browser; logo, colours, background, wording collected; light-mode palette taken from its live styles. |
| `https://in.pinterest.com/pin/599893612913348806/` | 13-slide finance post carousel with glass objects | 13 Dec | All slides downloaded; used as the style model for ten original "Pocado" demo posts. |
| `https://github.com/thestorytimekid/vo-edit-typography.git` | Typography skill | 13 Dec | Read, applied to the type rules, installed at `~/.claude/skills/vo-edit-typography`. |

### Film versions made in these sessions

| Film | Version / pack name | Date | Status | One-line note |
|---|---|---|---|---|
| Planet Normal outro | dark-background first stills | 13 Dec | rejected | User wanted a light background, grain, no black strip. |
| Planet Normal outro | `PlanetNormal_Outro_16x9.mp4` (rocket flies away) | 13 Dec | rejected | 5.8 s, 66 MB, rendered on the VM; rocket must stay. |
| Planet Normal outro | `PlanetNormal_Outro_16x9.mp4` (rocket stays) | 13 Dec | approved ("The video is nice") | Same name, last 2.4 s redone. |
| Planet Normal outro | `PlanetNormal_Outro_16x9_liftoff.mp4` | 13 Dec | superseded | "We have liftoff" audio; the client then asked for the voice to go. |
| Planet Normal outro | `PlanetNormal_Outro_raea.tar.gz` (v2 raea project) | 13 Dec | superseded | Never run. |
| Planet Normal outro | v3, `render-planet-normal.sh` → `PlanetNormal_Outro_v3_16x9.mp4` | 13 Dec | rendered on the Mac, then client comments | 8 s, louder, voice removed, cooler animation; then slot and pop-up changes. The client's 15 Dec screenshot shows this version. |
| Planet Normal outro | v4 → `PlanetNormal_Outro_v4_16x9.mp4` | 15 Dec | rejected | Bigger subscribe text; user: looks horrible, no hierarchy. |
| Planet Normal outro | v5 → `PlanetNormal_Outro_v5_16x9.mp4` | 15 Dec | changed | New end card with navy wave band; user wanted the edge straight. |
| Planet Normal outro | v6 (same command) | 15 Dec | waiting | Straight navy band; no reply in the log. |
| Ledgerly proof reel | `Ledgerly_Reel_9x16.mp4` | 13 Dec | rendered, weak | 26 s, 258 MB; critic scores 6 to 7.5 against about 9 for the north star. |
| Ledgerly proof reel | `Ledgerly_Reel_9x16_v2.mp4` | 13 Dec | rendered, never scored | 25.4 s, 40 MB; two half-second freezes. |
| Rosaville reel | `Rosaville_Reel_9x16.mp4` | 13 Dec | rejected ("Horrible results") | 29.5 s app tour; too busy, flat light, weak type. |
| Rosaville launch | Concepts A, B, C | 13 Dec | not picked | Claude went with A plus B's circle. |
| Rosaville launch | `Rosaville_Storyboard.html` (moving storyboard v1) | 13 Dec | changes asked | 20.6 s, seven scenes, three diagram sheets. |
| Rosaville launch | `Rosaville_Storyboard_v2.html` | 13 Dec | approved ("Yes, build it") | 21.6 s, Swiss grid, white text, camera whip to WHY?. |
| Rosaville launch | `Rosaville_Launch_9x16.mp4` (dark) | 13 Dec | rendered, 20 polish items | First full launch film with music and 35 sound cues. |
| Rosaville launch | `Rosaville_Launch_9x16_v2.mp4` (dark, polished) | 14 Dec | superseded by light mode | All 20 fixes; founder then asked for light mode. Render not confirmed in the log. |
| Rosaville launch | `Rosaville_Launch_9x16_Light.mp4` | 14 Dec | look approved on stills | Brand plum in 11 shades on near-white. Render not confirmed in the log. |
| Rosaville launch | `Rosaville_Launch_9x16_Real.mp4` | 14 Dec | rendered, changes asked | Real covers from one account; purple tint on thumbnails rejected. |
| Rosaville launch | `Rosaville_Launch_9x16_Real_v2.mp4` | 14 Dec | superseded | Full-colour thumbnails; replaced by v3 two minutes later. |
| Rosaville launch | `Rosaville_Launch_9x16_Real_v3.mp4` | 14 Dec | rendered, one last change | Colourful group photo in the stats scene, "Bold claim, 3.0×". |
| Rosaville launch | `Rosaville_Launch_9x16_Waitlist.mp4` | 14 Dec | waiting | "Join the waitlist" button, web address removed; needs the account owner's permission. |
