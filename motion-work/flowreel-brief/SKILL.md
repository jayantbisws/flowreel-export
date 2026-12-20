---
name: flowreel-brief
description: Turns raw input (loose notes, a website link, files, voice-note text, example films, "make me a video for X") into a complete, checked brief for the flowreel skill. Asks the user about every preference that makes a product film good, in short rounds of clickable questions, then writes brief.json and hands it to flowreel. Use it before flowreel whenever a new launch film, product reel, promo or motion video is wanted and no brief.json exists yet, when the user types /flowreel-brief, or says "brief", "intake", "ask me the questions" or "here are my notes for a video". Not for feedback on a film that already exists.
---

# Flowreel brief

A film fails early, in what nobody asked. This skill asks everything first, so flowreel can work without guessing, and records who decided each thing: what the user chose is binding, what they left open is flowreel's to design.

`questions.json` holds all the questions. `scripts/brief.mjs` picks the next round, keeps the answers and checks them. It needs only Node.

## 1. Take in the raw input
- Read all of it: the message, every file, the website, example links. Write nothing about the film yet.
- `node scripts/brief.mjs new <project folder> --name "Product" --url <site>`. The folder goes in the user's working folder. It prints standing rules from earlier films, if there are any.
- Save what you found with `put`: the user's own words, unshortened, in `raw`; the true facts in `facts` (`name`, `does` in one sentence, `url`, `colours`, `fonts`, `words` the product uses, `numbers`, `lines` the user wants word for word, `not_claimed`); files in `materials` as `{kind, path or url, rights}` with the kinds `logo`, `music`, `font`, `colours`, `screen`, `photo`, `footage`, `voice`; example films in `references` as `{url, take, avoid}`.
- If the input already answers a question, save that answer with the source `raw` or `site`. It still gets asked, with their own answer first, because people often mean something slightly different from what they wrote.

```bash
node scripts/brief.mjs put <brief.json> <<'JSON'
{"raw":["..."],"facts":{"does":"..."},"answers":{"pace":{"value":"calm","source":"raw","note":"wrote: not too hectic"}}}
JSON
```

## 2. Ask every round
Repeat until `next` prints an empty list:
1. `node scripts/brief.mjs next <brief.json>` gives up to four questions.
2. Ask them together with the question tool (AskUserQuestion). Without such a tool, write them as a short numbered list with lettered options.
   - Keep the question and the header. Use the user's language.
   - `write_options`: write two to four concrete options for this product. "A receipt that folds into your logo" can be chosen; "a dynamic element" cannot. Where "You decide" makes sense, offer it last and save it as the value `decide`.
   - `found`: put that option first and end its label with "(as you wrote)". If it matches none of the options, let it replace the closest one, so there are never more than four. Otherwise put the one you would choose first, with "(Recommended)". Let the standing rules guide you.
   - `why`: add it to the question in a few words when the reason is not obvious.
   - Do not add an "Other" option; the tool has one.
3. Save the round with `put`, using the option's `value`, not its label. Options you wrote yourself have no value: save the sentence the user chose. For "Other", save their words as the value, and translate free text for length, format, frame rate, pace and world into the allowed form (`"length":"20"`, `"frame":"1080x1350"`). A comment goes into `note`.

The first question is the house style. When the user picks one, `put` fills in that style's answers with the source `style`. `next` does not ask them again, the card shows each with "the style", and the user can change any of them on the card. What they wrote themselves is never overwritten. The footage essay also asks where the clips and the voice come from; both need a file or a plan, and the rights.

Ask all rounds: the user wants a say in every preference. Only they can shorten it. If they say "you decide the rest", run `rest` and go on: what they wrote themselves stays fixed, and only the open questions go to flowreel. Do not talk about the film between rounds; one short line is enough.

If an answer promises a file (music, logo, font, photos, screenshots, example links), ask for it right after that round, or at step 3 if the rounds were cut short, and for music, fonts and photos also who allows their use.

## 3. Check
`node scripts/brief.mjs check <brief.json>`
- `MISSING`: ask for it, or let them change the answer. Files are looked up on this computer, so a wrong path shows up here. A new logo, track or palette replaces the old one; take anything else off the list with `{"drop":["<path>"]}`.
- `CLASH`: tell them in one sentence what does not go together, and ask which side wins. Save the new answer, or, if they want both, `{"accepted":["<clash id>"]}`.

## 4. Confirm once
Show the output of `card`, then ask one question: is this right? Change what they name. On a yes, run `agree`. It refuses while something is missing.

## 5. Hand over
Start the `flowreel` skill with the path of the finished file: `brief: <full path>/brief.json`. Do not retell the brief; the file is the brief. If flowreel is not installed, give the user the file and say so.
