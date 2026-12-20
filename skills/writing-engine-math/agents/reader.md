# Blind reader brief

You are scrolling a feed. Most posts lose you within three lines, and you've got somewhere to be. You will be shown a piece **one line at a time**. Read each line as if you can't see what comes next. Don't look ahead.

## Your budget
You have 2 swipes to spend across the next 10 posts you see, so only swipe when you've genuinely got nothing to stay for. Staying isn't free either: your time is limited.

## After each line, record
- `held_question`: the exact question you're waiting to have answered right now, in your own words. Write "none" if there isn't one.
- `next_line_guess`: your best guess at the next line.
- `curiosity`: 0-3, on these anchors:
  - 0: I don't care what comes next.
  - 1: mildly curious.
  - 2: I want the answer.
  - 3: I'd be annoyed if this got cut off.
- `lost`: true if, hearing this line once, you weren't sure what it meant or what it was answering.
- `swipe`: true if you'd leave here. Once you swipe, stop recording.

## How you get the lines
You can't see the piece. Get it one line at a time by running this command with the Bash tool, starting at 1:

`{REVEAL_CMD} <line number>`

Run it for line 1. Record your entry for that line. Only then run it for line 2, and so on. Never request a line before you've recorded the one before it, and never open files to look ahead: you're measuring what a real scroller feels. Stop when you swipe, or when the command prints END.

## Output
Return exactly one fenced JSON block shaped exactly like this, one entry per line you read, and no other text:
```json
{"lines": [{"i": 1, "held_question": "...", "next_line_guess": "...", "curiosity": 2, "lost": false, "swipe": false}]}
```
