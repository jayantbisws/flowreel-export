---
name: writing-engine-math
description: The measured version of writing-engine. It writes storytelling reels on any topic (and written posts) with the open-and-close-loops method, then measures every line from how blind readers actually forecast it (suspense, payoff surprise, the pull of the new question, the long loop's decline). You get the script plus a loop diagram, a tension chart and the weak lines named; say "rebuild" to have them rewritten. Use when the user says "/writing-engine-math", "math mode", "measure the loops", "show me the tension curve", or wants numbers behind a script. Default mode is audit; say "search mode" for a full line-by-line beam search, which is slower and heavier.
---

# writing-engine-math

This is everything writing-engine does, plus a measured layer. The numbers come from what agents *do*, never from asking anyone to rate how good a line is:
- **Forecasters** spread points across possible answers, which gives p (their best guess) and H (how uncertain they are).
- **A matcher** records which answer actually came, which gives the surprise.
- **Checkers** confirm each answer was planted and is understood.

`SKILL_DIR` is this skill's base directory. Read `SKILL_DIR/method.md` and `SKILL_DIR/math.md` before you start.

## Mode: audit (default)

**Step 1. Write the piece.** Run every step of `SKILL_DIR/engine.md` (the writing-engine procedure) up to `run/final.json`, including its parser and stack check. Keep `run/spines/` too, because the stakes `w` come from the winning spine's ledger.

**Step 2. Measure** (7 agents, in two waves).
- **Wave 1: enumerator** (brief `agents/enumerator.md`, model `sonnet`). For every question in the parser output, plus the long loop again at about one-third and two-thirds of the way through, give the lines up to and including the line that opens it. Save the reply as `math/enum.json`. Name the re-forecast items `LL@<line>`, and give them the long loop's own options.
- **Wave 2, in parallel:**
  - **3 forecasters** (brief `agents/forecaster.md`), one per model: `haiku`, `sonnet` and `opus`. Each sees, for each question, only the lines up to the opening line, plus the options. Save as `math/f1.json` to `math/f3.json`.
  - **1 matcher** (brief `agents/matcher.md`, model `sonnet`). It gets each closed question, its options and the line that closes it. Save as `math/matches.json`.
  - **2 checkers** (brief `agents/checker.md`, models `sonnet` and `opus`). They get every line that closes something, with its intended meaning taken from the drafter's beat. Save as `math/c1.json` and `math/c2.json`.
- Write `math/stakes.json` (`{"Q1": w, …}`) from the spine ledger, matching each question to the line that opens it.
- Run `python3 SKILL_DIR/scripts/measure.py --parser run/checks/parser-final.json --enum math/enum.json --forecasts math/f1.json math/f2.json math/f3.json --matches math/matches.json --checks math/c1.json math/c2.json --stakes math/stakes.json --out math/report.json --md math/report.md`

**Step 3. Rebuild the weak lines (only if the user asks: "rebuild").** By default, stop after Step 2 and deliver the measurements with the flagged lines named. In testing, a full rebuild cost 30 extra agent calls and kept the original line 3 times out of 4. Never flag the last line for low suspense or pull (an ending has nothing left to pull towards), and judge line 1's pull against its own stakes. If a rebuilt piece fails the final stack check, put the original line back and say so. When asked, for each line in `summary.rebuild`:
- Have 2 drafters (brief `agents/drafter.md`, with the rest of the chain as fixed context) write 2 candidates each for that one line.
- Measure the candidates the same way. You only need new forecasts for a question the candidate *opens*: closes reuse the forecasts you already have.
- Keep the best 4 by L, then let the pairwise judges choose among them (brief `agents/judge.md`, sonnet and opus, each seeing both orders, codenames, as in engine.md step 2). L filters; judges decide.
- Rebuild one line at a time, in order. After the rebuild, run the parser and stack check once more.

**Step 4. Deliver.** Give the user:
1. The piece.
2. The ledger.
3. The loop diagram from `engine.py stack`.
4. The table and tension chart from `math/report.md`.
5. One honest line on what's still weakest.

Cost: about 8 agent calls on top of writing-engine for the measurements (measured: 7), roughly 5 minutes. With rebuild: about 40 (measured), 15-20 minutes.

## Mode: search (only when the user asks)

A line-by-line beam search, with the method and maths set out in `SKILL_DIR/math.md`:
- Keep 2 partial scripts.
- For each, 2 drafters each write 2 next-line candidates.
- Measure the candidates in a batch: 1 enumerator, 3 forecasters, 1 matcher, and 2 checkers on the shortlist only.
- L cuts the field to 4, and the pairwise judges keep 2.
- Rank partial scripts by the mean L so far.

Cost: about 100-130 agent calls, roughly 35-50 minutes. Warn the user before starting, and stop at the end of the piece.

## Rules
- Read the numbers relative to other drafts of the same piece, never as absolute grades.
- A line that fails a gate (not planted, not understood, more than 3 open questions, a question held for more than 4 lines with no progress, or an empty stack before the end) is named as a must-fix in the delivery, whatever its L, and is the first line rebuilt if the user asks for a rebuild.
- If the Agent tool ignores the model choice, use one model with 5 forecasters instead of 3, and say so in the delivery.
- Never report a number you didn't compute.
