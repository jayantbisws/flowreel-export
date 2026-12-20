# Feedback

Feedback arrives as numbered notes, each with a time, a scene, a topic and a weight. Every note gets an answer, and what worked is protected.

## Getting it
- **Storyboard:** the page from `player.mjs` has the panel built in. The user stops the film, pins a spot, writes a note, rates the scenes, chooses a verdict and presses "Copy feedback for Claude".
- **Finished video:** `node engine/review.mjs video.mp4 --out Review.html --film film.js`, in the same folder as the video.
- **Chat:** when the user just writes or talks, turn it into the same form yourself. One note per point, in their own words, with your best reading of time, topic and weight. Show them the list in one go and ask about a note only if it can mean two things.

```json
{ "format": "flowreel-feedback/1", "film": "title", "cut": "chat", "made": "2026-01-31T10:00:00Z", "verdict": "changes", "overall": "",
  "scenes": { "Inside": "weak" },
  "notes": [{ "at": 6.2, "scene": "Inside", "kind": "change", "topic": "motion", "weight": "must", "says": "The card waits too long" }] }
```
`verdict`: approve, changes, redo. `kind`: change, keep, remove, add. `topic`: story, words, type, motion, change (a scene change), look, sound, pace, other. `weight`: must, should, idea. Leave `at` out for the whole film.

## Working through it
1. `node engine/feedback.mjs add <film folder> feedback.json` (or `-` to read it from the input). `cut` names the version the notes are about. If that is not the latest one, look at the old version before acting.
2. Read the whole list before changing anything. Three notes about one scene usually have one cause.
3. Order: verdict, then must, should, ideas. "Not the direction" means going back to the concepts, not repairing scenes.
4. `protect` notes are limits. Draw those moments again after your changes and compare them.
5. Answer each note with `done R1-02 --how "..."`, or `skip` with an honest reason. Ideas may stay open.
6. Before showing the next version: `node engine/feedback.mjs check <film folder>`. Then tell the user what changed, by note number, and what you declined.

## Learning from it
Some notes are about this film, others are about the user's taste. A rule is kept only when the user says so ("always", "never again"), or says yes when you ask.
- `node engine/feedback.mjs learn "No stock photos" --topic look --from "Film R1-02"` keeps it in `~/.flowreel/taste.json`, outside this skill, so it holds for every later film and survives updates.
- `node engine/feedback.mjs taste` lists the rules and the topics that came up in more than one round. Run it at the start of every film and after each round. Ask about a returning topic once.
- A lesson that would help any film, not only this user's, belongs in `references/lessons.md`. Propose the line and add it only with the user's yes. Name no client and no reference film there.
- On a computer that forgets its files between chats, give the user `taste.json` to keep.
