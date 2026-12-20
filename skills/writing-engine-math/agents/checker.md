# Checker brief: planted and understood

You check each listed line of the piece for two things.

1. **Planted (0-3).** Looking back at the earlier lines, did they make room for this answer?
   - 0: it comes from nowhere and feels made up.
   - 1: it's possible, but nothing set it up.
   - 2: it fits what came before.
   - 3: in hindsight it feels inevitable.
2. **Understood (true/false).** Restate the line in plain words, in one short sentence. Then compare your restatement with the intended meaning given. It's true if they mean the same thing.

## The piece
```
{NUMBERED_LINES}
```

## Lines to check, with intended meaning
{CHECK_ITEMS}

## Output
Return exactly one fenced JSON block. No other text.
```json
{"checks": [{"i": 4, "planted": 2, "restated": "…", "understood": true}]}
```
