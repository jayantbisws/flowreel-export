// Client-facing deck-in-a-document: five December ideas for Rosaville, with talking points.
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ShadingType, ImageRun, LevelFormat, PageBreak, AlignmentType, BorderStyle, Footer, PageNumber } = require('docx');
const OUT = process.argv[2], MEDIA = __dirname + '/media/';
const FONT = 'Arial', CW = 9026, PLUM = '8E0F66', TINT = 'F6EBF1', LINE = 'EAD2DF';

const R = (text, o = {}) => {
  const out = []; const re = /\*\*(.+?)\*\*/g; let i = 0, m;
  while ((m = re.exec(text))) { if (m.index > i) out.push(new TextRun({ text: text.slice(i, m.index), ...o })); out.push(new TextRun({ text: m[1], ...o, bold: true })); i = re.lastIndex; }
  if (i < text.length) out.push(new TextRun({ text: text.slice(i), ...o })); return out;
};
const P = (t, o = {}) => new Paragraph({ ...o, children: R(t, o.run || {}) });
const H1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const H3 = t => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] });
const LI = (t, level = 0) => new Paragraph({ numbering: { reference: 'bul', level }, spacing: { after: 60 }, children: R(t) });
const NUM = (t, ref) => new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 60 }, children: R(t) });
const PB = () => new Paragraph({ children: [new PageBreak()] });
const b = { style: BorderStyle.SINGLE, size: 4, color: LINE }, borders = { top: b, bottom: b, left: b, right: b };
const nb = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
function table(rows, widths, { header = true } = {}) {
  widths = widths.slice(); widths[widths.length - 1] += CW - widths.reduce((a, c) => a + c, 0);
  return new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: widths, rows: rows.map((r, ri) => new TableRow({ tableHeader: header && ri === 0, children: widths.map((w, ci) => new TableCell({
    width: { size: w, type: WidthType.DXA }, borders, margins: { top: 80, bottom: 80, left: 110, right: 110 },
    shading: header && ri === 0 ? { type: ShadingType.CLEAR, color: 'auto', fill: TINT } : undefined,
    children: [new Paragraph({ spacing: { after: 0, line: 264 }, children: R(r[ci] || '', { size: 19, bold: header && ri === 0 ? true : undefined }) })] })) })) });
}
// shaded box: talking points
function box(title, items) {
  return new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [CW], rows: [new TableRow({ cantSplit: true, children: [new TableCell({
    width: { size: CW, type: WidthType.DXA }, borders: { top: nb, bottom: nb, right: nb, left: { style: BorderStyle.SINGLE, size: 24, color: PLUM } },
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: TINT }, margins: { top: 140, bottom: 100, left: 220, right: 200 },
    children: [new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: title, bold: true, color: PLUM })] }), ...items.map(t => LI(t))] })] })] });
}
const img = (n, alt) => new Paragraph({ keepNext: true, spacing: { after: 60 }, children: [new ImageRun({ type: 'jpg', data: fs.readFileSync(`${MEDIA}image${n}.jpg`), transformation: { width: 600, height: 338 }, altText: { title: 'Storyboard frame', description: alt, name: 'frame' } })] });
const capn = t => new Paragraph({ spacing: { after: 220 }, children: [new TextRun({ text: t, size: 18, color: '4D4456' })] });
const sp = () => new Paragraph({ spacing: { after: 60 }, children: [] });

const idea = x => [
  PB(), new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: x.kicker, bold: true, color: PLUM, size: 20 })] }), H1(x.title),
  P(x.line, { run: { size: 26 } }),
  table([['Format', 'Length', 'News hook', 'Ends on'], [x.fmt, x.len, x.hook, x.end]], [1900, 1700, 3426, 2000]), sp(),
  H2('Why now'), ...x.why.map(t => P(t)),
  H2('How it plays'), ...x.plays.map(t => NUM(t, x.ref)),
  H2('Why it works'), ...x.works.map(t => LI(t)),
  H2('How it connects to Rosaville'), P(x.link),
  ...(x.frames ? [H2('What it looks like'), ...x.frames.flatMap(([n, c]) => [img(n, c), capn(c)])] : []),
  ...(x.slides ? [H2('What it looks like'), P(x.look), table([['Slide', 'What it says'], ...x.slides], [900, 8126])] : []),
  sp(), box('Talking points', x.tp), sp(),
  H2('Checked, and still to confirm before it goes live'), ...x.check.map(t => LI(t)),
];

const IDEAS = [
 { ref: 'n1', kicker: 'IDEA 1 · CAROUSEL', title: 'Your next best post is one you already made',
   line: 'The biggest trend of 2026 was 2016. So your best January post is probably already in your archive.',
   fmt: 'Essay carousel, 10 slides, 4:5', len: 'About 25 words a slide', hook: 'Year on TikTok 2026 (4 Dec): the top global trend was "2026 is the New 2016".', end: 'Comment ARCHIVE for the full framework',
   why: ['TikTok\'s own year-end report named nostalgia, "2026 is the New 2016", its top global trend, and two of its top global songs came out more than a decade ago. Every creator is facing an empty January calendar right now.', 'The carousel turns a headline everyone has seen into something a creator can act on this week.'],
   plays: ['Cover: an empty January calendar, and the claim that your next best post is one you already made.', 'The receipt: TikTok\'s own year-end list. Old things won the year.', 'The reason: people didn\'t want new. They wanted what they already loved, brought back.', 'The twist: not any old post, and not your most-viewed ever. Only the post that beat your own typical post.', 'The method: take your last 20 posts; the middle view count is your typical post. Anything at 2× or more is a candidate.', 'Three ways to bring it back: a RERUN with a new first line, a SEQUEL ("part 2"), or THEN vs NOW.', 'The close: there is a fourth way, and a way to find your three best posts. Comment ARCHIVE.'],
   works: ['It answers the question every creator has in late December: what do I post in January?', 'It swaps the obvious answer ("repost your biggest hit") for a sharper one, which is what makes people save it.', 'Each slide answers the one before and raises the next question, so people swipe to the end.', 'The fourth way is held back on purpose, so the comment pays off.'],
   link: 'This is Rosaville\'s idea in miniature: judge a post against your own norm, not against your best day. The carousel teaches the method by hand; it does not name the product, so it reads as useful advice first.',
   look: 'On brand: blush paper, plum, Helvetica, flush left. The multiplier slides use example numbers, clearly marked, written like 2.0×.',
   slides: [['1', 'Your next best post is one you already made.'], ['2', 'The receipt: TikTok\'s top trend of 2026 was 2016.'], ['3', 'People didn\'t want new. They wanted it back.'], ['4', 'Your archive works the same way, but only one kind of post.'], ['5', 'The kind that beat your own typical post. How to find your typical post.'], ['6', 'Divide. 2× or more is a candidate (example numbers).'], ['7', 'RERUN: same idea, new first line.'], ['8', 'SEQUEL: the "part 2" your comments asked for.'], ['9', 'THEN vs NOW: your old opinion is the hook.'], ['10', 'There is a fourth way. Comment ARCHIVE.']],
   tp: ['Nostalgia was the biggest trend of the year, on TikTok\'s own word.', 'The useful version for creators is "bring back what already beat your norm", not "post throwbacks".', '"Your typical post" is simple to work out: the middle of your last 20.', 'It costs one new first line, not one new idea.', 'The ARCHIVE comment builds a list of creators who want the method, which leads straight to Rosaville.'],
   check: ['TikTok\'s report was confirmed through two trade outlets. We will check TikTok\'s own post for the exact trend wording and song ranks before publishing.', 'Song titles appear as text only: no audio, album art or artist photos.', 'Multiplier numbers on slides are examples and are marked as such.'] },
 { ref: 'n2', kicker: 'IDEA 2 · ORIGIN STORY REEL', title: 'Doomscrolling',
   line: 'Merriam-Webster\'s Word of the Year started with one tweet. The twist is what that tweet said.',
   fmt: 'Origin story reel', len: 'About 55 seconds', hook: 'Merriam-Webster named "doomscrolling" its 2026 Word of the Year (8 Dec).', end: 'A closed story: the first tweet\'s words',
   why: ['The Word of the Year is still being shared and argued about. "Touch grass", its exact opposite, was a finalist.', 'Every viewer is doing the word while watching the reel, which makes the opening personal.'],
   plays: ['Open on the viewer: you did it this morning, before you got out of bed. The word is not said yet.', 'The word lands: doomscrolling, Word of the Year. And it traces back to one single tweet, whose words we hold back.', 'A language columnist finds that tweet: 7 October 2018. It came from an artist who makes jewellery, not a journalist.', 'March 2020, the week lockdowns began: a professor tweets she is "nervously doomscrolling". Ten days later the word is in Urban Dictionary and a newspaper.', 'A finance reporter starts telling people to stop at night. Her following more than doubles.', 'The dictionary adds the word in 2023. In December 2026 it beats its own opposite, "touch grass".', 'Turn: someone is doing it to your post right now. And the first tweet? Its author was taking a break from doomscrolling.'],
   works: ['It opens on the viewer, not on a dictionary.', 'One question runs the whole reel, "what did that first tweet say?", and is only answered in the last line.', 'The ending flips the meaning: the word for scrolling came from someone trying to stop.', 'Big news peg, low risk: public facts, people shown by role only.'],
   link: 'It ends on the viewer\'s own post being scrolled past, which is the problem Rosaville exists for: knowing which posts make people stop. The reel does not name the product; the profile does the rest.',
   frames: [[2, 'Line 2: the word lands as big type; the first tweet appears with its words blurred.'], [11, 'Last line: the tweet unblurs. The words on this frame are a placeholder for the real tweet.']],
   tp: ['Hook is the viewer themselves: "you did this today".', 'One mystery holds the full 55 seconds.', 'Every fact is public and dated; people appear by role, never by name.', 'We say "earliest known use", never "invented", because who said it first is disputed.', 'The ending gives people a line they want to repeat, which drives shares.'],
   check: ['The Word of the Year pick is confirmed through Euronews; Merriam-Webster\'s own page could not be read automatically, so we will screenshot it before publishing.', 'The 2018 tweet will be shown with its author cropped or blurred.'] },
 { ref: 'n3', kicker: 'IDEA 3 · RELATABLE PUNCHLINE REEL', title: 'Not a sale',
   line: 'A small-shop owner\'s Black Friday week, told as five things they said while doing the opposite.',
   fmt: 'Compilation reel, 5 shots', len: '25 to 35 seconds', hook: 'Black Friday (27 Nov) and Cyber Monday (30 Nov), and the week after.', end: 'Line 5 explains line 1',
   why: ['Every small-shop owner on Instagram just lived this week, and many are still answering the DMs.', 'This peg is the oldest of the five, so it should go out first.'],
   plays: ['"My customers aren\'t on Instagram," I say, packing an order whose note reads "saw you on insta!!".', '"We don\'t do Black Friday," I say at 23:58, posting "not a sale, just a little thank-you".', '"Last reminder, promise," I say, posting the third last reminder.', '"I\'m not a content creator," I say, filming the tape gun in slow motion.', '"Back to normal now," I say, still answering "is the code still working?". The thank-you was a code; the code was the sale.'],
   works: ['It opens on the punchline picture, so people watch to find out how they got there.', 'One repeated shape ("X," I say, doing the opposite) makes it quick to read and easy to remake.', 'The word "code" is held until the last line, so the joke only lands at the end.', 'Made for sending: "send to the one still packing."'],
   link: 'The joke is that Instagram worked better than the owner admits. Rosaville is for exactly this person: it shows which posts actually brought results.',
   frames: [[12, 'Line 1: the packing slip, "saw you on insta!!". Filmed with props, no real shop.'], [16, 'Line 5: the DM inbox and the word "code" as big type.']],
   tp: ['Sharp, short and very relatable for small businesses: our core audience.', 'Easy to shoot: props, a phone and five set-ups.', 'Caption: "Shop owners, this was your week. Send to the one still packing."', 'Post it first: the peg is already two weeks old.'],
   check: ['No real shop, brand or account appears. All screens are mock-ups.', 'No sales figures on screen: the holiday is context only.'] },
 { ref: 'n4', kicker: 'IDEA 4 · FAMOUS SPEECH REEL', title: 'Of the people, by the people',
   line: 'Lincoln\'s most famous line, applied to an $11 cup of cake that its customers made famous.',
   fmt: 'Famous speech, then the real story', len: 'About 50 seconds', hook: 'Google Year in Search 2026 (9 Dec): dot cake No. 1 on Top Trending Viral Foods.', end: 'Lincoln\'s line, turned',
   why: ['Google\'s year-end list just came out and dot cake topped its trending foods.', 'The cake\'s rise is a clean story about customers, not the brand, doing the marketing.'],
   plays: ['Lincoln at Gettysburg: "of the people, by the people, for the people". Cut to a single cup of cake.', 'A video of that cup passed 8 million views. Where does it come from?', 'A small Long Island bakery. A Manhattan grocer stocks it, at $11 a cup.', 'Orders jump. Whose video was it? A customer\'s.', 'Then customers film the queues. Cups go out by the thousand.', 'December: No. 1 on Google\'s trending foods. The founder credits the people in line.', 'Close: the bakery made the cake; the customers made it famous. Of the customers, by the customers, for the customers.'],
   works: ['A famous line plus an odd object is a strong scroll-stopper: what does Lincoln have to do with cake?', 'Each step raises the next question, ending exactly where it started, on one cup.', 'The lesson for creators lands without a lecture: your customers\' posts can do more than your own.'],
   link: 'The cake won because of posts that beat everyone\'s expectations. Rosaville helps a brand spot which of its own posts do that, and why. The product is not named in this reel.',
   frames: [[17, 'Line 1: Lincoln in black and white, the line as stacked type. A public-domain photograph.'], [27, 'Last line: the line turned, over the same cup.']],
   tp: ['A famous speech and a viral food in one reel: broad appeal.', 'Dated, checkable facts: views, price, volumes, the Google ranking.', 'Lincoln\'s words are public domain; no film of him exists, so it runs as type and voice.', 'People appear by role only: the creator, the founder, the customers.'],
   check: ['We say "top trending food search", never "most searched", and do not say which country until Google\'s own list confirms it.', 'No founding year for the bakery: sources disagree.', 'The "10-hour queue" is shown as one caption\'s claim, not a fact.', 'Customers\' videos and photos of the shop only with permission; otherwise we use stand-ins.'] },
 { ref: 'n5', kicker: 'IDEA 5 · SCRIPTED EXPLAINER REEL', title: 'Spotify\'s Wrapped Shorts, divided by the median',
   line: 'One of Spotify\'s Wrapped Shorts did 260 times the usual. The one worth copying did 4.4×.',
   fmt: 'Scripted explainer, AI voice, no face', len: 'About 60 seconds', hook: 'Spotify Wrapped 2026 (2 Dec) and its 21 Wrapped Shorts on YouTube.', end: 'Comment WRAPPED for the waitlist',
   why: ['Wrapped is the biggest brand moment of December, and Spotify\'s own Shorts give us a public, countable set of 21 posts.', 'It lets us show Rosaville\'s method on a brand everyone knows.'],
   plays: ['One Short did 260 times Spotify\'s typical Wrapped Short.', 'How we measured: all 21 posts, and the median, not the average, because one huge post drags the average up.', 'What it had: a headline, "BREAKING:", about one named moment.', 'The turn: from the outside you can\'t tell ad budget from a fluke, so we set it aside.', 'The next best: "Who has the same top song?", 114,668 views. A fair check against launch week only still gives 4.4×.', 'What it did: it asked about the viewer. The flattest posts were about Spotify.', 'A lead, not a law. Rosaville does this on your own posts. Comment WRAPPED for the waitlist.'],
   works: ['A huge number opens it, then the reel is honest about why that number is the wrong lesson. That honesty builds trust.', 'The method is shown, not claimed: anyone can redo the maths.', 'It is the only one of the five that names Rosaville, and it does so after the value is delivered.'],
   link: 'This is the product\'s promise on screen: find the posts that beat your norm and see why, by hook, topic, format and style, each as a multiplier against your typical post. Know what to post next.',
   frames: [[28, 'Line 1: the claim, 260×.'], [35, 'Line 8: the number worth copying, 4.4×.'], [39, 'Line 12: a Rosaville mock screen. The numbers are examples.']],
   tp: ['Built on public numbers anyone can check.', 'Chooses the honest lesson (4.4×) over the flashy one (260×).', 'Uses only the approved product sentence: no pricing, platforms, AI features or launch date.', 'The comment word WRAPPED gives a clean waitlist count from this reel.'],
   check: ['View counts change daily; we re-read them and redo the division on recording day.', 'Paid reach can\'t be seen from outside. The reel says so instead of guessing.', 'Spotify\'s thumbnails and audio are not reused; Shorts are shown as titles and counts.'] },
];

const children = [
  new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: 'ROSAVILLE · CONTENT PROPOSAL · DECEMBER 2026', bold: true, color: PLUM, size: 20 })] }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Five ideas for December')] }),
  P('One carousel and four reels, built on stories that broke in the last three weeks. Each one teaches the idea behind Rosaville: the posts worth learning from are the ones that beat your own norm.', { run: { size: 26 } }),
  H2('At a glance'),
  table([['#', 'Idea', 'Format', 'News hook', 'Call to action'],
    ['1', 'Your next best post is one you already made', 'Carousel, 10 slides', 'Year on TikTok: "2026 is the New 2016" (4 Dec)', 'Comment ARCHIVE'],
    ['2', 'Doomscrolling', 'Origin story reel, ~55 s', 'Merriam-Webster Word of the Year (8 Dec)', 'Follow'],
    ['3', 'Not a sale', 'Punchline reel, ~30 s', 'Black Friday and Cyber Monday (27 to 30 Nov)', 'Send to a shop owner'],
    ['4', 'Of the people, by the people', 'Speech reel, ~50 s', 'Google Year in Search: dot cake No. 1 (9 Dec)', 'Follow'],
    ['5', 'Spotify\'s Wrapped Shorts, divided by the median', 'Explainer reel, ~60 s', 'Spotify Wrapped (2 Dec)', 'Comment WRAPPED for the waitlist']],
    [400, 2500, 1750, 2526, 1850]),
  H2('How we chose them'),
  NUM('**Real and recent.** Researchers looked only at stories that broke between 25 November and 15 December 2026, one researcher per format from the content direction.', 'n0'),
  NUM('**Many options, judged blind.** 25 ideas came back. A panel of independent reviewers scored every one without knowing who made it, on the hook, fit with Rosaville, pull, audience, safety and freshness.', 'n0'),
  NUM('**The strongest per format.** We kept the best idea in each format and fixed the weak points the reviewers raised.', 'n0'),
  NUM('**Fact-checked.** Every claim was traced to a source. Where a source was secondhand, we say so and confirm it before publishing.', 'n0'),
  NUM('**Planned line by line.** Each piece was planned so every line answers the question the last one raised and opens a new one. That is what keeps people watching to the end.', 'n0'),
  H2('The thread that ties them together'),
  P('Each idea makes the same point from a different angle: stop judging posts against your best day or against other people, and look at which of your own posts beat your norm. Four pieces teach it as useful advice without a pitch. The fifth, the Spotify explainer, shows the method on a famous brand and then names Rosaville.'),
  box('Talking points for the overview', ['Every story is from the last three weeks, with a dated source.', 'Five formats, one message: learn from the posts that beat your own norm.', 'Only one piece names the product; the rest build trust and an audience first.', 'Two pieces end on a comment word (ARCHIVE, WRAPPED), so we can count response directly.', 'We never claim pricing, platforms, AI features or a launch date.']),
  ...IDEAS.flatMap(idea),
  PB(), H1('The look'),
  P('**Reels.** Fast, dark and editorial: a new picture about every half second, cut on the spoken phrase. Small white captions sit in the centre and build word by word. Big type is saved for four moments a reel: the claim, the turn, the key number and the payoff. Real footage is used when a person or company is named, and a single strong picture stands in for each idea. Rosaville plum is the one accent colour, used for the number or word that matters. There are no charts: numbers appear as type.'),
  P('**Carousel.** Rosaville\'s own brand: blush paper, plum, Helvetica, flush left.'),
  P('The storyboard frames in this document are drawn sketches. Final footage will be shot, licensed or captured from the sources named.'),
  H1('Decisions we need from you'),
  NUM('**Reel shape.** The reels are boarded landscape, 16:9, which suits this editorial look. If you want vertical 9:16, every frame reframes to a centre crop. Which do you prefer?', 'n6'),
  NUM('**Order and timing.** We suggest Not a sale first, as its peg is the oldest, then Spotify, Doomscrolling, the dot cake reel, and the carousel at the turn of the year.', 'n6'),
  NUM('**Product wording.** Please approve the one product sentence used in the Spotify reel: it finds the posts that beat your norm and says why, by hook, topic, format and style, each as a multiplier against your typical post. Know what to post next. Waitlist at rosaville.ai.', 'n6'),
  NUM('**Comment follow-up.** ARCHIVE and WRAPPED need someone, or an auto-reply, to send the framework and the waitlist link.', 'n6'),
  NUM('**Voice.** The Spotify explainer is written for an AI voice. Tell us if you\'d rather use a human voice.', 'n6'),
  H1('What we will not do'),
  LI('Name or show private people: creators, owners and customers appear by role only.'),
  LI('Reuse other brands\' audio, artwork or video beyond short, credited screenshots used as commentary.'),
  LI('Make claims about Rosaville beyond the approved sentence.'),
  LI('Publish a number we haven\'t re-checked on the day.'),
  H1('Next steps'),
  NUM('You confirm the ideas and the decisions above.', 'n7'),
  NUM('Writers draft each piece from its line-by-line brief.', 'n7'),
  NUM('Each draft is tested with first-time readers, line by line, to find where attention drops, and every fact is checked again.', 'n7'),
  NUM('We shoot, edit and send the first cuts for review.', 'n7'),
];

const H = (size, before, after, color = '14081E') => ({ run: { font: FONT, size, bold: true, color }, paragraph: { spacing: { before, after }, keepNext: true, keepLines: true } });
const refs = ['bul', 'n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'];
const doc = new Document({
  creator: 'Rosaville', title: 'Rosaville: five ideas for December',
  styles: { default: { document: { run: { font: FONT, size: 22, color: '14081E' }, paragraph: { spacing: { after: 140, line: 288 } } },
    title: { run: { font: FONT, size: 56, bold: true, color: '14081E' }, paragraph: { spacing: { before: 0, after: 200 } } },
    heading1: H(36, 120, 160), heading2: H(26, 300, 120, PLUM), heading3: H(23, 220, 100) } },
  numbering: { config: refs.map(r => ({ reference: r, levels: [{ level: 0, format: r === 'bul' ? LevelFormat.BULLET : LevelFormat.DECIMAL, text: r === 'bul' ? '•' : '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] })) },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Rosaville · December ideas · ', size: 16, color: '4D4456' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '4D4456' })] })] }) },
    children }],
});
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('wrote', buf.length); });
