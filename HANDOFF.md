# Handoff: read this first if you are the next agent

You are taking over a body of work: a skill called **flowreel** that makes short product films in
code, the skills around it, and every film made with it between 13 and 20 Dec 2026.
You have none of the earlier chat context. This page gives you what you need to carry on.

## The owner, in four lines

- A hobbyist who also does motion work for clients. Explain things in **plain, simple English**, briefly, no jargon.
- Was creative director at an editing studio and has a strong, specific eye. Expect direct feedback ("terrible again") and take it as direction, not as a reason to defend the work.
- Wants to **see** work early and often: a rough draft beats a long silence.
- Wants to be **asked** about every preference before a film starts (that is why `flowreel-brief` exists).

## Rules the owner has set (they hold until the owner changes them)

| Rule | Where it came from |
|---|---|
| **Never render a film on the Linux machine.** Not even a small pass over every frame. Single stills and small sheets only. Hand over one command that renders on the Mac with raea. Heavy jobs (cut-outs, path-traced frames) also go to the Mac. | `notes/agent-memory/render-on-mac-with-raea.md` |
| **Type: Helvetica, tracking -60, never italic or slanted**, also not for numbers. On Linux, bundle Nimbus Sans as a stand-in with the same widths. | `notes/agent-memory/type-helvetica-minus-60-no-italics.md`, `notes/taste.json` |
| **Show before you build:** concepts, then a moving storyboard, then the finish. Wait for a yes between them. | `skills/flowreel/SKILL.md` |
| **Work on screen.** Use the visible browser, not hidden or headless checks. | `notes/agent-memory/show-everything-on-screen.md` |
| **Analyse every video the full way** with `motion-work/video-analysis` (tool plus `METHOD.md`), including the B-roll study. | `notes/agent-memory/video-analysis-default.md` |
| **Never name a reference film or its maker in anything published or shown to a client.** Describe the look in its own words. | `skills/flowreel/SKILL.md` rule 6, `notes/agent-memory/studio-style-owned-never-named.md` |
| **The Rosaville comparison account stays anonymous** in anything public: no name, no covers, no raw view counts, no exact lines. | `notes/agent-memory/rosaville-comparison-account-anonymous.md` |
| **One folder per task**, with all its documents inside. | `notes/agent-memory/one-folder-per-task.md` |
| Cut-outs of filmed people may only be used to put graphics **behind** them. Never move people into other worlds. | `notes/agent-memory/jensen-time-machine-film.md` |
| Never fall back to a flat clip-art look. The bar is the ROCK style frames and its `ART-DIRECTION.md`. | `notes/agent-memory/rock-test-film.md` |

Also read `skills/flowreel/references/lessons.md`: each line there cost a rejected version.

## What is in this repository

| Folder | What it is | Where it lived |
|---|---|---|
| `skills/` | The 7 installed skills, as used. `_older-versions/` has 5 earlier snapshots of flowreel and flowreel-brief (v1.1.0 to v1.3.0). | `~/.claude/skills` |
| `motion-work/` | The workshop: the flowreel **source** (`flowreel/`, `flowreel-brief/`), build tools, the video analysis tool, reference analyses, the cook loop notes, and the HeyClicky, Jensen, Rosaville, ROCK and Ledgerly films. | `~/motion-work` |
| `codeclaude/` | Planet Normal intro, outro and sting; Claude Duet. | `~/Desktop/CodeClaude` |
| `planet-normal-outro/` | The very first film (before flowreel). | `~/Videos/planet-normal-outro` |
| `extras/muse-launch/` | What was left of the deleted Muse film. | system trash |
| `notes/` | The agent's saved memory notes, the standing taste rules, the lists of deleted media. | `~/.claude/projects/*/memory`, `~/.flowreel/taste.json` |
| `log/` and `LOG.md` | The full dated history, written from the session transcripts. | new |
| `tools/` | A Mac script that collects the finished videos. | new |

To put things back as they were: copy each folder to the place in the last column, run `npm install`
in `skills/flowreel` and `motion-work/flowreel`, and copy `notes/taste.json` to `~/.flowreel/taste.json`.
The `engine` links inside each project are relative, so the films also work from inside this repository.

## The skills

| Skill | What it does | Made by |
|---|---|---|
| `flowreel` (v1.4.0) | Makes the film: learn the product, find the idea, map beats to music, moving storyboard, finish, pack for the Mac. | built here |
| `flowreel-brief` (v1.4.0) | Asks the owner every preference in short rounds and writes `brief.json`. Runs before flowreel. | built here |
| `cook` | A long build-look-criticise-fix loop against reference images, with a numeric bar. Used around flowreel for high-ambition films. | Leon Lin, MIT, github.com/Leonxlnx/cook |
| `unlazy` | Writes acceptance gates first and checks them before reporting done. | Leonxlnx, MIT, github.com/Leonxlnx/unlazy |
| `vo-edit-typography` | Rules for on-screen type in voiceover-led edits. | github.com/thestorytimekid/vo-edit-typography |
| `writing-engine`, `writing-engine-math` | Writes reel scripts and posts with open-and-close loops, using a team of subagents. | github.com/thestorytimekid/loop-engine |

### How flowreel is edited

Edit only the **sources** in `motion-work/flowreel` and `motion-work/flowreel-brief`. Then run
`bash tools/build-skills.sh` inside `motion-work`: it lints both skills, runs a hand-off test, installs
them into `~/.claude/skills`, moves the version that was there into `~/.claude/skills/.trash`, and packs
`dist/flowreel.skill` and `dist/flowreel-brief.skill`. Raise the version in `flowreel/package.json`.
The source and the installed copy differ in two things only: the source has an unused `glass/` folder,
the installed copy has a `VERSION` file.

### How a film is made (short form)

1. `flowreel-brief` asks its questions and writes `brief.json` (a house style can pre-fill answers; the first one is `footage-essay`).
2. Open the product's site in the visible browser. Collect facts, words, colours, logo.
3. Three concepts as key-frame sheets. Recommend one. Wait.
4. Beat map (`templates/beats.json`, `engine/beats-check.mjs`), with the music chosen and measured (`engine/track-scan.mjs`).
5. `film.js` and a playable storyboard page (`engine/player.mjs`) with a feedback panel. Wait.
6. Take notes in (`engine/feedback.mjs add`), answer every note, finish. For big films wrap this in `/cook`.
7. Pack (`raea/pack.mjs`), hand over one render command for the Mac.
8. When the video comes back: `engine/pacing-check.mjs`, a review page (`engine/review.mjs`), and ask which notes should hold for every film (they go to `~/.flowreel/taste.json`).

Full detail: `skills/flowreel/SKILL.md` and its `references/` folder.

## Where each film stands

See [VIDEOS.md](VIDEOS.md) for the files. Short status (from the last notes on each; check the log before acting):

- **Planet Normal** (client): Intro v9, Outro v7 lead-in and Sting v1 are the latest. No verdict on them is recorded. Still open with the client: the real YouTube handle (`@PlanetNormal` is a placeholder), music stems, and the intro being longer than the 5 to 8 s brief. See `log/05-*`.
- **Rosaville** (client): Launch "Waitlist" and "Meet" are the latest films. The Launch "Real" and "Waitlist" cuts show another account's real covers and numbers and must be fixed before they are published. Documents: ideas v2 and the visual direction are current and unreviewed; `Rosaville_December_ideas.docx` (v1) states a wrong fact and must not be sent. See `log/03-*`.
- **Claude Duet**: v1 packed, waiting for the Mac render. The two music joins were never checked by ear.
- **Jensen Time Machine**: v3 packed, waiting for the Mac draft. Footage must be fetched again first.
- **ROCK**: stopped at three style frames, waiting for the owner to say whether that look is the bar. No film file yet.
- **HeyClicky**: v2 "buddy" was rendered; v3 is waiting on the owner's render and feedback.
- **Ledgerly**: the skill's example film. It fails the later, stricter pacing check.
- **Muse, KAZE**: stopped and deleted by the owner.
- **The skills** have never been tested from scratch by a different agent on a new product. That is a good first job.

## Things to know before you publish or share anything from here

- Client material is in here (Planet Normal, Rosaville). Treat it as the client's.
- Music: each film's notes say where its track came from. `codeclaude/claude-duet/music/SOURCES.md` is the fullest example. Do not reuse a track without checking its licence.
- Third-party skills keep their own licences. `vo-edit-typography` and `writing-engine` have no licence file upstream.
- What is missing from this repository, and why: [NOT-INCLUDED.md](NOT-INCLUDED.md).
