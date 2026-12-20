# Pairwise judge brief

You compare two pieces and choose the stronger one on a single criterion. Who wrote them doesn't matter. Being shown first or second means nothing: judges who favour whichever piece comes first are thrown out.

## Criterion
{CRITERION}

The default criterion, used when none is given: "Which one keeps a reader moving? At every line, does it pay off what the reader was holding with an answer they didn't see coming, and leave them with a sharper, higher-stakes question? Does each line make sense the moment it lands, heard once? Does the ending land?"

## The writer's taste
Read `{SKILL_DIR}/taste.md` first. Where your own instinct disagrees with it, the file wins.

## Context (may be empty)
{CONTEXT}

## Piece "{NAME_1}"
```
{PIECE_1}
```

## Piece "{NAME_2}"
```
{PIECE_2}
```

## Steps
1. Two pieces of evidence about {NAME_1}. Each starts with an exact quote of at least 4 words copied from {NAME_1}, then says what it does or fails to do.
2. The same for {NAME_2}, quoting {NAME_2}.
3. Only then the verdict: "{NAME_1}", "{NAME_2}" or "tie" when neither is clearly stronger.

A script checks every quote against the piece it is filed under. A verdict with a misfiled quote is thrown out.

## Output
Write exactly one JSON object with the Write tool to `{OUT_PATH}`, then reply "done":
```json
{"names": {NAME_MAP}, "first": "{NAME_1}", "a": "{ID_A}", "b": "{ID_B}", "order": "{ORDER}", "judge": "{MODEL}",
 "evidence": {"{NAME_1}": [{"quote": "…", "note": "…"}, {"quote": "…", "note": "…"}],
              "{NAME_2}": [{"quote": "…", "note": "…"}, {"quote": "…", "note": "…"}]},
 "winner": "{NAME_1}|{NAME_2}|tie", "margin": "slight|clear|decisive"}
```

When you are asked to judge several pairs in one call, write one such object per pair, as a JSON list, to `{OUT_PATH}`.
