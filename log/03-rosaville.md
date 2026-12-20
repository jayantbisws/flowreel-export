# Chapter 03 · Rosaville: the Meet film, social media ideas, writer briefs, client documents, visual direction

This chapter covers two sessions, 14 to 15 December 2026. All times are IST (UTC + 5 h 30 min).

Read this first:

- **Only one code-drawn film was built in these two sessions: "Rosaville Meet" (16:9, 17 s).** The rest of the work is ideas, documents, still storyboards and a visual direction document.
- **The other Rosaville films (Reel, Launch v1, Launch v2, Launch Light, Launch Real v1 to v3, Launch Waitlist) were NOT built in these two sessions.** A file-name search shows they were made in an earlier session, `3639fea8` (13 Dec). Only the finished Waitlist film and the finished Meet film are looked at here (they were analysed as inputs). See the roll-up table at the end.
- **A privacy rule was set in these sessions.** The 30 past posts used as "what worked" data belong to another account (Metro Media House, the user's former studio), not to Rosaville. In anything for the client or the public it must never be named, and its covers, raw view counts and exact opening lines must never be shown. Internally it is called "the analysed studio style" or "one comparable account".

---

## 14 Dec 2026 · Rosaville "Meet" film: a Pinterest reference rebuilt in Rosaville colours (session c82070dc)

**Time:** 14:46–14:57 IST, 14 Dec   **Worked in:** `/home/jb/motion-work/projects/rosaville/reel3/meet/`, `/home/jb/motion-work/analysis/pin-lovable/` (session started from `/mnt/utm`, the folder shared with the user's Mac)

**What the user asked for:** Download a Pinterest video, then use `/flowreel` to "recreate the first 17 seconds as it is", with colours taken from the Rosaville project, and build it.

**What happened, in order:**

- 14:46. The flowreel skill was loaded. Claude read the memory notes, found the Rosaville project under `/home/jb/motion-work/projects/rosaville/`, and read its files, its colour values and the standard video analysis method.
- 14:46. The Pinterest video was downloaded into its own reference folder. Claude checked its size, length and format, listed the quality options and read the pin's title.
- 14:46. The first 17 seconds were cut out and run through the standard video analysis tool. It made an overview sheet (`first17/overview.jpg`). Claude then made four dense frame sheets covering the 17 seconds (`dense-0.jpg`, `dense-4.25.jpg`, `dense-8.5.jpg`, `dense-12.75.jpg`) and read them all.
- 14:47. Finding: the pin is **Lovable's promo film**, 16:9, 30 fps. Claude first said the 17 s is "cut into 8 beats"; the final report says "eleven beats" were kept with their measured timings. (The two numbers do not match; unclear from the log which count is right.) The reference music runs at about 110 bpm.
- 14:47–14:49. Claude read Rosaville's storyboard notes, asset list and latest film file for the palette; the flowreel engine reference; the 16:9 HeyClicky film files (to see how a 16:9 film declares size, fonts and music); the delivery, lessons and type references; and the standing taste rules.
- 14:49–14:53. A new film folder was made and Rosaville's bundled fonts copied in. Claude wrote `film.js`: **1920×1080, 17 s, same beats and timings as the reference.**
- 14:53. First contact sheet (40 tiles, at the same times as the reference overview) failed with an error in the sphere colour arguments. Fixed, redrawn, then about 10 edits to match the reference more closely.
- 14:54. Dense sheets of each transition with motion blur (`dA.jpg`, `dB.jpg`) and two full-size stills were drawn and read frame by frame.
- 14:54. A playable storyboard page with sound cues was built. Claude found the existing local file server on port 8801, packed the film with its fonts into the served folder and wrote the Mac render script.
- **14:55. The user set a type rule mid-build:** "use helvetical @-60 kerning for typography, no italics ever".
- 14:55–14:57. Claude swapped the bundled fonts for **Nimbus Sans Regular and Bold** (a free font with Helvetica's widths, because Helvetica is not on the VM), set tracking to −60 everywhere, and made the leaning (italic) counter upright. About 15 edits. Overview sheet and four half-size stills were redrawn and checked.
- 14:55–14:57. The rule was saved in three places: a memory file, the memory index, and the flowreel feedback tool as a standing taste rule for all later films.
- 14:57. The film was repacked. The exact download-and-render command was tested on three frames with a stand-in encoder (the real renderer, raea, cannot run on the VM). Nothing was rendered in full on the VM.
- 14:57. The playable page was rebuilt, copied to where the local server can show it, and opened in the browser pane. It loaded and played with no errors. Claude said plainly that motion was judged from frame sheets against the reference, not by watching it at speed.

**What was changed from the reference (it is not a literal copy, because Lovable's name, logo and claims cannot go in a Rosaville film):**

| Reference (Lovable) | Rosaville version |
|---|---|
| "Less than 1% of the world" with a countdown from 8% | "Most creators ✣ on social media", no countdown (a percentage would be invented) |
| "knows how to code" in curly braces | "guess what to post" in round brackets |
| "Meet Lovable", a heart turns into their logo | "Meet Rosaville", a white dot opens into the Rosaville mark |
| "Start building: apps, websites, tools, ideas" | "Know your: hook, format, topic, style" |
| "Faster than ever before" | "Clearer than ever before" |
| "Join other builders creating 53,980 new apps" | "Join other creators tracking 18,900 median views", labelled as the site's example cohort |

- **Colours used, all from the Rosaville project:** paper `#fffafb`, plum `#961e68`, pink `#ff4fa8`, coral `#ff9672`, violet `#a08bff` / `#7a5cff`, blush `#ffc4e0`, night `#14081e`.
- **Music:** none. The reference track is not ours to use, so the film has only sound cues.
- All the words sit in one `COPY` block at the top of `film.js`, so they are quick to change.

**Reference videos / links the user gave:**

- `https://in.pinterest.com/pin/848647123571319962/feedback/` (the pin itself is `https://in.pinterest.com/pin/848647123571319962/`). It is Lovable's promo film, 16:9, 30 fps. Downloaded; first 17 s cut out and analysed with the standard tool (overview sheet plus four dense sheets). Learned: beat timings, word-swap type moves, the "Meet + logo" reveal, the counter over a rising chart, about 110 bpm cut rhythm.

**Files and folders made:**

- `/home/jb/motion-work/analysis/pin-lovable/` (downloaded video, `a/first17/overview.jpg`, `dense-0.jpg`, `dense-4.25.jpg`, `dense-8.5.jpg`, `dense-12.75.jpg`)
- `/home/jb/motion-work/projects/rosaville/reel3/meet/film.js`
- `/home/jb/motion-work/projects/rosaville/reel3/meet/sheets/` (`overview.jpg`, `dA.jpg`, `dB.jpg`, `four.jpg`, `t0008.50.png`)
- Playable page, served at `http://<VM address>:8801/view/rosaville-meet.html`
- Pack plus render script `render-rosaville-meet.sh` in the folder served on port 8801
- `/home/jb/.claude/projects/-mnt-utm/memory/type-helvetica-minus-60-no-italics.md` (and a line in `MEMORY.md`)

**Versions delivered:**

- 14:57 IST. **Rosaville Meet, 16:9, 17 s.** One render command for the Mac: `curl -fsSL http://<VM address>:8801/render-rosaville-meet.sh | bash`. It downloads the pack, renders with raea and writes `Rosaville_Meet_16x9.mp4` into the shared folder.

**The user's feedback, in their words:**

- "Download this video, then use /flowreel and recreate the first 17 seconds as it is, pick colors from rosaville's project and build"
- "use helvetical @-60 kerning for typography, no italics ever"

**Decisions, rules and lessons:**

- **Standing rule from now on, for every film: Helvetica at −60 tracking, never italic.** On the VM the stand-in is Nimbus Sans; real renders on the Mac use Helvetica.
- A "recreate as it is" request still gets its own words and logo. Brand names, logos and claims of the reference are replaced, and invented numbers are avoided or labelled as examples.
- A reference's music is not reused. Sound cues only until a track is chosen.
- The render command is always tested on three frames before hand-over. Full renders never run on the VM.

**Where it stood at the end:** The film was packed and the render line handed over. Claude asked which music should go under it: Rosaville's licensed Vivaldi track (138 bpm, which will not sit on cuts made for 110 bpm) or a track the user picks. No answer in this session. The next session shows that `/mnt/utm/Rosaville_Meet_16x9.mp4` existed by 16:03 IST the same day (1920×1080, 17.0 s, 3 hard cuts, with a sound track), so the user had rendered it. No approval or rejection of the film is in the log.

---

## 14–15 Dec 2026 · Rosaville social media ideas, writer briefs, client documents and visual direction (session c56a6cf5)

**Time:** 16:03 IST 14 Dec – 17:13 IST 15 Dec (active 16:03–16:57 on 14 Dec; then 08:29–09:12 and 15:18–17:13 on 15 Dec)
**Worked in:** `/mnt/utm` (shared folder, read-only for the VM user), the session scratchpad `/tmp/claude-1000/s/241872891474/scratchpad/` (wiped twice, see below), `/home/jb/motion-work/brand/rosaville/`, `/home/jb/motion-work/analysis/metromedia/` (read only)

**What the user asked for:** Social media ideas for Rosaville, based on the content direction PDF in the shared folder. Research by several subagents, with the cook loop used to judge. Then: an explained artifact; five fresh ideas (1 carousel, 4 reels) from recent viral stories; writer briefs made with the "loop engine" skill, for human writers; still storyboards; Word documents (internal briefs, a client-facing ideas document); a sixth bottom-of-funnel idea opening on a podcast clip; and a visual direction document.

The session ran out of context three times and carried on from "session continued" summaries. Those summaries are folded into the account below.

### What happened, in order

**Part 1 · First ideation with the cook loop (14 Dec, 16:03–16:57 IST)**

- 16:03. User: "social media ideation for rosaville. brand strat pdf is in utm". Claude found `/mnt/utm/2026-12-11_Initial content direction_v4.pdf` and the folder `/mnt/utm/Rosaville_Posts/` (a `posts.csv`, a `covers/` folder, `overview.jpg`).
- 16:04. User: "run multiple sub ajents for research, and use cook loop for judgement calls". The cook skill was loaded, adapted for ideas instead of pictures: idea cards stand in for stills, and fresh critics score each card.
- 16:04. Four research subagents were started: (1) origin stories, (2) speeches and talk clips, (3) creator debates and platform changes, (4) a local read of the two Rosaville films and the 30 past posts.
- 16:05. Making a `cook/` folder in the shared folder was refused: `/mnt/utm` belongs to the Mac user (uid 501) and is read-only for the VM user. The cook brief and ledger went to the scratchpad instead.
- 16:05. Claude told the user the PDF is **a content direction, not a brand strategy**. It is "Initial content direction for Rosaville" by Fourth Wall Labs, dated 10 Dec 2026. Goal: reach (followers, views, likes). Audience: entrepreneurs who are also creators, and businesses that make content. It sets eight formats, each with one example idea:

| # | Format | Shape | Funnel | The PDF's own example |
|---|---|---|---|---|
| 1 | Essay carousel | 10 slides, ends on "comment a word" | Top | "Why we love the creators we love" |
| 2 | Origin story | Reel, about 55 s | Top | The origin of the hashtag |
| 3 | Relatable punchline carousel | 5 slides; can also run as a compilation reel | Top | "Still posting like we mean it" |
| 4 | Famous speech, then the real story | Reel, about 50 s | Top | A graduation speech line, then a founder who built an audience |
| 5 | Scripted explainer | Reel, about 60 s, AI voiceover, no face, product named late | Middle | "One founder against five accounts they pick" |
| 6 | Clipped talk | Reel, about 40 s | Top | A founder podcast moment |
| 7 | Product demo | Reel, about 10 s, no speech | Bottom | "Everything you need to decide what to film next" |
| 8 | Deep essay | Reel, about 110 s, ends on an honest "I don't know" | Top | "Everyone can make a video now, what's left only you can make?" |

  The PDF's rule: story pieces (1–4, 6, 8) are told as conversations with real media on screen as evidence. Only formats 5 and 7 show the product.

- 16:08. **Local analysis report (films and past posts).** It used `/home/jb/motion-work/video-analysis/analyze.mjs` and viewed frames at 2 fps, and 6–14 fps around cuts.
  - **Product, as the films state it:** Rosaville looks at a creator's past posts, finds the one that beat their norm, and says why along four lines: Hook, Topic, Format (a length bucket) and Style, each as a multiplier against "your typical post". Tagline "Know what to post next." Call to action "Join the waitlist". Only URL: rosaville.ai. Never claim: pricing, platforms, how data gets in, AI features, launch date.
  - **Film A, `/mnt/utm/Rosaville_Meet_16x9.mp4`:** 1920×1080, 17.0 s, 3 hard cuts, text only. Words in order: "Today" (0.0–1.0 s, in a pink sphere) / "Most creators [mark] on social media" / "guess what to post" (typed, held in gradient brackets) / "but that's about to change" / "Meet" / "[mark] Rosaville" (7.0–8.7 s) / "Know your" hook, format, topic, style / "Clearer than ever before" / "Join other creators tracking" / a counter running up to 18,900 over a rising chart (14.5–16.3 s) / "median views, example cohort from rosaville.ai". Look: near-white ground `#fdf5f8`, hot pink `#f758a7`, violet `#a98cf8`, coral, one dark aubergine scene, bold sans wordmark. Sound follows the picture (61% of fast moves have a sharp sound, against 23% by chance).
  - **Film B, `/mnt/utm/Rosaville_Launch_9x16_Waitlist.mp4`:** 1080×1920, 21.6 s, one unbroken shot. Words in order: "You post / and post / and post." (0–3.2 s, tiny post thumbnails rain into a grid) / "One worked." (3.3–4.9 s, with stats cards) / "WHY?" (5.3–6.5 s) / Format, Topic, Hook, Style along a line (6.9–8.4 s) / a "Why it worked" panel with a pointer moving down the rows (9.9–12.7 s) / "Know what to film. Know what to say. Know what to post." (13.0–16.2 s) / the four labels on a ring that folds into the four-petal Rosaville mark (16.4–19.2 s) / end card "Rosaville, Know what to post next., Join the waitlist" (19.5–21.6 s). Look: pale pink-mauve ground (`#f6ebf0`, `#e6ccdb`), deep plum (about `#8e0f66`), white rounded cards, **serif wordmark on the end card**. Fast blurred whips between scenes, count-up numbers, objects that turn into the next scene.
  - **Problem found:** the two films disagree on palette and wordmark (bold sans in Meet, serif in Launch).
  - **Bigger problem found:** the Launch film's demo data is real data from the 30-post account: the featured post (1,392 views, 23 likes, 35 s, 3.0×), "Typical post 466", an exact first line, and real post covers.
  - **The 30 past posts (Shorts), account median 465.5 views.** Posts about the viewer's own content, reach or attention: median 2.8× (11 posts). Brand stories: 0.8× (14 posts), p about 0.03. How-to and "hack" openers: 5 of 5 at 0.9× or lower. Naming a brand or person in line one: 6 of 8 at 1.0× or lower. Length (33–78 s) made no difference. All five December posts scored 2.7× or more, so recent scores are inflated. Labels were assigned after seeing the scores, so these are leads, not proof.
- 16:11. **Origin stories report:** 12 candidates with sources: the word "selfie", "link in bio" (Linktree), the verified badge, the @reply, the like button, the retweet, the word "podcast", the word "creator", watch time (YouTube 2012), YouTube as a dating site, infinite scroll, TikTok's ancestor Musical.ly. Each came with a hook, dated beats, opened sources and what is disputed.
- 16:12. **Creator debates report:** 15 live debates (AI labels on Instagram from 2 Dec 2026, AI slop share of feeds, carousels against Reels, "sends per reach", monetisation squeeze, and more), platform changes of the last six months, a table of numbers safe to cite and a list of vendor numbers not to cite, 25 relatable creator moments, and 6 open tensions. Reddit, X, Threads and LinkedIn could not be read, so that part rests on articles.
- (The speeches and talk clips report is not shown in the log; Claude said at 16:14 that all four were in.)
- 16:14–16:15. **Cook round 1.** 36 idea cards across the eight formats (four to six per format, with the PDF's own example ideas kept as baselines) were scored blind by three fresh critics: one on a different model, one playing an impatient founder-creator with about 8,000 followers. Six scores per card, 1 to 10: hook, fit, pull, audience, safety, fresh. Bar 8.5; an average idea is 5.
- 16:15–16:16. Round 1 results: nothing reached the bar. All three ranked **format 4 (speech then story) weakest**: the famous line never connects to the story, and the stories are the brand-story type that scored 0.8×. The PDF's own example ideas scored lowest because they name no person, clip or claim. Product explainers built on the account's own numbers and the viewer-facing carousels led.
- 16:18. **Cook round 2.** Cut to 22 cards, hooks rewritten to be about the viewer, speech format rebuilt. Two fresh critics.
- 16:40–16:56. Round 2 results (one critic took about 22 minutes). Still nothing at 8.5; the best sat around 7.3–7.5.
- 16:57. **Delivered in chat: 14 ideas kept from 36.** Best score 7.4.

  | # | Format | Hook | Score |
  |---|---|---|---|
  | 1 | Origin story | "Before 2011 you were not a creator. YouTube called you a partner, an uploader, or a YouTube star." | 7.4 |
  | 2 | Punchline carousel | "The algorithm doesn't own me," I declare, deleting every em dash. | 7.2 |
  | 3 | Punchline carousel | "You just post stuff, right?" I say, to the only person who knows why the last one worked. | 7.1 |
  | 4 | Speech then story | "The site you upload to was built for dating videos. Nobody uploaded one." | 7.1 |
  | 5 | Deep essay | "What did you spend five years building?" | 7.1 |
  | 6 | Essay carousel | "Your best post did 3x. You never checked why." | 7.0 |
  | 7 | Product demo | "You post and post and post. One worked." | 7.0 |
  | 8 | Scripted explainer | "Every 'how to' opener on this account lost. Five out of five." | 6.9 |
  | 9 | Essay carousel | "Posts with hashtags got 31.7% fewer views." | 6.8 |
  | 10 | Essay carousel | "Nobody sends your posts." | 6.8 |
  | 11 | Punchline carousel | "Distribution is the moat," I say, with forty finished videos in drafts. | 6.8 |
  | 12 | Scripted explainer | "Same sentence. One month apart. 3.3x and 1.1x." | 6.75 |
  | 13 | Deep essay | "Soon you may have to prove you filmed it." | 6.75 (later corrected to 6.6) |
  | 14 | Origin story | "The first person to type the word selfie was drunk, bleeding, and apologising for a blurry photo." | 6.7 |

  No clipped talk scored above 5.75. Ideas about the viewer's own posts held up best. The session then sat idle overnight.

**Part 2 · The explained artifact, and the anonymise rule (15 Dec, 08:29–08:35 IST)**

- 08:29. The user switched the model to `claude-opus-5-5` and wrote: "make an artifact and explain properly".
- 08:29–08:34. The scratchpad had been **cleared overnight**, so the earlier notes file was gone. Claude built a page from what was in the conversation and published it as a private artifact: **"Rosaville social ideas"**, `https://claude.ai/artifact/KEoeQYmrXaM8Qs3hjrJ1f5`. It opens on a leaderboard of the 14 ideas against the 8.5 bar. Each idea has its hook, a rough mock (the joke carousels can be swiped), the outline, why it should work, its weak point and its six scores. Then: how they were judged, what the 30 posts say, format coverage, what was cut, what to check before scripting. Colours: the Launch film's plum and pink; Geist font.
- The browser pane could not open the artifact (not signed in to claude.ai), so the layout was checked from a local copy on port 8765. Fixed before the final publish: nav links squeezing together, slide text side by side, score labels wrapping, dark mocks invisible on the dark theme. Four wording and number errors were also fixed.
- 08:34. Correction told to the user: idea 13 scores 6.6, not 6.75, so it drops to last and "selfie" becomes 13th. Claude asked two things: is the comparison account Rosaville's own, and which brand look (Meet's hot pink with sans wordmark, or Launch's plum with serif).
- **08:35. User: "No, anonymise".** The account is not Rosaville's. Claude edited the live artifact (same link): the account name and its raw view counts (466, 1,392) are gone, it is now "one comparable account, not Rosaville's own", scores stay as multiples. Ideas 6, 8 and 12 now say to rebuild as plain mocks with paraphrased lines; idea 7 uses made-up blank covers. Claude re-read the live page to confirm the name is gone, and saved the rule to memory.
- Claude also warned that the **Launch Waitlist film has the same problem**: it shows that account's real covers, its 466 and 1,392 numbers and one exact opening line. If the film goes out publicly it needs the same treatment. (The user did not reply to this in the log.)

**Part 3 · Starting fresh: five ideas from the last 20 days (15 Dec, 08:36–09:01 IST)**

- 08:36. User: "Okay we're starting fresh: We need 5 ideas, 1 carousel 4 reels. Can you show me the categories there were in brand plan doc?" Claude showed the eight formats and recommended formats 3, 2, 5, 7, 8.
- 08:38. User chose: "2, 3, 4, 5, 1". Claude read this as: format 1 (essay carousel) is the one carousel; format 3 (punchline) runs as a compilation reel, which the PDF allows; formats 2, 4 and 5 are the other reels.
- 08:40. Claude wrote 15 candidate cards itself and sent them to two critics.
- 08:41. User changed the method: "Run one subajent per category, They will bring multiple ideas, then use the fundamentals of /cook loop for one round." Then: "The subagents will aim to bring real, current, viral stories of this past 20 days and no more." Claude stopped its own critics, wrote a shared `BRIEF.md` and started five researchers, one per format. Rule: every idea must rest on a real story that happened or went viral between **25 Nov and 15 Dec 2026**, with its date and proof it spread.
- 08:47–08:53. The five came back with 25 ideas (five each). Recurring news pegs: Spotify Wrapped (2 Dec), YouTube's 2026 US Top Creators list (1 Dec, a British reaction creator ahead of MrBeast), TikTok's "2026 is the New 2016" top trend (4 Dec), words of the year (Oxford "slopaganda" 1 Dec; Merriam-Webster reported as "doomscrolling" 8 Dec), Black Friday and Cyber Monday (27 and 30 Nov), Instagram's AI-label rule (2 Dec), Google Year in Search (9 Dec), Kai Cenat's Amazon deal (8 Dec), IShowSpeed's shoe launch (7 Dec). The explainer researcher read real view counts from public YouTube pages in Chrome and showed its arithmetic.
- 08:50. **User, while research ran:** "Once the ideas are done, https://github.com/thestorytimekid/loop-engine install this, and present ideas to me, if i approve all of them, start making briefs for them, using the loop engine skill, but instead of writing scripts, It will be instructing human writers to write using the brief it produces".
- 08:50. Claude downloaded the repository into its own folder, read the README and skill files, scanned the helper scripts (they only read and write local JSON; no network calls, shell commands or deletions) and installed two skills: **`writing-engine`** and **`writing-engine-math`** (in `~/.claude/skills/`). Plan: run only its planning and judging steps, so the output is a brief for a human writer, not a script.
- 08:54–08:57. **One cook round.** Each researcher's own pick was stripped out of a blind copy, then three fresh critics scored all 25: one on a different model, one as the founder-creator, one as a cautious editor checking facts and brand risk. Each had to pick a set of five on five different news stories. The critics disagreed in four of five formats, agreed on doomscrolling for the origin story, flagged the Spotify 260× figure as probably paid reach, and caught that one explainer's main claim was contradicted by its own table.
- 08:58–09:01. Claude took the median per idea, picked one per format, applied the fixes, and sent one more agent to check eight key facts against primary sources. All eight held with caveats (Merriam-Webster's and TikTok's own pages blocked automated reads, so those two rested on press reports).
- 09:01. **The five presented (round 1 set). None reached 8.5; the top median was 7.2.**
  1. **Essay carousel, "Your next best post is one you already made"** (6.8). Peg: TikTok's "2026 is the New 2016". Find your typical post (middle view count of your last 20), bring back anything at 2× or more. Comment word ARCHIVE.
  2. **Origin story reel, "Doomscrolling"** (6.7). Peg: Merriam-Webster Word of the Year (as then reported). Ends on: the earliest known use came from someone trying to stop.
  3. **Punchline compilation reel, "Not a sale"** (7.2, top of all 25). Peg: Black Friday week, a one-person shop. "Our customers aren't on Instagram," I say, packing an order with "saw you on insta!!" in the notes.
  4. **Speech then story, "Of the people, by the people"** (6.5). Lincoln at Gettysburg, then a small bakery's "dot cake" that topped Google's trending foods list after a customer's video.
  5. **Scripted explainer, Spotify's Wrapped Shorts divided by the median** (7.0). The 260× Short is set aside as a warning; the lesson is the 4.4× Short that asked viewers about their own top song. Rosaville named only after the payoff.

**Part 4 · Writer briefs with the loop engine (15 Dec, 09:02–09:12 IST)**

- 09:02. User: "Approve all five, and while preparing the brief also add visual references into the briefs".
- 09:04. **21 agents at once:** 15 planners (three per idea, each from a different angle: through one person, through one object or number, or opening on an outcome nobody would guess; they write beats, not lines), 5 visual researchers (real material to show with a rights note, existing posts whose look is worth borrowing, a shot or slide list), and 1 brand agent to measure a style sheet from the two Rosaville films.
- 09:06. The loop engine's duplicate check dropped near-copies: all three carousel plans were nearly the same (one kept), and the dot cake reel kept two of three. Instagram and TikTok blocked the visual researchers, so their example posts come from articles, not from watching the posts.
- 09:07–09:08. Two judges on different models compared the remaining plans blind, every pair in both orders. No order bias showed. The judges disagreed with each other on three ideas (exact opposite rankings); in those cases Claude used the plan both had ranked second.
- 09:09. **Brand style sheet finished** (`/home/jb/motion-work/brand/rosaville/STYLE.md`), with 8 clean reference frames. Main points:
  - "Plum is the brand, pink is the party." Plum is the default because it comes from rosaville.ai. Logo plum `#8e0f66`, site and UI plum `#961e68`, paper `#fffafb`, ink `#14081e`. Pink is for hype moments only: one pink field per post, never mixed with plum in the same post.
  - Official wordmark: the serif "Rosaville" in ink next to the plum mark. Meet's white Helvetica Bold wordmark only on pink fields.
  - All film type Helvetica at −60 tracking, never italic. Bold for headlines, Regular for small linking lines.
  - 9:16 grid from the Launch source: 90 px margins, four 210 px columns, 20 px gutters, type flush left.
  - Multipliers written like `3.0×`, always labelled, Rosaville's own example figures only.
  - House move: letters rise one by one, each 0.42 s, starting 0.024 s apart. Launch has no hard cuts and is cut to 138 bpm; Meet has 3 hard cuts, each a change of colour world.
  - Fine dither only, no visible grain.
  - Do-not list includes: never show another account's covers, names, view counts or lines.
  - **Finding:** the Meet film's own source says it is a beat-for-beat motion study of another company's promo, redrawn in Rosaville colours. Worth knowing before it runs anywhere public.
- 09:12. **Published: "Rosaville: five writer briefs"**, private artifact, `https://claude.ai/artifact/Emj5q8q4qjHVCSFT7usJbp`. Each brief has: the question that holds the piece and its payoff; a line-by-line plan (the facts each line reveals, the question it answers, the sharper question it must raise, how much rides on it, what stays hidden); notes for the writer (for example "earliest known use", never "most searched", no founding year); visual references; and the brand sheet with the 8 frames.
- Claude flagged: the example posts are unwatched; three facts rest on press reports; the visual researchers' shot lists (near-black with pink and plum together) clash with the brand sheet, and the brand sheet wins. It also offered to check the writers' drafts later with the loop engine (blind readers line by line, a structure check, a fact check) without rewriting them.

**Part 5 · Plain internal brief with still storyboards (15 Dec, 15:18–15:25 IST)**

- 15:18. User: "prepare brief in simple format, no colors or design, it's an internal document, but draw still storyboard for every reel using the metromedia style we recently analyzed using /flowreel".
- The flowreel skill was loaded for **still storyboards only, no film build**. Claude read the existing studio style analysis (`/home/jb/motion-work/analysis/metromedia/STYLE.md`, made in another session) and wrote a drawing script.
- 15:23–15:25. **40 frames drawn, one per line:** Doomscrolling 11, Not a sale 5, Lincoln and dot cake 11, Spotify Wrapped Shorts 13. The carousel has no storyboard. Each frame carries three notes: the shots it covers, where the footage comes from (real or stand-in), and how it is cut. Captions over light cards and one overlap (frame A3) were fixed.
- **How the analysed studio style was applied:** 16:9 dark frame with crushed blacks and a heavy vignette; small white captions dead centre in Helvetica at −60, never italic; big type only about six times a reel (the claim, the turn, the key number, the payoff); one white flash plus one inverted frame at the turn, once per reel; real footage for named people and companies, dark stock for ideas; no charts, numbers shown as type; one accent, Rosaville's plum tint. Two habits of that studio, listed as flaws in the analysis, were left out: white captions on a light frame, and holding on a dead frame at the end.
- 15:25. The plain document replaced the styled page at the same artifact link. Notes to the user: the studio is not named in the document ("the style analysed on 15 December"); boards are 16:9 because that studio posts 16:9 even on Instagram (a 9:16 version would be a centre crop); the dark look replaces the blush brand paper in the reels, except the Rosaville mock screen near the end of the Spotify reel. The frames are sketches with placeholder words.

**Part 6 · Writer briefs as a Word file (15 Dec, 15:28–15:52 IST)**

- 15:28. User: "Gimme a docx in the utm folder, formatted well for google docs".
- The docx skill was loaded. Writing to `/mnt/utm` was refused, so the file was built in `/home/jb/motion-work/brand/rosaville/`. Built with the `docx` npm package, checked by converting to PDF with LibreOffice and reading page images.
- 15:30. **`Rosaville_writer_briefs.docx`: 57 A4 pages**, plain black on white, Arial 11 pt. Each idea starts a new page: summary, line-plan table, writer notes, storyboard (two frames per page, each kept with its notes), visual references. Brand sheet and "after drafting" at the end. Made for Google Docs: real heading levels, real bullet lists, fixed table widths, repeating header rows, inline images with alt text, working links. Not tested by uploading to Google Docs.
- 15:52. The user ran `sudo cp` themselves; the file landed in `/mnt/utm/` (1.1 MB).

**Part 7 · Client-facing ideas document, version 1 (15 Dec, 15:58–16:02 IST)**

- 15:58. User: "Oi, make a client facing doc, explaining ideas, and all talking points covered".
- The scratchpad had been **wiped again** (likely a restart). Claude recovered the brief text and the 40 frames out of the writer-briefs docx into `/home/jb/motion-work/brand/rosaville/work/` and worked from there from now on.
- 16:01. **`Rosaville_December_ideas.docx`: 17 A4 pages.** Opening: one-page summary table, how the ideas were chosen, the thread tying them together ("learn from the posts that beat your own norm"), a talking-points box. One section per idea: the idea in one line, a strip (format, length, news hook, ending), why now, how it plays, why it works, how it connects to Rosaville, two or three storyboard frames (or a slide table for the carousel), talking points, what is checked and what still needs confirming. Closing: the look, five decisions for the client (16:9 or 9:16, posting order, approval of the product sentence, who answers the comment words, AI or human voice), what we won't do, next steps. Section headings and talking-point boxes in Rosaville plum. Nothing internal in it (no comparison account, no studio name, no scores, no tools).
- 16:02. Claude's own `sudo -n cp` failed (needs a password). The user ran `sudo cp`; the file landed in `/mnt/utm/` (270 KB).

**Part 8 · Walkthrough, then the user rejects most of the set (15 Dec, 16:07–16:23 IST)**

- 16:07. User asked for a quick walkthrough and a simple explanation of all five. Claude gave both in chat.
- **16:13. The user's feedback on the five (see quotes below).** In short: idea 1 should become "the best piece of content you can make right now is one that somebody else had made 10 years ago"; idea 2 was a "terrible approach", the word of the year can only be the hook for a cultural deep dive; idea 3 "does not work", needs a cultural story like The Numbers Game account; idea 4 "not qualified. Nobody cares", wrong audience; idea 5 "bad idea", look at how Metro Media House picks topics.
- 16:13–16:14. Claude saved the feedback to memory (`rosaville-ideas-cultural-insight.md`), re-read the content direction, read the studio reels' captions and stats to learn its topic rules, and started four researchers: (1) the 2016 creator era, (2) the doomscrolling deep dive, (3) a study of The Numbers Game plus pitches, (4) studio-style topics for slots 4 and 5.
  - The studio's topic rules, as written down: a famous face and a counter-intuitive claim; a borrowed famous story as the frame; a turn; evidence from real footage; a thesis about story or distribution; the sell is the lesson.
- **16:18–16:19. A fact error was caught.** The idea 2 researcher reported that Merriam-Webster's 2026 Word of the Year is **"agency"** (announced 14 Dec), not "doomscrolling". Claude checked it with its own web search and confirmed it (Washington Post, NBC News, UPI). Euronews had reported "doomscrolling" on 8 Dec before any announcement; Smithsonian repeated it and later corrected. The earlier fact check relied on Euronews one day before the real announcement. **So the writer briefs and the client document already in `/mnt/utm` state a wrong fact and should not be sent.**
- 16:19–16:20. Other reports: The Numbers Game study (about 532k Instagram followers, "Business stories in numbers"; each post puts an age next to a big number; humble start, proof number, an "Interestingly" twist; UK-based; no call to action); seven 2016 case studies with Casey Neistat confirmed (daily vlog March 2015 to November 2016, 604 days); three candidates each for slots 4 and 5.
- 16:20–16:22. One blind round with three critics (X, Y, Z) on the candidates (the summary lists 14 scored; the chat says 16). Top medians 7.2–7.7, still under 8.5. Highest: the Bath & Body Works story 7.67, MrBeast list 7.58, Kai Cenat 7.5.
- 16:23. **The reworked five presented (round 2 set):**
  1. **Carousel: "The best post you can make right now is one somebody made 10 years ago".** Peg: TikTok's "2026 is the New 2016" (4 Dec). Insight: nobody is nostalgic for 2016, they are nostalgic for people. Built around Casey Neistat's 604-day daily vlog, with Humans of New York and Nas Daily as support. Ends on a rebuild exercise. Comment HUMAN.
  2. **Deep-dive reel: "You're not doomscrolling news anymore. You're doomscrolling nobody."** Hook: the dictionaries' words of the year (Oxford "slopaganda", Merriam-Webster "agency"). Body: Instagram's 2 Dec AI-label rule, a detector study flagging about 42% of LinkedIn posts as AI-written (vendor's own study, careful wording), time on social peaking in 2022, attention moving to group chats and video podcasts. Who still stands out: Hot Ones, Duolingo's owl, Johnny Harris. What to do: make your best format a series, keep one visual element constant, put a person in it, say something a model wouldn't.
  3. **Cultural story in the vein of The Numbers Game: "Amazon didn't buy Kai Cenat. It rented a week."** Peg: the 8 Dec deal. The reported $125M is disputed by Amazon and shown as disputed. Big streams are exclusive for seven days, then go to YouTube. Insight: platforms can rent your audience; only you own the habit of people turning up.
  4. **Famous speech, then the real story: "Bath & Body Works just had its fastest video ever. The star once filmed herself threatening to boycott them."** Opens on the 2012 rant itself (its rights and language must be cleared). Fastest ever to 1M views (about three hours), nearly 50,000 shares in four hours. What to do: build one post around the loudest thing ever said against you.
  5. **Scripted explainer: "MrBeast came third. The scoreboard that beat him is the one you should use."** Peg: YouTube's 1 Dec US list ranks subscribers gained, not size. The method on screen: last 30 posts, find the middle view count, tag each post by hook, topic, format and length, divide, keep anything above 1.5×. Rosaville named only at the end. Comment NORM.
  - Dropped: a TikTok Live sales record (reads as a shop story), a second Spotify Wrapped piece (too close to the rejected idea), and duplicates.

**Part 9 · Idea 6: a bottom-of-funnel film opening on a podcast clip, and the client document v2 (15 Dec, 16:32–16:46 IST)**

- 16:32. User: "all 5 Plus one, that is BOFU video about rosaville, using a podcast from say mark andreeson or anyone else in the content space as an opening, we need to look through multiple podcasts and find opening clip candidate first - run research while file and prepapre the idea presentation docx once we finalize the podcast thing as well. and keep this machine awake for next few hours". (BOFU = bottom of funnel, a film that sells the product.)
- Claude asked the system to keep the machine awake (granted while the session is active; it also told the user to switch on "Keep awake for this session" in the session's title menu). Three clip researchers started: tech investors, creators, founders and marketers.
- 16:33. User, mid-turn: "Okay, so the podcast should be of known faces in the content creation space. So Colin and Samir, Casey Neistat on Colin and Samir's podcast, or Mr. Beast on Colin and Samir's podcast. But yeah, very known face, more or less." The investor search was stopped; the other two were redirected (Colin and Samir first, then other famous creators and platform heads).
- 16:34. A 13-page draft of the new presentation for the five ideas was built from the old builder, with every trace of the "doomscrolling as Word of the Year" error removed. User: "show me the clip candidates when ready".
- 16:38–16:42. **16 clip candidates found, cut to 7.** None is cleared for use. Words came from YouTube's automatic captions and need a listen, except the Lex Fridman lines (captions uploaded by that channel).

  | # | Who and where | The line (as captioned) | Length |
  |---|---|---|---|
  | A | MrBeast, Diary of a CEO, Feb 2025, at 01:19:08 | "we'll take our last 10 20-minute videos… the median retention… if this new video is 11 minutes or above we did a good job, if it's below that then we did below average" | 19 s |
  | **B** | **Adam Mosseri (head of Instagram), Build Your Tribe, Apr 2025, at about 00:09:16** | **"don't overreact to any one post… Look for the patterns… for these types of posts, how do they do… double down on what works and maybe rethink what doesn't"** | **19 s** |
  | C | Colin, Colin and Samir, "13 Years of YouTube Knowledge in 46 Minutes", Jul 2024, at 00:01:39 | "there are so many years that we did not study YouTube, and had we studied YouTube… we would have cut our time in half" | 8–17 s |
  | D | Adam Mosseri, Silicon Valley Girl, 17 Nov 2026, at 00:37:24 | "You always have to look at engagement rates, not just totals." | 9 s |
  | E | MrBeast, Lex Fridman #351, Jan 2023, at 00:58:04 | "You can study your way to consistently make viral videos, no matter how small your channel is." | 7 s |
  | F | Ali Abdaal, Mar 2026, at 00:04:25 | "most of the time it doesn't work… then you get the outlier for your channel" | 11 s |
  | G | MrBeast, Lex Fridman #351, at 01:03:03 | "make 100 videos and improve something every time" | 7 s |

  Rejected: Casey Neistat on Colin and Samir (he argues against data-driven creation) and MrBeast's newer Colin and Samir episode (he says he is now "less about retention data"); both would undercut the product. Claude recommended A then C.
- **16:45. User: "Clip B."** and asked that the film move from the clip into an explainer with voiceover, with an example line: "That was Instagram's CEO telling you the only thing you ever need to grow on social...". Claude corrected the title: Adam Mosseri is **Head of Instagram**, not CEO.
- 16:46. **`Rosaville_December_ideas_v2.docx`: 15 A4 pages**, the five round-2 ideas plus idea 6. Idea 6 as written:
  1. Clip B, about 19 s.
  2. Voiceover: "That was the head of Instagram telling you the one habit that grows an account."
  3. The problem: most people judge every post on its own.
  4. What he means by patterns: compare types of posts against your typical post.
  5. Doing it by hand: list your last 30 posts, tag them, divide; then again every week.
  6. The turn: or let Rosaville do it (the approved product sentence).
  7. The screen: a Rosaville mock-up with example multipliers, marked as examples.
  8. The close: back to his words, "Now you know what works." Know what to post next. Join the waitlist at rosaville.ai.
  - Before it runs: nothing may imply Instagram or Mosseri endorses Rosaville; the clip is not cleared (ask permission or get a legal view); the quote needs checking by ear; the interview is from April 2025 even though its title says 2026.
- 16:46. The user ran `sudo cp`; v2 landed in `/mnt/utm/` (23 KB). The old `Rosaville_December_ideas.docx` is still there and still says "doomscrolling"; Claude said to delete it or not send it. Claude asked: "Should I write the line-by-line writer briefs for all six next?" No answer in the log; the user moved to the next task.

**Part 10 · Visual direction document (15 Dec, 16:52–17:13 IST)**

- 16:52. The user asked for a visual direction document for the client that is "a direct copy of Metro Media House's style" without ever naming it, explained with Pinterest, the Internet Archive and flowreel's own drawing. The user said they were creative director at that studio, so they own the style and can reuse it, but it cannot be named for other clients. They sent a treatment document they had made for another video as a model of how they plan visuals (a Notion page, "Still Frosty Visual Treatment Doc").
- 16:52–16:53. Claude read the Notion page in the browser pane and saved the "own the style, never name it" rule to memory. Pinterest needed a sign-in in the built-in browser, and Claude in Chrome was not connected, so it started with the Internet Archive.
- Before 16:56. The user added a new direction. Their message is not in the log (it sits in a summarised stretch), but Claude's reply restates it: **ElevenLabs-style motion design mixed with the studio's fast storytelling, leaning on real assets, with code-made graphics balancing them rather than leading.** The document should cover typography (copied from the studio), B-roll choice, asset choice, intercutting and techniques. Claude later quoted the user's phrase "more real than made". This mix was saved to memory.
- 16:56. Claude listed public-domain material found on the Internet Archive and asked permission to download about 15 MB. User: "chrome connected".
- 16:56–17:02. With Chrome connected, Claude browsed Pinterest and studied ElevenLabs' published motion work (viewing only). It saved notes on the "soft-tech" motion look and curated **about 95 pins in 9 clusters** (black-and-white archive crowds, cut-out collage, plum gradients, floating cards, dark low-key stills, glass cards, tight Helvetica type, tracking-box overlays, duotone and halftone) into `pins.txt`.
- 17:02. Claude asked to download about 25 MB (Pinterest previews about 8 MB, nine Internet Archive stills about 13 MB, about 16 single frames from four Prelinger films about 4 MB). **User: "Yes, download".**
- 17:02–17:10. Downloads done (one film needed a retry). Claude wrote `frames.mjs` and drew **10 example frames** from the real archive material, graded into the look with type on top. Fixes: a few frames had picked the wrong film still; the Muybridge caption sat on the horses; an invented figure ("1 in 100") was replaced with wording that makes no claim. Six moodboard clusters were made from the pins.
- 17:12–17:13. The docx was built, page breaks fixed (a table splitting across pages, three nearly empty pages), and the text checked to make sure it names neither Metro Media House nor ElevenLabs.
- 17:13. **`Rosaville_visual_direction.docx`: 12 A4 pages.** It follows the shape of the Still Frosty treatment: two halves, and the cut between them carries the idea.
  - **The story:** real footage, dark and matte, cut on the phrase, small white captions dead centre.
  - **The turn:** a white flash, one inverted frame, and the music lifts.
  - **The answer:** a soft plum light world. Real footage returns on floating rounded cards; Rosaville's multipliers appear on glass and black data cards, one fact at a time.
  - Contents: a premise line; a table comparing the two halves (job, pictures, light, pace, movement, type, feeling); typography (Helvetica only, −60, never italic; rules for captions, big type, card type, numbers, end card); choosing B-roll ("A name gets its real face. An idea gets one picture of the idea."; archive first; strict limits on fiction and AI images); assets (about two thirds real, one third made in code; the "two thirds" figure is Claude's proposal); intercutting and techniques; grade; sound; format; end card; what we won't do; sources.
  - Example frames: 10, all built from public-domain archive (Prelinger films, Muybridge, NASA, Grace Hopper with UNIVAC), plus a before-and-after of the grade. Moodboards: six clusters, marked as mood only, never to appear in a film.
  - Notes: frames use Nimbus Sans (Helvetica on the Mac); all numbers in the frames are marked as examples.
- 17:13. The user ran `sudo cp`; the file landed in `/mnt/utm/` (2.0 MB). The session ends here.

### Reference videos / links the user gave

- `/mnt/utm/2026-12-11_Initial content direction_v4.pdf` (file, not a link): the content direction by Fourth Wall Labs. Read in full; its eight formats drove every idea round.
- `https://github.com/thestorytimekid/loop-engine`: the "loop engine" writing method (every line answers the question the last line raised and opens a sharper one). Downloaded, read for safety, installed as the skills `writing-engine` and `writing-engine-math`. Used for planning and judging only, to make briefs for human writers.
- The Instagram account **The Numbers Game** (handle given as thenumbersgame1; no link in the log): studied as a model for a "cultural story" idea. Learned its post recipe (age next to a big number, humble start, proof number, twist).
- **Metro Media House** (the user's former studio; no link): its existing analysis at `/home/jb/motion-work/analysis/metromedia/STYLE.md` was used for the storyboard look, its topic choices as the model for ideas 4 and 5, and its style as the base of the visual direction document. Never to be named outside.
- `(private Notion page, link not recorded here) workspace>/Still-Frosty-Visual-Treatment-Doc-395233a0cb3180048811e7b1a6a0ed1d`: the user's own treatment document for another video. Read in the browser. Learned: the user plans visuals as two halves with the cut between them carrying the idea; the visual direction document copies that shape.
- Podcast names the user suggested for the idea 6 opening: Marc Andreessen (dropped when the user narrowed it), Colin and Samir, Casey Neistat on Colin and Samir, MrBeast on Colin and Samir.

Links found by the research (not given by the user), kept because later work depends on them:

- Clip B (chosen): `https://www.youtube.com/watch?v=b_MGyd8TKdQ` (Adam Mosseri on Build Your Tribe, April 2025, from about 00:09:16).
- Other shortlisted clips: A `https://www.youtube.com/watch?v=FjrJ2DJN_pA` (01:19:08); C `https://www.youtube.com/watch?v=7MWNGqmukmE` (00:01:39); D `https://www.youtube.com/watch?v=CN8c1edTCew` (00:37:24); E and G `https://www.youtube.com/watch?v=Z3_PwvvfxIU` (00:58:04 and 01:03:03); F `https://www.youtube.com/watch?v=A8PxRHQrLJ8` (00:04:25).
- The "agency" correction: Washington Post, NBC News and UPI reports of 14 Dec 2026; the wrong "doomscrolling" report is `https://euronews.com/2026/12/08/merriam-webster-announces-its-depressing-word-of-the-year-for-2026`.
- Pinterest searches (about 95 pins saved in `pins.txt`) and the Internet Archive's Prelinger collection (`https://archive.org/details/prelinger`): downloaded with the user's yes, used for moodboards and example frames.
- ElevenLabs' published motion work: viewed only, no link in the log; notes saved.
- The user's existing films `/mnt/utm/Rosaville_Meet_16x9.mp4` and `/mnt/utm/Rosaville_Launch_9x16_Waitlist.mp4`: analysed twice (product facts, then the brand style sheet).

### Files and folders made

Durable (still there at the end of the session):

- `/home/jb/motion-work/brand/rosaville/STYLE.md` (brand style sheet measured from the two films)
- `/home/jb/motion-work/brand/rosaville/Rosaville_writer_briefs.docx` (copy in `/mnt/utm/`)
- `/home/jb/motion-work/brand/rosaville/Rosaville_December_ideas.docx` (copy in `/mnt/utm/`; **outdated, wrong fact**)
- `/home/jb/motion-work/brand/rosaville/Rosaville_December_ideas_v2.docx` (copy in `/mnt/utm/`)
- `/home/jb/motion-work/brand/rosaville/Rosaville_visual_direction.docx` (copy in `/mnt/utm/`)
- `/home/jb/motion-work/brand/rosaville/work/`: `media/image1..40.jpg` (the 40 storyboard frames recovered from the docx: reel A = 1–11, B = 12–16, C = 17–27, D = 28–40), `briefs.txt`, `client.cjs` (builder of the v1 client docx), `client2.cjs` (builder of v2), `idea6.json`
- `/home/jb/motion-work/brand/rosaville/work/round2/`: `COMMON.md`, `idea1.md`, `idea2.md`, `idea3.md`, `idea45.md`, `CRITIC.md`, `scores-X.json`, `scores-Y.json`, `scores-Z.json`, `FINAL.md`, `PODCAST.md`, `clips-B.md`, `clips-C.md`
- `/home/jb/motion-work/brand/rosaville/work/visual/`: `pins.txt`, `frames.mjs`, the downloaded Pinterest previews, Internet Archive stills and film frames
- `~/.claude/skills/writing-engine/` and `~/.claude/skills/writing-engine-math/`
- Memory files in `/home/jb/.claude/projects/-mnt-utm/memory/`: `rosaville-comparison-account-anonymous.md`, `rosaville-ideas-cultural-insight.md`, plus two more saved from the shell (the style ownership rule and the Rosaville style mix; file names unclear from the log)

Lost (the scratchpad `/tmp/claude-1000/s/241872891474/scratchpad/` was wiped overnight on 14–15 Dec and again on 15 Dec between 15:25 and 15:58 IST):

- `cook/` (BRIEF, ROUNDS ledger, `ideas/r01.md`, `ideas/r02.md`, `Rosaville_social_ideas.md`), `rosaville-analysis/`, `rosaville-page/index.html`
- `five/` (`BRIEF.md`, `cards.md`, `ideas_A_origin.md` … `ideas_E_essay.md`, `blind/all_ideas.md`, `scores.py`, `FINAL.md`, `factcheck.md`, `briefs/<A–E>/…` with plans and verdicts, `briefs/brand_frames/`, `build_briefs.py`, `site/`, `sb/draw.mjs` the storyboard drawing script, `sb/docx.cjs`)
- What survives of these: the two artifacts, the docx files and the frames recovered from the docx.

### Versions delivered

| Time (IST) | What | Where |
|---|---|---|
| 14 Dec 16:57 | 14 ideas, ranked, in chat | chat only (notes file later lost) |
| 15 Dec 08:34 | Artifact "Rosaville social ideas" (14 ideas explained), three versions; last is "Anonymise comparison account" at 08:35 | `https://claude.ai/artifact/KEoeQYmrXaM8Qs3hjrJ1f5` |
| 15 Dec 09:01 | Five ideas, round 1 set, in chat | chat |
| 15 Dec 09:12 | Artifact "Rosaville: five writer briefs" (styled page with brand sheet and 8 frames) | `https://claude.ai/artifact/Emj5q8q4qjHVCSFT7usJbp` |
| 15 Dec 15:25 | Same artifact replaced by the plain internal document with 40 storyboard frames | same link |
| 15 Dec 15:30 | `Rosaville_writer_briefs.docx`, 57 pages, 1.1 MB (in `/mnt/utm` at 15:52) | VM and `/mnt/utm/` |
| 15 Dec 16:01 | `Rosaville_December_ideas.docx`, client document v1, 17 pages, 270 KB | VM and `/mnt/utm/` |
| 15 Dec 16:23 | Five ideas, round 2 set, in chat | chat; `work/round2/FINAL.md` |
| 15 Dec 16:42 | Podcast clip shortlist, 7 of 16 | chat; `clips-B.md`, `clips-C.md` |
| 15 Dec 16:46 | `Rosaville_December_ideas_v2.docx`, six ideas, 15 pages, 23 KB | VM and `/mnt/utm/` |
| 15 Dec 17:13 | `Rosaville_visual_direction.docx`, 12 pages, 2.0 MB | VM and `/mnt/utm/` |

No film was built or rendered in this session.

### The user's feedback, in their words

- "run multiple sub ajents for research, and use cook loop for judgement calls"
- "make an artifact and explain properly"
- "No, anonymise"
- "Okay we're starting fresh: We need 5 ideas, 1 carousel 4 reels."
- "The subagents will aim to bring real, current, viral stories of this past 20 days and no more."
- "...start making briefs for them, using the loop engine skill, but instead of writing scripts, It will be instructing human writers to write using the brief it produces"
- "Approve all five, and while preparing the brief also add visual references into the briefs"
- "prepare brief in simple format, no colors or design, it's an internal document, but draw still storyboard for every reel using the metromedia style we recently analyzed using /flowreel"
- "Gimme a docx in the utm folder, formatted well for google docs"
- "Oi, make a client facing doc, explaining ideas, and all talking points covered"
- On idea 1: "what can be done as a cultural insight here is that the best piece of content you can make right now is one that somebody else had made 10 years ago." … "the Casey Neistat style storytelling first started popping off in 2016-17. Similarly, much more organic content was out there, and this AI slop content has brought that need back."
- On idea 2: "Terrible approach towards the idea." … "we cannot just come out and say, hey, doom scrolling is the word of the year. Now you also subscribe. And that's not how it works. Doom scrolling was the year of word that can be used as a hook for the thing. And then we do a cultural deep dive on what's happening to consumption patterns, how it is affecting brands and creators, and what creators can do in order to build a recognizable brand right now"
- On idea 3: "Yeah, third one does not work. We need a better story here, a cultural story of some sort. For example, there is an Instagram profile called The Numbers Game. Look at what they talk about."
- On idea 4: "again, not qualified. Nobody cares. We're talking to creatives and creators and business people and people who are trying to grow on social using organic content, not businesses. It's either brands, big brands, or creators, right?"
- On idea 5: "Again, bad idea. Look at how Metro Media House chooses topics."
- "all 5 Plus one, that is BOFU video about rosaville, using a podcast from say mark andreeson or anyone else in the content space as an opening, we need to look through multiple podcasts and find opening clip candidate first"
- "Okay, so the podcast should be of known faces in the content creation space. So Colin and Samir, Casey Neistat on Colin and Samir's podcast, or Mr. Beast on Colin and Samir's podcast. But yeah, very known face, more or less."
- "Clip B. Plus, we movce from the clip to an explainer with voiceover." Example given: "That was Instagram's CEO telling you the only thing you ever need to grow on social..."
- On the visual direction: "create a visual direction document for Rosabelle, which will be a direct copy of Metro Media House's style. So explain it in a way that the client understands what kind of visual style we are going for. We won't mention Metro Media House anywhere." … "We rather use Pinterest, Internet Archive, and your own flow reel capabilities to explain the visual style."
- "Yes, download"

### Decisions, rules and lessons

Standing rules the user set:

- **Anonymise the comparison account.** Never name Metro Media House, never show its covers, raw view counts or exact lines in client or public material. Multiples and mocks only.
- **The style can be reused but not named.** The user says they own it as its former creative director. For clients it is described in its own words, with Pinterest, Internet Archive and code-drawn frames as illustration. ElevenLabs is not named either.
- **Who the content is for:** creators, founders, creatives, storytellers and big brands. Not small shops or small businesses.
- **A news item is only the hook.** The body must be a cultural insight, and the end must be something the viewer can do with their own content.
- **Pick topics the way the studio does:** a famous face, a counter-intuitive claim, a borrowed famous story, a turn, real footage as evidence, a lesson about story or distribution.
- **Recency:** stories from the last 20 days only (for this round, 25 Nov – 15 Dec 2026).
- **Briefs are for human writers.** The loop engine plans and judges; it does not write the lines.
- **Internal documents are plain** (no colours or design). Client documents may use Rosaville plum. Word files must work in Google Docs.
- **Rosaville look for films from here on:** the studio's dark, fast, real-footage storytelling for the story; a soft plum "answer" world with cards and glass for the product; more real assets than code-made ones; Helvetica at −60, never italic.
- **Idea 6 voiceover wording:** Adam Mosseri is "the head of Instagram", not "CEO". Nothing may imply he or Instagram endorses Rosaville.

Things that failed, and why:

- **The round 1 ideas failed with the user** even though they passed the critics. Four of five were rejected: wrong audience (a shop owner, a bakery), news with no insight (doomscrolling), and topics the studio would not pick (the Spotify explainer). The critics' scores (6.5–7.2) did not predict the user's taste.
- **No idea ever reached the 8.5 bar** in any round (best 7.4, 7.2, then 7.67). This was reported honestly each time.
- **A wrong fact got through a fact check.** "Doomscrolling" as Merriam-Webster's word rested on one press report made before the real announcement. Lesson: a fact resting on one outlet, with the primary page unopened, is unverified.
- **The scratchpad is not safe storage.** It was wiped twice. Lesson: keep working files under `/home/jb/motion-work/…`.
- **`/mnt/utm` cannot be written from the VM** without sudo, and Claude cannot type the sudo password. The user copies files in with `sudo cp`.
- Instagram, TikTok, Reddit and several news sites block automated reading, so "style reference" posts were listed from articles, unwatched.
- Format 4 (famous speech, then story) was the weakest format in every critic round: the famous line rarely connects to the story.

Things that worked:

- The cook loop adapted to ideas: cards as "stills", fresh blind critics (one on another model, one in a persona), six scores, medians.
- Stripping each researcher's own pick before the critics read the ideas.
- Judging each pair of plans in both orders, with two judges on different models.
- Still storyboards drawn in code (one frame per line) to show a reel before any film is built.
- Building example frames from real public-domain archive, graded into the look, so the client sees what the films will look like.
- Rendering each docx to PDF and reading page images before hand-over (caught split tables, split boxes, empty pages).

### Where it stood at the end

- In `/mnt/utm`: the writer briefs docx (round 1 ideas, now outdated), client document v1 (**outdated; states the wrong Word of the Year; do not send**), client document v2 (six ideas, current), and the visual direction document (current).
- **Waiting on the user:**
  - Whether to write line-by-line writer briefs and storyboards for the six round-2 ideas (Claude asked; no answer).
  - Review of the visual direction document, including the "two thirds real" figure.
  - The old v1 client document should be deleted from `/mnt/utm`.
  - The Launch Waitlist film still shows the comparison account's covers, numbers and one exact line (about the first 5 s and 9.7–12.4 s, perhaps a cover at 16–18 s). Flagged twice; no reply.
  - The Meet film is a beat-for-beat study of another company's promo; flagged as worth knowing before public use. Its music question from the first session is also still open.
- **Not yet done before anything goes public:** clip B rights and a listen to check the words; the 2012 rant's rights; TikTok's own page for the "2026 is the New 2016" claim; watching the style reference posts; uploading the docx files to Google Docs to test the import.

---

### References seen in these sessions

| Link | What it is | Date | What we did with it |
|---|---|---|---|
| `https://in.pinterest.com/pin/848647123571319962/` | Lovable's promo film (16:9, 30 fps), found on Pinterest | 14 Dec | Downloaded, first 17 s analysed with overview and dense sheets, rebuilt beat for beat as "Rosaville Meet" with Rosaville's words and colours |
| `/mnt/utm/2026-12-11_Initial content direction_v4.pdf` | Content direction for Rosaville by Fourth Wall Labs: goal, audience, eight formats | 14 Dec | Read in full; all idea rounds fill its formats |
| `/mnt/utm/Rosaville_Meet_16x9.mp4` | The rendered Meet film, 1920×1080, 17.0 s | 14–15 Dec | Analysed for product facts and brand style |
| `/mnt/utm/Rosaville_Launch_9x16_Waitlist.mp4` | The rendered Launch film (Waitlist cut), 1080×1920, 21.6 s | 14–15 Dec | Analysed; palette, grid, type motion and 138 bpm cut measured; found to show another account's real data |
| `/mnt/utm/Rosaville_Posts/` | 30 past Shorts of a comparison account (csv, covers) | 14 Dec | Analysed for what worked; later ruled never to be named or shown |
| `https://github.com/thestorytimekid/loop-engine` | "Loop engine" writing method | 15 Dec | Read for safety, installed as `writing-engine` and `writing-engine-math`, used to plan and judge writer briefs |
| The Numbers Game (Instagram, handle thenumbersgame1) | Business stories told in numbers | 15 Dec | Studied; its recipe shaped idea 3 of the round-2 set |
| `/home/jb/motion-work/analysis/metromedia/STYLE.md` | Earlier analysis of the user's former studio's video style | 15 Dec | Used for the storyboard look, topic rules and the visual direction document; never named outside |
| `(private Notion page, link not recorded here) workspace>/Still-Frosty-Visual-Treatment-Doc-395233a0cb3180048811e7b1a6a0ed1d` | The user's own visual treatment document for another video | 15 Dec | Read in the browser; its two-halves shape was copied for the visual direction document |
| `https://www.youtube.com/watch?v=b_MGyd8TKdQ` | Adam Mosseri on Build Your Tribe, April 2025 (clip B, from about 00:09:16) | 15 Dec | Chosen by the user as the opening of idea 6; captions read, not yet listened to, not cleared |
| `https://www.youtube.com/watch?v=FjrJ2DJN_pA` | MrBeast on Diary of a CEO, Feb 2025 (clip A, 01:19:08) | 15 Dec | Shortlisted, not chosen |
| `https://www.youtube.com/watch?v=7MWNGqmukmE` | Colin and Samir, "13 Years of YouTube Knowledge in 46 Minutes" (clip C, 00:01:39) | 15 Dec | Shortlisted, not chosen |
| `https://www.youtube.com/watch?v=CN8c1edTCew` | Adam Mosseri on Silicon Valley Girl, 17 Nov 2026 (clip D, 00:37:24) | 15 Dec | Shortlisted, not chosen |
| `https://www.youtube.com/watch?v=Z3_PwvvfxIU` | MrBeast on Lex Fridman #351 (clips E and G) | 15 Dec | Shortlisted, not chosen |
| `https://www.youtube.com/watch?v=A8PxRHQrLJ8` | Ali Abdaal, March 2026 (clip F, 00:04:25) | 15 Dec | Shortlisted, not chosen |
| Pinterest search results (about 95 pins, list in `work/visual/pins.txt`) | Mood pictures in 9 clusters | 15 Dec | Preview images downloaded with the user's yes; six moodboards in the visual direction document |
| `https://archive.org/details/prelinger` and other Internet Archive items | Public-domain films (Spot News 1937, Don't Be a Sucker 1947, 17 Days 1945, Design for Dreaming 1956), NASA stills, Muybridge's horse, Grace Hopper with UNIVAC | 15 Dec | Stills and single frames downloaded with the user's yes; used to build the 10 example frames |
| ElevenLabs' published motion work (no link in the log) | Soft, light "tech" motion design | 15 Dec | Viewed only; notes saved; the base of the "answer" half of the look |
| `https://euronews.com/2026/12/08/merriam-webster-announces-its-depressing-word-of-the-year-for-2026` | The wrong early report of "doomscrolling" as Word of the Year | 15 Dec | Source of the fact error; corrected to "agency" from Washington Post, NBC News and UPI reports |

### Film versions made in these sessions

| Film | Version / pack name | Date | Status | One-line note |
|---|---|---|---|---|
| Rosaville Meet (16:9, 17 s) | `render-rosaville-meet.sh` → `Rosaville_Meet_16x9.mp4`; source `projects/rosaville/reel3/meet/film.js` | 14 Dec, 14:57 IST | Delivered; rendered by the user (file seen in `/mnt/utm` later that day); no approval or rejection in the log; music still open | Lovable's promo rebuilt beat for beat in Rosaville colours; Helvetica −60, no italics; sound cues only |
| Rosaville Launch (9:16), Waitlist cut | `Rosaville_Launch_9x16_Waitlist.mp4` | Built before these sessions; analysed 14–15 Dec | Existing; flagged as needing a fix before public use | 21.6 s, one unbroken shot; shows the comparison account's real covers, numbers and one exact line |
| Rosaville Reel | `Rosaville_Reel_9x16.mp4` (name only) | Not in these sessions | Unclear from these logs | Built in session `3639fea8` (13 Dec); see that session's chapter |
| Rosaville Launch v1, v2, Light, Real v1–v3 | `Rosaville_Launch_9x16.mp4`, `_v2`, `_Light`, `_Real`, `_Real_v2`, `_Real_v3` (names only) | Not in these sessions | Unclear from these logs | File names found by a search of session `3639fea8` (13 Dec); not read in full for this chapter |
| Four reel storyboards, round-1 ideas (stills only, no film) | 40 frames: Doomscrolling 11, Not a sale 5, Lincoln and dot cake 11, Spotify Wrapped Shorts 13 | 15 Dec, 15:25 IST | The ideas behind them were rejected by the user at 16:13 IST | 16:9, in the analysed studio style; frames survive as `work/media/image1..40.jpg` |
| Idea 6, bottom-of-funnel Rosaville film (plan only) | Written into `Rosaville_December_ideas_v2.docx` and `work/idea6.json` | 15 Dec, 16:46 IST | Clip B chosen by the user; film not built; waiting | Opens on the head of Instagram's "look for the patterns" clip, then a voiceover explainer, then the product |

### Documents and artifacts made in these sessions

| Document | Date (IST) | Status | One-line note |
|---|---|---|---|
| Artifact "Rosaville social ideas" (`https://claude.ai/artifact/KEoeQYmrXaM8Qs3hjrJ1f5`) | 15 Dec, 08:34; anonymised 08:35 | Superseded when the user said "we're starting fresh" | 14 ideas from 36, each explained, scores against the 8.5 bar |
| Artifact "Rosaville: five writer briefs" (`https://claude.ai/artifact/Emj5q8q4qjHVCSFT7usJbp`) | 15 Dec, 09:12; replaced by the plain version 15:25 | Outdated (round-1 ideas, wrong Word of the Year) | Line-by-line plans for human writers, visual references, brand sheet, later 40 storyboard frames |
| `/home/jb/motion-work/brand/rosaville/STYLE.md` | 15 Dec, 09:09 | Current | Brand style sheet measured from the Meet and Launch films |
| `Rosaville_writer_briefs.docx` (57 pages) | 15 Dec, 15:30 | Outdated (round-1 ideas) | Internal, plain, made for Google Docs, with storyboards |
| `Rosaville_December_ideas.docx` (17 pages) | 15 Dec, 16:01 | **Do not send**: wrong fact, rejected ideas | Client-facing, round-1 ideas with talking points |
| `Rosaville_December_ideas_v2.docx` (15 pages) | 15 Dec, 16:46 | Current; no feedback on it in the log | Client-facing, five round-2 ideas plus idea 6 |
| `Rosaville_visual_direction.docx` (12 pages) | 15 Dec, 17:13 | Current; waiting on the user's review | Two-halves look, typography, B-roll, assets, techniques, 10 example frames, 6 moodboards |
