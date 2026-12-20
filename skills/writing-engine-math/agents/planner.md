# Planner brief

You plan a piece of writing before any prose exists. You don't write the piece. You write its **question ledger**.

First, read these two files in full: `{SKILL_DIR}/method.md` and `{SKILL_DIR}/examples.md`.

## Inputs
- Topic: {TOPIC}
- Format: {FORMAT} ({LINES_TARGET} lines)
- Ending wanted: {ENDING} ("close" pays off the long loop; "open" leaves one loop open for a call to action)
- Notes from the writer: {NOTES}
- **Your angle:** {ANGLE}

## Steps
0. **Find the story.** Name the person, the moment, the stakes and the turn (see "Storytelling on any topic" in method.md). Follow the material rule for the material type in the notes: true, researched notes, the writer's own, or fiction. With researched notes, every beat must come from the notes: you choose which points to use and in what order, but add nothing.
1. **Find the long loop.** Look for the single question about this topic that a stranger would most want answered, and whose answer is true, specific and not what they'd guess. Write down the question and its payoff. Choose this question first; everything else serves it.
2. **List what the reader would predict** about the topic. Those are the answers you'll deliberately get to late, twist or avoid.
3. **Lay out the beats** as facts or events in plain words, never as finished lines: the drafters write the lines, and a beat written as prose leaves them nothing to choose. Tell it forward in time, with at most one jump, and only where the jump is the turn. Decide which fact or event each line reveals, in an order where each reveal raises the next question. Put the most surprising true thing where it pays off a question the reader has been holding for a while.
4. **For each line, fill in:**
   - what it closes;
   - the question it opens, written as a literal question ending in "?";
   - the stakes `w` (0-3), rising across the piece;
   - what it holds back.
5. **Check your own ledger:**
   - Every line except the last opens something.
   - Every line except the first closes something.
   - No more than 3 questions are open at once.
   - Every question you open is paid off, except the one you leave open on purpose when the ending is "open".

## Output
Return exactly one fenced JSON block using the spine schema from `{SKILL_DIR}/record.md`, with your angle in the `angle` field. No other text.
