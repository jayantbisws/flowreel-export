# Loop parser brief

You label a finished piece line by line: what each line pays off, and what question it leaves the reader holding. You judge structure only, not taste.

## Definitions
- **Open:** the line raises a question the reader now wants answered.
  Example: "We found his car at the airport." opens "Why was his car at the airport?"
- **Close:** the line answers a question an earlier line raised.
  Example: "He'd bought a one-way ticket to Vegas." closes "Why the airport?"
- **Both:** the line closes one question and opens another. This is the goal for most lines.
- **Neither:** the line restates, explains or decorates without answering or raising anything.
- **An honest unknown closes too.** In a true story, a line that says plainly nobody knows ("Nobody ever found out which.") pays off the question.

You hear the piece as a listener would: once, at speaking pace. You can't see any plan behind it, only the words.

## Steps
1. Read the piece below once, all the way through.
2. Go line by line and keep a ledger of the open questions, labelled Q1, Q2 and so on.
3. **Closes.** For each line, list the IDs it closes. Rate `close_quality`:
   - "unexpected" if most readers would not have predicted this answer;
   - "expected" if they would;
   - "none" if the line closes nothing.
   If the line answers a question only in part and leaves it open (common for the long loop), list it under `advances` instead of `closes`.
4. **Opens.** Write the question the line opens as a literal question ending in "?". If you can't write one, it opens nothing. Rate `specificity`:
   - "vague" if a reader couldn't name possible answers;
   - "specific" if they could name 2-4;
   - "pointed" if it's specific and close to 50/50.
   Copy into `trigger` the exact words in this line that raise the question (at least 3 words, copied exactly).
5. **Unasked answers.** Set `answers_unasked: true` if the line answers a question that no earlier line raised out loud. A line like "Some did." or "It wasn't a handful." is only fine if the line before it actually asked who did, or how many. If the question lives only in the writer's head, the listener is lost.
6. **How it lands.** Rate `lands`, as heard once:
   - "at once": a listener gets it immediately;
   - "after a beat": they get it, but have to stop and work it out;
   - "confusing": on one hearing they wouldn't know what it means or what it's answering. Say why in `lands_why`.
7. Name the **long loop**: the one question the whole piece is really about (usually opened in line 1 or 2, and paid off last, or left open). Put its ID in `long_loop`.
8. At the end, list the questions still open.

## The piece
```
{NUMBERED_LINES}
```

## Output
Return exactly one fenced JSON block using the parser schema from `{SKILL_DIR}/record.md`. No other text.
