# The line record and the run folder

Every run lives in a folder, `run/`, inside the current project or a temp folder. All agents return one fenced JSON block. The main model saves each agent's output to a file in `run/`, then runs a script. Nobody keeps the run in their head: the files are the memory.

## run/ layout

| File | Written by | Holds |
|---|---|---|
| `brief.json` | main model | `{topic, material: "true"|"own"|"fiction", from_notes: true|false, format: "reel"|"post", lines_target, word_budget, ending: "close"|"open", notes}` |
| `spines/planner-N.json` | planners | one ledger per planner (spine schema below) |
| `spines/kept.json` | `engine.py dedupe` | the spines left after near-duplicates are removed |
| `spines/verdicts.json` | spine judges | judge verdicts (judge schema below) |
| `spines/ranked.json` | `engine.py tally` | spines in ranked order |
| `drafts/D1.json` … `D4.json` | drafters | one full chain per drafter (chain schema below) |
| `checks/parser-Dn.json` | parser | the open/close labels for each draft |
| `checks/stack-Dn.json` | `engine.py stack` | pass/fail and problems for each draft |
| `checks/verdicts.json`, `checks/ranked.json` | draft judges, `engine.py tally` | the pick between drafts |
| `checks/reader-Dn-<model>.json` | blind readers | line-by-line reads |
| `checks/facts.json` | fact-checker | true stories only |
| `final.json` | main model | the chosen chain after assembly and revision |
| `final.md` | `engine.py render` | the piece, ready to paste, plus the ledger |

## Spine schema (planner output)

```json
{
  "angle": "the angle this planner was given",
  "long_loop": {"question": "the big question", "payoff": "the final answer, or null if left open", "ending": "close|open"},
  "ledger": [
    {"i": 1, "beat": "what this line reveals, in plain words",
     "closes": [], "opens": {"id": "Q1", "question": "…?", "w": 2},
     "held_back": ["what stays hidden after this line"]}
  ]
}
```

`w` is stakes on a labelled 0-3 scale. It is fixed at planning time.
- 0: trivia
- 1: mildly interesting
- 2: the reader cares about the outcome
- 3: something important for someone hangs on it

## Chain schema (drafter output)

```json
{
  "spine": "planner-N",
  "lines": [
    {"i": 1, "line": "the line as written", "closes": [], "opens": {"id": "Q1", "question": "…?"},
     "turn": "reframe|escalate|reverse|zoom|hidden-cause|who|time-jump|cost|confirm-twist|none",
     "obvious": ["what a reader would have predicted here"]}
  ]
}
```

## Parser schema (one label per line)

```json
{"lines": [{"i": 2, "closes": ["Q1"], "close_quality": "unexpected|expected|none",
  "opens": {"id": "Q2", "question": "…?", "specificity": "vague|specific|pointed", "trigger": "exact words from the line"},
  "advances": [], "answers_unasked": false, "lands": "at once|after a beat|confusing", "lands_why": "",
  "label": "open|close|both|neither"}],
 "long_loop": "Q1",
 "open_at_end": ["Q5"]}
```

`advances` lists questions the line answers in part but leaves open (usually the long loop). A partial answer counts as paying something off, and the question stays on the stack.

## Reader schema (one entry per line)

```json
{"lines": [{"i": 3, "held_question": "…? or none", "next_line_guess": "…",
  "curiosity": 0, "lost": false, "swipe": false}]}
```

`curiosity` runs from 0 to 3. Drop-off is the first line where `held_question` is "none" or `swipe` is true.

## Judge schema (one object per pair; a list when a judge does several pairs)

```json
{"names": {"Heron": "D3", "Kestrel": "D4"}, "first": "Heron", "a": "D3", "b": "D4", "order": "ab", "judge": "sonnet",
 "evidence": {"Heron": [{"quote": "at least 4 words copied exactly", "note": "…"}], "Kestrel": [{"quote": "…", "note": "…"}]},
 "winner": "Heron|Kestrel|tie", "margin": "slight|clear|decisive"}
```

Judges see codenames, never "A" and "B", and the codename shown first changes between the two orders. `engine.py tally <verdicts> --chains <folder> --out <ranked>` throws out any verdict whose quotes aren't in the piece they're filed under, then pools the rest. `--chains` is the folder holding `<id>.json` for each piece (`run/drafts` for drafts, `run/spines` for spines).
