---
name: flowreel
description: Makes short vertical launch films and motion-graphics reels for a product, in code, as one unbroken shot where every scene turns into the next. Starts from the product's website, plans the story and beats, shows a moving storyboard with motion diagrams for feedback, builds the film with animated type, glass, light and grain, cuts it to music, and delivers one command that renders it on the user's Mac. Use when the user wants a launch video, product reel, promo, motion storyboard, animated typography or match cuts for a product or website, hands over a brief.json or feedback on such a film, or types /flowreel. Also sets moving type and graphics over a filmed clip, such as a podcast moment. Not for plain video editing without graphics.
---

# Flowreel

A film here is one idea told by one object that keeps changing. It is drawn by code, so every frame can be tuned, and it is never a slideshow of features.

Set up once in this folder: `npm install`. Needs Node 20+, and ffmpeg for reading videos and music.

## Rules that always hold

1. **Never render the film on this machine.** Not the whole film and not a low-size pass over every frame. Draw single stills and small contact sheets, and play it live in the browser. The user renders on their Mac with one command (`references/delivery.md`).
2. **Show before you build.** Concepts first, then a moving storyboard with diagrams, then the finish. Wait for the user's yes between them.
3. **Judge motion as motion.** A good still proves nothing. Read dense sheets of every transition, play the page in the visible browser, and run the pacing check on the finished video.
4. **Use the user's words.** Fonts, spacing, colours and references they name beat every default here.
5. **Real product, honest claims.** Facts come from the product's site. Say plainly which numbers are invented for the demo. No growth promises the product does not make.
6. **Report plainly.** Say what was checked and what was not. Never name a reference film in anything published.

## Workflow

### 0. Start from the brief
A new film starts from a `brief.json`. If there is none, run the `flowreel-brief` skill first: it asks the user about every preference and writes the file. Skip it only if the user wants to, or if that skill is not installed; then ask about goal, length, world, pace and music yourself.

`node engine/brief.mjs brief.json --beats beats.json` prints what is fixed, what is open, and the film settings.
- **Fixed:** the user chose it. It beats every default in this skill. If it cannot work, say so before building, not after.
- **Open:** yours to design. Choose well and say what you chose.
- Put the printed width, height, frame rate and length into `defineFilm`. Pass `--brief brief.json` to the beat check and the pacing check, so they measure against this film's own pace and length.

**House style.** If the brief names a style (`node engine/brief.mjs` prints it), read its guide before anything else: `references/style-footage-essay.md` for the footage essay. A style replaces the parts of this skill it names, for example the one unbroken shot and the main object that turns into the next scene. Its beat map template, beat checks and pace come with it. Rules 1 to 6 above, the user's fixed answers and the standing taste rules still come first.

Run `node engine/feedback.mjs taste` as well: the rules there come from the user's earlier films and hold for this one, unless the brief says otherwise.

### 1. Learn the product
Open the website in the visible browser. Write down: what it does in one sentence, who for, the words it uses, its colours, logo, fonts, and what it does not claim. Collect or draw the assets. Redraw a small logo as a clean path, never enlarge a tiny picture. Ask for real photos only when the film needs them; designed posts or screens are often better.

### 2. Find the idea
Read `references/story.md`. Offer three concepts as short key-frame sheets. Each is one sentence plus the object that carries it. Recommend one.

### 3. Map the beats
Copy `templates/beats.json`, fill it in, and run `node engine/beats-check.mjs beats.json`. Every scene names the object that becomes the next scene. Choose the music now and put the scene changes on its bars and its silences. For a big film, let two or three subagents each draw a different storyboard from the same beat map, then take the best of each.

### 4. Make the moving storyboard
Make `<project>/<film>/film.js` two folders below a link named `engine` that points at this skill's engine, so `../../engine/index.js` resolves. Study `examples/ledgerly/film.js` for the shape of a film file. Read `references/motion.md`, `references/type.md` and `references/engine.md` first.
- Contact sheet: `node engine/still.mjs film.js --sheet 0.4 --blur --scale 0.2 --cols 11 --out sheet.jpg`
- Dense sheet of every transition: `--sheet 0.0667 --from A --to B`
- Type: `node engine/type-check.mjs film.js`
- Playable page: `node engine/player.mjs film.js --out Storyboard.html --sheets diagrams.png`

The page plays the music and cues in time with the picture, so put them in the film file before sending it. Send it with diagrams of camera paths, what turns into what, and how the type moves. Ask one question: is this the direction? The page has a feedback panel; the notes come back as text to paste.

### 5. Finish
Take the feedback in with `node engine/feedback.mjs add`, work through it as described in `references/feedback.md`, and answer every note before showing the next version. Then refine the sound cues, and fix every weak half second. Read `references/lessons.md` and check the film against each line. For high ambition, run this step inside /cook with the moving storyboard as the target.

### 6. Deliver
Follow `references/delivery.md`: pack, serve, test the command on three small frames, hand over one line. When the video arrives, run `node engine/pacing-check.mjs video.mp4 --brief brief.json`, read the file's size, length and sound, look at a sheet of it, and report. Make a review page (`node engine/review.mjs`) so the user can put notes on the finished film, and ask which of their notes should hold for every film.

## Files

| File | Read when |
|---|---|
| `references/story.md` | Finding the idea, writing concepts and beats |
| `references/motion.md` | Camera, transitions, light, depth, pacing |
| `references/type.md` | Anything with words |
| `references/engine.md` | Writing or changing `film.js` |
| `references/feedback.md` | Taking in notes, answering them, keeping what holds for every film |
| `references/delivery.md` | Music, sound, packing, checking the finished video |
| `references/lessons.md` | Before showing anything: what was rejected before, and why |
| `references/style-footage-essay.md` | The brief names the footage essay style: a spoken essay over real footage, cut on every phrase |
