# What is not in this repository, and why

Read this before you look for a file that is not here.

## 1. Finished videos (`.mp4`)

**Not here.** Films are rendered on the owner's Mac, never on the Linux machine where the code is
written. The few local copies were deleted on 20 Dec 2026 to free disk space (the owner asked for this).

Where they are:
- On the Mac, in `~/Movies/<video name>/` (every render script works there first).
- In the Mac folder shared with the Linux machine: `PlanetNormal_Intro_16x9_60fps_v8.mp4`,
  `PlanetNormal_Intro_16x9_60fps_v9.mp4`, `PlanetNormal_Outro_v6_LeadIn_20s.wav`,
  `Rosaville_Meet_16x9.mp4`, `Rosaville_Launch_9x16_Waitlist.mp4`.
  (The shared folder was not connected when this export was made, so this could not be checked again.)

How to add them: on the Mac run `bash tools/collect-finished-videos-mac.sh`. It copies every finished
film it finds into one folder on the Desktop. With `--upload <owner>/<repo>` it also attaches them to a
GitHub release of this repository. The script has only been syntax-checked, not run on a Mac.

Every film can also be rendered again from its packed version: see [VIDEOS.md](VIDEOS.md).

## 2. Reference videos (the clips that were studied)

**Not here.** They were other people's videos (Instagram reels, a Pinterest pin, a product's website
videos, a YouTube interview), downloaded only for study, and deleted on 20 Dec 2026.
The links, and everything learned from each one, are in [REFERENCES.md](REFERENCES.md) and
`motion-work/analysis/`.

## 3. Everything deleted in the 20 Dec 2026 clean-up

About 8.7 GB in 5,100 files: rendered frames, stills, comparison sheets, packed `.tar.gz` bundles
(their contents are kept unpacked in the `old-versions/` folders), storyboard pages with pictures
baked in, unused music candidates, source photos, and two raw podcast recordings.
The complete lists, file by file with sizes, are in `notes/deleted-media/`.

Because of this, a few links inside the folders point at files that no longer exist:
- `motion-work/projects/heyclicky/share/*.html` (the three storyboard pages)
- `codeclaude/planet-normal/storyboard/v3`

Storyboard pages can be rebuilt with `node engine/player.mjs film.js --out Storyboard.html`.

## 4. Jensen footage

`motion-work/projects/jensen` cannot render until its footage is fetched again (YouTube video
`7ARBJQn6QkM`) and the cut-out step is re-run. The transcript and word timings are kept.

## 5. The Muse launch film

The owner deleted this project on 18 Dec 2026. Its code, brief and research were still in the system
trash and are saved in `extras/muse-launch/`. Its footage, music and fonts are gone.

## 6. Files in the Mac shared folder

Client brand packs, a content-direction PDF, the Planet Normal theme tune as first delivered, and a
folder of post data used for Rosaville lived only in the Mac shared folder. It was not connected
when this export was made. Copies that were pulled into the projects (logos, music cuts, fonts) are here.

## 7. Small things left out on purpose

- `node_modules` folders. Rebuild with `npm install` in `skills/flowreel` (Node 20 or newer).
- Raw chat transcripts of the working sessions. They hold pasted private messages. The log in
  `log/` was written from them instead.
- One saved Pinterest web page (a stranger's page, with their contact details in it).
- The cut-out model's weights in `motion-work/tools/matte-model` (large, downloaded by its script).
- Two third-party skills that were never part of this work (`impeccable`, `synced`).
- Pages published as Claude artifacts ("Second reel analysis", "Rosaville social ideas",
  "Rosaville: five writer briefs"). Their links open only for the owner. Their source files are in
  `motion-work/analysis/ref2/page` and `motion-work/brand/rosaville/`.
