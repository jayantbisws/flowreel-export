# Cook ledger: flowreel

Started: 2026-12-13 21:10 (local)
Time: no floor set by the user
Bar: composition 9 | light 9 | color 9 | materials 9 | detail 9 | motion 9 (out of 10)
Calibration offset: none yet
Gate: stills approved no | final render not started

## Decisions

Made without asking, one line each.
- 21:15 Work lives in /home/jb/motion-work, because /mnt/utm is read-only for this user.
- 21:15 yt-dlp installed as the official single-file script in ~/.local/bin, because pip and sudo are not available.
- 21:40 Analysis uses ffmpeg piped into small Node scripts, because numpy and OpenCV are not installed and frames never need to touch the disk.
- 21:55 Render engine is Canvas 2D in Node (@napi-rs/canvas), not a headless browser, because it needs about 150 MB per worker, has no browser dependency, and the same scene code previews live in a visible browser tab.
- 21:55 Intake questions skipped; defaults taken from the user's prompt and listed in the first report, because the user asked for continuous reporting and can redirect at any time.
- 21:55 Proof reel uses an invented product, because a skill example must not carry a real company's brand.

## User feedback inbox

Exact words. Close an item only when a still or clip proves it.
- 2026-12-13, round 2: "I don't see the grain and lighting and the diffusion and refraction happening in the sheets of the proof reel" | round 2 | addressed, awaiting user confirmation, proof: cook/stills/r02/, cook/compare/r02/optics_v1.png
- 2026-12-13: "Don't render here, give me render script, then I will render on my nac using raea, then move the output to shared folder" and "rather give me one that downloads and renders like you did with that planet normal one" | delivery | one-line command built (flowreel/raea/), first render on the Mac succeeded, closed
- 2026-12-13: "it's rendered, check the video in the shared folder" | round 3 | checked, see round 3

---

## Rounds 1 and 2

Not scored by a critic. Round 2 rebuilt grain, lamp light, diffusion and refraction after user feedback (cook/stills/r02/).

## Round 3: the first full render, made on the Mac with raea

File: /mnt/utm/Ledgerly_Reel_9x16.mp4
Measured: 1080x1920, 30 fps, 780 frames, 26.0 s, -14.1 LUFS, peak -1.9 dBFS, 258 MB, 0 hard cuts at threshold 0.25, 84 nearly still frames (reference 14), grain 2.94 / 3.51 / 2.55 (reference 2.59 / 1.51 / 1.60).
Critic (one, fresh context, unlabelled A/B, reference taken as about 9): composition 6.5 | light 7 | color 7.5 | materials 6.5 | detail 6 | motion 6.5. Below the bar of 9 on every dimension.
Worst: month names unreadable in the pan; stage nearly empty at 3.5 to 4.2 s; iris is a black hole; background pops at 20 s; counter scene bare; frozen holds; coarse grain; small finish faults in type.
Keep: chart line that becomes the timeline, coloured threads between tiles, orb that becomes the bright world.

## Round 4: fixes, stills only (cook/stills/r04/)

Changed: soft shutter and 32 samples, slower pan over three months; line breaks into eight coloured tiles; iris opens onto the lit stage; backdrop crossfades around the ring; large clock with twelve lights; slow camera push in the holds; softer, broader folds; finer grain; chips moved off the month cards; button label larger and darker; encoder quality from master (0.95) to 0.78; length 26.0 to 25.4 s.
Measured on one still at 11.0 s: grain 2.80 / 2.32 / 2.03 (other patches than round 3, so not a strict before and after).
Not measured: critic scores, file size, near-still frames. They need the next Mac render.

---

## Rosaville launch film, version 2 (2026-12-13)

User: "Yes, build it", then "again, don't render here - i'll render on mac".
Built: 21.6 s, eight scenes, new violin cut (silence under WHY?, finale as the sphere opens, last chord at 19.30 s as the mark locks), 35 sound cues, mix -14.0 LUFS, peak -2.0 dB.
Checked here: stills, contact sheets, type check passed, one-line command tested on three frames with a stand-in encoder.
Not checked: full-speed playback, the music by ear, real Helvetica on the Mac, critic scores, pacing of the final video.

## Rosaville launch film, version 3 (2026-12-14)

Measured on the user's render of version 2: 1080x1920, 30 fps, 21.6 s, -14.1 LUFS, pacing check passed (9% loud, longest 0.5 s).
User: "Yes fix all" (20-point polish list) "+ that card stays there for too long looks odd" (the $1,000 post at 16.4 s).
Changed: all 20 points; the post now lands at 15.98 s and moves without parking into the wheel. Engine: floating-point motion blur, fine noise against banding, words on a circle can be flipped upright.
Checked here: single stills, type check, command tested on three small frames with a stand-in encoder.
Not checked: pacing of the new render, full-speed playback, sound by ear.

## Light version (2026-12-14)
- Asked by the client's founder: brand colours in several shades, light mode. Look approved by the user from one sheet of 12 stills.
- Film: projects/rosaville/reel2/rosaville3 (dark film kept in rosaville2). Pack: Rosaville_Launch_9x16_Light. Story, timing, cues and music unchanged.
- Fixed after approval: grey haze behind the second reason, grey smears in the spinning ring.
- Checked: 40+ single stills, type check, one-line command on 3 draft frames with a stand-in raea. Not checked: full render, playback at speed, critic scores.

## Real posts (2026-12-14)
- Shared folder held 30 covers of one account and posts.csv, no videos. Film copy: projects/rosaville/reel2/rosaville4; assets made by real-posts.mjs.
- 10 covers used. Left out: film stills, public figures, children, other brands, other creators' clips.
- Numbers are real: winner Ewx3ni6laIY 1,318 views, 22 likes, 2.8x a median of 466. Trait medians: 30 to 40 s 1.0x (12 posts), advice 1.1x (14, tagged by hand), question opening 1.6x (5), one person 0.9x (14, by hand). Black-and-white covers reach 2.7x (5) and are not shown.
- Stills approved. First-line card now lands first (readable from 4.0 s). Packed as Rosaville_Launch_9x16_Real; command tested on 3 draft frames with a stand-in raea. Account owner permission not confirmed.

## Real posts, round 2 (2026-12-14)
- Reviewed the Mac render Rosaville_Launch_9x16_Real.mp4: 1080x1920, 648 frames, -14.1 LUFS, pacing passed, brand plum correct (148 27 103 in the file).
- User: plum thumbnails do not work, keep their own colours. Tint removed; tiles 74x100 instead of 52x65 (11 across, not 15).
- Also: winner keeps its colours and gets a plum frame; blurred covers moved to the edges and cleared up; dots run on the line; no blank white card before the new post.
- Packed as Rosaville_Launch_9x16_Real_v2, command tested on 3 draft frames with a stand-in raea.
- Lesson: never tint small photos in the brand colour; at tile size they stop reading as posts.
- v3: winner changed to the colour group cover I5Q1cValV6g (1,392 views, 23 likes, 35 s, 3.0x). Hook is now "Bold claim" 3.0x (5 posts, tagged by hand), style "Bright" 1.4x (8 covers with mean brightness above 0.7). Packed as Rosaville_Launch_9x16_Real_v3, command tested.
- Waitlist version: closing button "Join the waitlist", no web address (user request). v3 render reviewed (648 frames, -14.1 LUFS, pacing passed). Packed as Rosaville_Launch_9x16_Waitlist, command tested.
