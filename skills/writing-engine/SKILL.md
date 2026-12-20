---
name: writing-engine
description: Writes storytelling reels on any topic (and written posts) with the open-and-close-loops method. Every line pays off the question the last line raised and plants a sharper one, so the reader never has a reason to stop. It runs a team of subagents (planners, drafters, a loop parser, blind readers and pairwise judges) before anything is written. Use when the user says "/writing-engine", "write this with loops", "open and close loops", "make this impossible to scroll past", or asks for a reel script or post that has to hold attention line by line. For a measured version with a tension chart, use writing-engine-math.
---

# writing-engine

You run a writers' room. You never write the piece in one go. Planners find the question, drafters chase it line by line, a parser checks the structure, blind readers test it, and judges compare. You assemble what wins.

`SKILL_DIR` is this skill's base directory. Read `SKILL_DIR/method.md` once before you start. Agent briefs live in `SKILL_DIR/agents/`, and the helper script is `SKILL_DIR/scripts/engine.py`.

## How to run an agent
1. Read its brief file.
2. Replace every `{PLACEHOLDER}`, using `SKILL_DIR` for `{SKILL_DIR}`. Change the brief's output line so the agent **writes its JSON with the Write tool to an absolute path in `run/`** and replies only "done".
3. Save the filled brief to `run/raw/prompt-<name>.txt`. Send the Agent tool a one-line prompt: "Read the file <path>. It is your full brief. Follow it exactly." This keeps long briefs out of your own context.
4. If an agent replies with JSON instead of writing the file, save the reply and run `python3 SKILL_DIR/scripts/engine.py extract <reply.txt> <out.json>`.

Agents in the same step run in parallel: send them in one message. Keep only file paths and short summaries in your own context. The files hold the run.

## Step 0: Brief
Work out the topic, the material (`true`, `own` for the writer's own story, or `fiction`; see method.md), the format (reel or post), the length (reel 8-14 lines, post 8-15), the word budget and the ending (close the long loop, or leave one open for a CTA). Take them from the request, or use these defaults: storytelling reel, 10 lines, 140 words (about 55 seconds spoken; a reel never goes past 150), close the long loop, and true story unless the user says otherwise. If the user gives notes, pass them in `{NOTES}` in full and decide which kind they are:
- **Researched notes** (a story they've researched, talking points, sources, facts about someone else): material `true`, with `"from_notes": true` in the brief. The notes are the source. Planners and drafters build from them and add no facts beyond them; they may reorder, withhold and choose which points to use. The fact-check in step 6b still runs, on the final lines, and also flags anything in the notes themselves that doesn't hold up.
- **Their own story** (something that happened to them): material `own`. Use only what they gave, skip the fact-check, and never change their facts.

If it isn't clear which, treat it as researched notes. Write `run/brief.json` with the fields in record.md. Only ask if the topic itself is missing.

## Step 1: Plan (3 planners, parallel, model `opus`)
Brief: `agents/planner.md`. Put the material type in `{NOTES}` as well as any notes. Give each planner a different `{ANGLE}`:
- A: "the person: tell it through one person at one moment of decision, and what it cost them"
- B: "the object: tell it through one concrete thing (an object, a number, a document, a place) that carries the whole story, and reveal what it really means last"
- C: "the outcome nobody bets on: open with an ending or an event that seems impossible, then walk back to why it happened"

Every angle is a story. Even a dry or abstract topic gets a person, a moment and stakes (see "Storytelling on any topic" in method.md).

Save the replies as `spines/planner-A.json` and so on. Then run `engine.py dedupe run/spines/planner-*.json --out run/spines/kept.json`.

## Step 2: Pick spines (2 judges, opposite orders)
Brief: `agents/judge.md`. Set `{CRITERION}` to: "Which plan has the stronger long loop (a question a stranger would stop for, with a true payoff they wouldn't guess) and a ledger where every answer raises a higher-stakes question?"

Two judges, model `sonnet` and model `opus`. **Each judge sees every pair twice, once in each order, as separate comparisons in the same call.** A pair whose verdict flips with the order counts as a tie. In testing, Opus picked whichever plan it saw first 3 times out of 3, so a single order can't be trusted from any model. Never use `haiku` as a judge.

**Codenames, never A and B.** Judges shown "A" and "B" filed their evidence under the wrong piece. Give each piece one bird codename for the whole step (Heron, Kestrel, Wren, Plover…) and keep it fixed. Only the order changes. For a plan, show its ledger as numbered beats (`engine.py lines` doesn't apply; list each beat and the question it opens), not raw JSON. Leave `{CONTEXT}` empty unless the user gave notes.

Fill one copy of the comparison section of `agents/judge.md` per pair and per order, put them all in one brief, and ask for a JSON list. Each judge writes its list to `run/spines/verdicts-<model>.json`. Join both lists into `run/spines/verdicts.json`, then run `engine.py tally run/spines/verdicts.json --chains run/spines --out run/spines/ranked.json`. Report any dropped verdicts. Keep the top 2. On a tie, prefer the spine with more `w` = 3 questions, then use your own call.

## Step 3: Draft (4 drafters, parallel, model `opus`)
Brief: `agents/drafter.md`. Set `{FORMAT}` to the format, the line target and the ending, and `{WORD_BUDGET}` to the brief's word budget. Set `{NOTES}` to the writer's notes, or "none". Assign 2 drafters to each kept spine, and give each a different `{TURNS}`:
- D1: "reframe, hidden cause, zoom"
- D2: "reverse, escalate, confirm-then-twist"
- D3: "who-not-what, cost, time jump"
- D4: "zoom, reverse, reframe"

Save the replies as `drafts/D1.json` to `drafts/D4.json`.

## Step 4: Check (1 parser per draft, then judges and 4 blind readers)
- **Parser:** brief `agents/parser.md`, model `sonnet` (haiku gave different labels when it re-read the same text). Use `engine.py lines drafts/Dn.json` for `{NUMBERED_LINES}`. Then run `engine.py stack checks/parser-Dn.json --ending <ending> --chain run/drafts/Dn.json --format <format> --out checks/stack-Dn.json`. With `--chain`, the script also checks length (a reel line over 16 words or a reel over 150 words is a hard fail), and that each open's trigger words really are in the line.
- **Which drafts go forward.** Drafts with `pass: true` go forward.
  - If two or more pass, judge the passing drafts against each other (sonnet + opus, both orders each, codenames, default criterion) and tally with `--chains run/drafts`. The top 2 are the winner and the runner-up.
  - If exactly one passes, it is the winner. The runner-up is the failing draft with the fewest hard problems. Use it only as a source of lines in step 5.
  - If none passes, rank by fewest hard problems, then fewest soft problems. If two tie, judge them against each other. The winner's problems get fixed in step 6.
- **Readers:** brief `agents/reader.md`, 2 readers on each of the winner and the runner-up (4 in all), models `sonnet` and `haiku`. Seal the draft first: `engine.py seal run/drafts/Dn.json --store run/.sealed` prints a token. Set `{REVEAL_CMD}` to `python3 "SKILL_DIR/scripts/engine.py" reveal <token> --store "<absolute path to run/.sealed>"` (keep the quotes: folder names may have spaces). The reader then pulls one line at a time and never sees the whole piece. Run `engine.py reader checks/reader-*.json --n <lines>`. It lists where readers dropped, the lines they rated 0-1, and the lines where they were `lost`.

## Step 5: Assemble (you)
Start from the winning draft. Where a line is weak (the parser flagged it, readers dropped there or were lost there, or curiosity is 0-1), look at the same beat in the runner-up and the other drafts. If more than one version is close, show the two whole pieces (one with each version) to the sonnet and opus judges, both orders, with the criterion "Which version of line N pays off the line before more surprisingly, and lands at once?", and write to `run/checks/line-N-verdicts.json`. Keep the chain sequential: a line you swap in must still pay off the line before it. Write `run/final.json` using the chain schema.

## Step 6: One revision, then the final check
Rewrite only the lines the parser or readers flagged, and fix any length problem by cutting words, never by cutting a payoff. Then run the parser and stack check again (with `--chain run/final.json --format <format>`), plus one fresh blind reader (model `opus`). Revise once only. If the revision itself created a new hard problem, you may fix that one line once more and re-run the stack check. Beyond that, report what remains honestly rather than looping.

## Step 6b: Fact-check (true stories only)
Run one agent (model `sonnet`, general-purpose, allowed to search the web). Give it the final lines (and, when the piece was built from researched notes, the notes too) and this instruction: "List every factual claim. Check each against reliable sources. Return the claims as true, wrong (give the fix) or unverifiable, as JSON." Fix wrong claims in the line's own words. Soften or cut unverifiable ones. When the piece was built from researched notes, list in the delivery any point in the notes the checker found wrong or unverifiable, so the writer can fix their research. If the writer's own story is the material, skip this step and never change their facts.

## Step 7: Format and deliver
The drafters already wrote to `SKILL_DIR/formats.md` and the script has checked length, so nothing gets rewritten here. Run `engine.py render run/final.json --format <f> --out run/final.md`.

Show the user:
1. The piece.
2. The ledger table.
3. One line each: the stack diagram, where the readers dropped (or "read to the end"), and anything still weak.

## Rules that keep it honest
- Every claim in a non-fiction piece must be true. Drafters choose unexpected answers, not invented ones. If a fact can't be checked, say so in the delivery note.
- Your own opinion never decides alone. Use the parser for structure, readers for pull, and judges for choices.
- Never report a check you didn't run.
- Cost: about 20 agent calls (19 measured end to end in testing) and roughly 10-15 minutes per piece. Tell the user if a run is going to take longer.
