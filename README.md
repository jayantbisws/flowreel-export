# flowreel: the complete export

Everything made with the **flowreel** skill and the skills around it, from the first reference video
on 13 Dec 2026 to the backup on 20 Dec 2026, in one place, so another agent can take it over.

flowreel makes short product films in code: one unbroken shot where every scene turns into the next,
planned from the product's website, shown as a moving storyboard, cut to music, and rendered on a Mac
with one command.

## Start here

| If you want to... | Read |
|---|---|
| Take this work over as an agent | [HANDOFF.md](HANDOFF.md) |
| Know what happened, in order | [LOG.md](LOG.md), then the six chapters in [`log/`](log/) |
| Find a film, a version, or how to render it | [VIDEOS.md](VIDEOS.md) |
| See which example videos were studied and what came of each | [REFERENCES.md](REFERENCES.md) |
| Know what is missing and why | [NOT-INCLUDED.md](NOT-INCLUDED.md) |
| Use the skill itself | [`skills/flowreel/SKILL.md`](skills/flowreel/SKILL.md) |

## In numbers

| | |
|---|---|
| Days of work | 8 (13 to 20 Dec 2026), 17 working sessions |
| Reference videos analysed in depth | 11, plus about 60 short videos from one product's site |
| Films started | 14 |
| Packed film versions (each can be rendered again) | 36 |
| Skill versions | flowreel 1.0.0 to 1.4.0; five older snapshots kept |
| Skills | 7 (2 built here, 5 installed from other authors) |
| Log | 6 chapters, about 2,650 lines |
| Files | about 4,270 |

## What is where

```
README.md  HANDOFF.md  LOG.md  VIDEOS.md  REFERENCES.md  NOT-INCLUDED.md

log/                    the full dated history, six chapters

skills/                 the installed skills, exactly as used
  flowreel/             the film-making skill, v1.4.0 (engine, references, templates, example film)
  flowreel-brief/       asks every preference first and writes brief.json, v1.4.0
  cook/                 long build-and-compare loop against references (by Leon Lin, MIT)
  unlazy/               acceptance gates before work (by Leonxlnx, MIT)
  vo-edit-typography/   type rules for voiceover edits (by thestorytimekid)
  writing-engine/       reel and post writing with open-and-close loops (by thestorytimekid)
  writing-engine-math/  the measured version of the same
  _older-versions/      flowreel and flowreel-brief v1.1.0 to v1.3.0

motion-work/            the workshop (was ~/motion-work)
  flowreel/  flowreel-brief/    the SOURCE of the two skills: edit here, then build
  tools/                build script, lint, hand-off test, measuring tools
  video-analysis/       the standing method and tool for analysing any video
  analysis/             what was learned from each reference video
  cook/                 the cook loop's brief, motion rules and round scores; staged films
  brand/                brand studies (HeyClicky, Rosaville) and the Rosaville documents
  projects/             films: heyclicky, jensen, rosaville, rock
  old-versions/         15 packed film versions
  dist/                 the two skills packed as .skill files

codeclaude/             (was ~/Desktop/CodeClaude)
  planet-normal/        Planet Normal intro, outro and sting (client work)
  claude-duet/          the Claude Duet film
  old-versions/         17 packed film versions

planet-normal-outro/    the very first film, before flowreel (was ~/Videos/planet-normal-outro)
  old-versions/         4 packed film versions

extras/muse-launch/     what was left of a film the owner stopped and deleted

notes/
  agent-memory/         the standing notes the agent kept about the owner's rules and each project
  taste.json            the owner's standing taste rules, as flowreel stores them
  deleted-media/        file-by-file lists of the 8.7 GB deleted on 20 Dec

tools/collect-finished-videos-mac.sh    gathers the finished videos on the Mac
```

## Three things to know before you rely on this

1. **The finished videos are not here.** They are on the owner's Mac. Every packed version can be
   rendered again, and `tools/collect-finished-videos-mac.sh` gathers the existing ones.
2. **The reference clips are not here.** They were other people's videos. The links and the analyses are.
3. **Some of this is client work and other people's material** (Planet Normal, Rosaville, brand logos,
   music, a few third-party skills). Read the last section of [HANDOFF.md](HANDOFF.md) before sharing
   any of it further.
