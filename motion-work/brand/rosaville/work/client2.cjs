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
 { ref: 'n1', kicker: 'IDEA 1 · CAROUSEL', title: 'The best post you can make right now is one somebody made 10 years ago',
   line: 'Nobody is nostalgic for 2016. They\'re nostalgic for people. The creators who broke out back then show exactly what a feed full of AI slop is missing.',
   fmt: 'Essay carousel, 10 slides, 4:5', len: 'About 25 words a slide', hook: 'Year on TikTok (4 Dec): the top global trend was "2026 is the New 2016".', end: 'Comment HUMAN for the full framework',
   why: ['TikTok\'s year-end report named "2026 is the New 2016" its top global trend, and decade-old songs climbed its charts again. Earlier this year TechCrunch put it plainly: people aren\'t nostalgic for 2016, they\'re nostalgic for the internet before the slop.', 'Every creator is planning January now. This gives them a plan that no AI tool can copy.'],
   plays: ['Cover: the best post you can make right now is one somebody made 10 years ago.', 'The receipt: TikTok\'s top trend of the year was 2016.', 'The insight: nobody misses skinny jeans. People miss posts someone obviously made.', 'In 2016 the winners weren\'t the most polished. Each was one person\'s habit with a fixed shape.', 'Casey Neistat: a film every day for 604 days. Even a dull day got a beginning, a middle and an end.', 'How he did it: cut the moment the point lands, set the camera down and walk into frame, turn a chore into a montage.', 'Humans of New York: one face and one real sentence, in the person\'s own words.', 'Nas Daily: one minute a day, the same sign-off every time. He says he blew up on day 270.', 'Your rebuild this week: a story arc, a real quote as the hook, one fixed length, your face or voice, a sign-off you repeat.', 'Then check it against your own best posts. Comment HUMAN for the full framework.'],
   works: ['It takes the year\'s biggest trend and turns it into a method, not a mood.', 'It flatters the audience: the human touch is the edge, and AI can\'t take it.', 'Casey Neistat, Humans of New York and Nas Daily bring real memories, so people save and send it.', 'It ends on a concrete task, not a slogan.'],
   link: 'The last slide says to check the 2016 lessons against your own best posts. That is exactly what Rosaville does. The product is not named on the slides; the framework sent to commenters can point to rosaville.ai.',
   tp: ['The core idea: study who blew up in 2016 and copy the mechanics, not the look.', 'Built on TikTok\'s own year-end trend, 4 December.', 'Casey Neistat is the spine: his daily vlog ran 604 days, from March 2015 to November 2016.', 'Five rebuild steps a creator can do this week.', 'The HUMAN comment word builds a list of creators who want the method.'],
   check: ['TikTok\'s own newsroom page timed out during research; two outlets confirm the trend. We will open and screenshot it before publishing.', 'Nas Daily\'s exact start month in 2016 is not confirmed, so the slide gives no date.', 'Creators are named for their public work only. One 2016 vlogger was left out because of later allegations.'] },
 { ref: 'n2', kicker: 'IDEA 2 · CULTURAL DEEP DIVE REEL', title: 'You\'re not doomscrolling news anymore. You\'re doomscrolling nobody.',
   line: 'The dictionaries picked their words for 2026, and they tell one story: the feed is filling up with posts no one made. Here is what that does to creators and brands, and how to stay recognisable.',
   fmt: 'Narrated deep dive with real media as evidence', len: 'About 60 seconds', hook: 'Merriam-Webster "agency" (14 Dec), Oxford "slopaganda" (1 Dec), Instagram\'s AI rule (2 Dec).', end: 'Find the posts where you beat your own norm, and do that on purpose',
   why: ['Merriam-Webster named "agency" its 2026 Word of the Year on 14 December, tied to AI that acts on its own; lookups for "human-made" also rose. Oxford picked "slopaganda".', 'On 2 December Instagram stopped recommending unlabelled realistic AI posts to new audiences, and added a "Captured with a camera" label. Being visibly human now affects reach.'],
   plays: ['Open: doomscrolling used to mean bad news at 1 a.m. Now it means scrolling posts that no one made.', 'The dictionaries noticed: Oxford\'s word is "slopaganda", Merriam-Webster\'s is "agency".', 'The scale: one detector scanned 43 million posts and flagged about 4 in 10 LinkedIn posts as AI-written (the vendor\'s own study, said as such).', 'The platforms noticed: Instagram now holds back unlabelled AI posts and labels real camera footage.', 'What people do about it: time on social apps peaked in 2022, and attention moves to group chats and video podcasts.', 'Who still stands out: Hot Ones, the Duolingo owl, Johnny Harris\'s maps. You\'d know each one with the sound off.', 'The pattern: one thing that repeats, a format, a character or a look, plus a point of view.', 'What to do this week: find your outlier posts, name what repeats in them, turn it into a series, keep one visual constant, put a person in it.', 'Close: don\'t post more. Post more like yourself.'],
   works: ['It gives words to what the audience already feels about their feeds.', 'It is a real deep dive: language, data, platform rules, behaviour, then examples.', '"Doomscrolling nobody" is a line people will quote and share.', 'It ends with steps, not a sign-off.'],
   link: '"Find the posts where you beat your own norm" is Rosaville\'s promise in plain words. The product is not named; the end card carries the handle.',
   tp: ['The word of the year is the hook, not the point.', 'Instagram\'s 2 December rule makes this practical: reach now depends on looking human.', 'Examples are famous and recognisable: Hot Ones, Duolingo, Johnny Harris.', 'A clear five-step action list for creators and brand teams.'],
   check: ['Merriam-Webster\'s "agency" is confirmed by several outlets. Early reports of "doomscrolling" were wrong and were corrected.', 'The 43 million-post figures come from the company that sells the detector, on its users\' feeds: said on screen as one detector\'s data.', 'The 2022 peak in social time comes from FT and GWI data, read secondhand; we will cite it as theirs.', 'No private people appear in any AI-slop examples.'] },
 { ref: 'n3', kicker: 'IDEA 3 · CULTURAL STORY REEL', title: 'Amazon didn\'t buy Kai Cenat. It rented a week.',
   line: 'The biggest creator deal of the month shows what a platform actually pays for: not followers, but the habit of people showing up.',
   fmt: 'Story reel with one big number and a twist', len: '50 to 60 seconds', hook: 'Amazon\'s multiyear deal with Kai Cenat (8 Dec).', end: 'Find the posts your people come back for',
   why: ['Amazon announced a deal with Kai Cenat across Twitch, Prime Video, Wondery and Amazon MGM Studios on 8 December. A source told Variety it could be worth up to $125 million; Amazon says that figure is not accurate.', 'Everyone in the creator economy is talking about it. Few have read the clause that matters.'],
   plays: ['Open: Amazon just signed the biggest streamer alive. Reports say up to $125 million. But it didn\'t buy his audience. It bought seven days.', 'The deal: Twitch, Prime Video, Wondery, Amazon MGM Studios. Amazon cites 97 million followers.', 'The clause: big tentpole streams stay exclusive to Twitch and Prime Video for one week, then go to YouTube.', 'The money: Amazon and Wondery get the right to sell ads and sponsorships on his content.', 'The number, and the dispute: "up to $125 million", which Amazon says is not accurate. Both go on screen.', 'What Amazon is paying for, in its own words: a community that shows up and takes part.', 'The borrowed frame: the old record-label deal, except this time the creator keeps the masters, meaning the community.', 'The turn: a giant company wants what a 2,000-follower creator also has. People who come back when you post.', 'What to do: find the posts your people came back for, measured against your typical post, and make more of those.'],
   works: ['A famous name, a disputed nine-figure number and a twist that flatters the viewer.', 'Told the way founder audiences love: one number, a short arc, an "interestingly" turn.', 'The lesson works at any size, from 2,000 followers to 97 million.'],
   link: 'Rosaville finds the posts that beat your norm. Here, the norm that matters is the people who already come back. The end card says so in one line.',
   tp: ['The angle is the rental twist, not the deal itself, which others already covered.', 'The disputed number is shown as disputed.', 'The insight: your returning audience is the asset platforms pay for.'],
   check: ['The $125 million comes from one Variety source and Amazon disputes it: we say "reportedly up to" and show the dispute.', 'Deal terms come from Amazon\'s own announcement.'] },
 { ref: 'n4', kicker: 'IDEA 4 · FAMOUS SPEECH, THEN THE REAL STORY', title: 'The brand hired the woman who trashed it',
   line: 'Bath & Body Works just had its fastest video ever. The star once filmed herself threatening to boycott them.',
   fmt: 'Famous clip, then the real story', len: 'About 50 seconds', hook: 'Bath & Body Works\' Candle Day campaign with Angela Julius (9 and 10 Dec coverage).', end: 'Let your loudest critic speak first',
   why: ['For Candle Day 2026, Bath & Body Works made Angela Julius the face of the campaign. Her 2012 "I might boycott Bath & Body Works" rant has been a meme for 14 years.', 'The video became the brand\'s fastest ever to a million views. Marketers are passing it around now.'],
   plays: ['Open cold on the 2012 rant: a woman in her car, furious about a candle.', 'It became a meme and stayed one for 14 years.', 'December 2026: the brand makes her the face of its 15th Candle Day.', 'The turn: the brand let her write the script herself.', 'The proof: a million views in about three hours, nearly 50,000 shares in four hours, and over 2 million views on Instagram.', 'The contrast: the year\'s big creator-marketing miss was polished, not raw.', 'The thesis: people don\'t share ads. They share a story they already know, with a twist.', 'What to do: find the loudest thing ever said against you, a bad review, an old cringe post, and build one post around it. Let the critic speak first.'],
   works: ['A comeback story with a punchline, for brands and creators alike.', 'Real conflict with a history is the strongest hook in a polished feed.', 'Marketers will send it to their boss.'],
   link: 'You only learn which hook works by checking which post beat your norm. The product is not named; the end card carries the handle.',
   tp: ['The "famous speech" is the rant itself, a speech this audience already knows.', 'Fresh, with real numbers reported by trade press on 9 and 10 December.', 'An action any creator or brand can take this week.'],
   check: ['The rant is explicit in places: rights and language must be cleared before any clip is used.', 'Campaign figures come from Ad Age\'s newsletter and YPulse; Ad Age\'s full interview could not be opened.'] },
 { ref: 'n5', kicker: 'IDEA 5 · SCRIPTED EXPLAINER', title: 'MrBeast came third. The scoreboard that beat him is the one you should use.',
   line: 'YouTube\'s US top creators list measures growth, not size. That is the right way to judge your own posts, and here is how.',
   fmt: 'Scripted explainer, AI voice, no face', len: 'About 60 seconds', hook: 'YouTube\'s 2026 Top Creators list (1 Dec).', end: 'Comment NORM',
   why: ['On 1 December YouTube\'s US Top Creators list, which ranks subscribers gained this year, put MrBeast third after six years at No. 1. The winner, LouisAyy, is a British commentator with under 10 million subscribers who reviews clips fans send him.', 'Every creator compares themselves with giants. This story shows why that is the wrong scoreboard.'],
   plays: ['Open: for six years MrBeast was No. 1 on YouTube\'s US list. This year he came third.', 'The catch: the list ranks growth, not size. A smaller channel growing faster wins.', 'The winner: a commentator who reviews clips his fans send him. Cheap, fast, audience-led.', 'The lesson: the scoreboard was never your size. It is your rate against your own past.', 'The method, on screen: take your last 30 posts and find your typical post, the middle view count.', 'Tag each post by hook, topic, format and length. Divide each tag\'s typical views by your typical post.', 'Keep anything above 1.5×. Cut anything below 0.5×.', 'The bigger payoff: across tens of thousands of TikToks in one public index, what grew fastest was rarely what performed best. Your feed hides the same gap.', 'Rosaville does this for you: it finds the posts that beat your norm and says why, by hook, topic, format and style, each as a multiplier against your typical post. Know what to post next. Comment NORM.'],
   works: ['MrBeast is the best-known name in the space; "MrBeast came third" stops the scroll.', 'The method is shown step by step, so the value comes before the product.', 'The product line follows naturally from the method.'],
   link: 'This is the product\'s promise on screen. It names Rosaville only after the method, using only the approved sentence.',
   tp: ['Famous hook, honest framing: "came third on growth", never "lost subscribers".', 'A method creators can run tonight in a spreadsheet.', 'The comment word NORM gives a clean waitlist signal.'],
   check: ['YouTube publishes no numbers for the list, so we never say by how much.', 'The TikTok index is a third-party sample: named on screen and caveated.', 'Subscriber counts vary by tracker; we use "under 10 million".'] },
];

let SIX = null; try { SIX = JSON.parse(fs.readFileSync(__dirname + '/idea6.json', 'utf8')); } catch (e) {}
const children = [
  new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: 'ROSAVILLE · CONTENT PROPOSAL · DECEMBER 2026', bold: true, color: PLUM, size: 20 })] }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(SIX ? 'Six ideas for December' : 'Five ideas for December')] }),
  P('Cultural insight for creators, founders and brands. Each piece uses a story from the last three weeks as its hook, goes deeper into what is changing in content, and ends with something the viewer can do with their own posts this week.', { run: { size: 26 } }),
  H2('At a glance'),
  table([['#', 'Idea', 'Format', 'Hook', 'Ends on'],
    ['1', 'The best post you can make right now is one somebody made 10 years ago', 'Carousel, 10 slides', 'TikTok: "2026 is the New 2016" (4 Dec)', 'Comment HUMAN'],
    ['2', 'You\'re not doomscrolling news anymore. You\'re doomscrolling nobody.', 'Deep-dive reel, ~60 s', 'Words of the year; Instagram\'s AI rule (1 to 14 Dec)', 'Five steps to stay recognisable'],
    ['3', 'Amazon didn\'t buy Kai Cenat. It rented a week.', 'Story reel, ~55 s', 'Amazon x Kai Cenat (8 Dec)', 'Find the posts your people come back for'],
    ['4', 'The brand hired the woman who trashed it', 'Famous clip, then the story, ~50 s', 'Bath & Body Works Candle Day (9 to 10 Dec)', 'Let your critic speak first'],
    ['5', 'MrBeast came third. The scoreboard that beat him is the one you should use.', 'Scripted explainer, ~60 s', 'YouTube Top Creators 2026 (1 Dec)', 'Comment NORM'],
    ...(SIX ? [['6', SIX.title, SIX.fmt, SIX.hook, SIX.end]] : [])],
    [400, 3000, 1650, 2276, 1700]),
  H2('How we chose them'),
  NUM('**Real and recent.** Researchers looked only at stories that broke between 25 November and 15 December 2026, one per format in the content direction.', 'n0'),
  NUM('**Built for this audience.** Every idea had to teach a creator, founder or brand something they can use on their own content, not recap the news.', 'n0'),
  NUM('**Judged blind.** Three independent reviewers scored 16 candidates on hook, insight, usefulness, audience fit, proof and freshness. We kept the strongest in each format and applied their fixes.', 'n0'),
  NUM('**Fact-checked.** Every claim has a dated source. Where a source is secondhand or disputed, the piece says so.', 'n0'),
  H2('The thread that ties them together'),
  P('The feed is filling with posts that no one made, and the platforms and dictionaries have noticed. What wins now is what is obviously human and what your own audience keeps coming back for. Each idea shows that from a different side, and each ends at the same habit: look at which of your own posts beat your norm, and do more of that on purpose. Only the explainer' + (SIX ? ' and the Rosaville film name' : ' names') + ' the product.'),
  box('Talking points for the overview', ['Every hook is from the last three weeks, with a dated source.', 'The audience is creators, founders, creatives and brands; every piece ends with something to do.', 'Famous names carry the hooks: Casey Neistat, Kai Cenat, MrBeast, Instagram, Merriam-Webster.', 'Two pieces end on a comment word (HUMAN, NORM), so response can be counted.', 'We never claim pricing, platforms, AI features or a launch date.']),
  ...IDEAS.flatMap(idea),
  ...(SIX ? idea(SIX) : []),
  PB(), H1('The look'),
  P('**Reels.** Fast, dark and editorial: a new picture about every half second, cut on the spoken phrase. Small white captions sit in the centre and build word by word. Big type is saved for the claim, the turn, the key number and the payoff. Real footage is used when a person or company is named, and one strong picture stands in for each idea. Rosaville plum is the one accent colour. Numbers appear as type, not charts.'),
  P('**Carousel.** Rosaville\'s own brand: blush paper, plum, Helvetica, flush left.'),
  H1('Decisions we need from you'),
  NUM('**Reel shape.** Landscape 16:9 suits this editorial look; vertical 9:16 reframes to a centre crop. Which do you prefer?', 'n6'),
  NUM('**Order.** We suggest the Kai Cenat and Bath & Body Works pieces first, while the news is freshest, then MrBeast, the deep dive, and the carousel for the turn of the year.', 'n6'),
  NUM('**Product wording.** Please approve the one product sentence: it finds the posts that beat your norm and says why, by hook, topic, format and style, each as a multiplier against your typical post. Know what to post next. Waitlist at rosaville.ai.', 'n6'),
  NUM('**Comment follow-up.** HUMAN and NORM need someone, or an auto-reply, to send the framework and the waitlist link.', 'n6'),
  NUM('**Clip rights.** Short clips of public figures and brands are used as commentary. The Bath & Body Works rant' + (SIX ? ' and the podcast opening' : '') + ' should be cleared before publishing.', 'n6'),
  H1('What we will not do'),
  LI('Name or show private people: they appear by role only.'),
  LI('State a disputed number as fact, or a number we haven\'t re-checked on the day.'),
  LI('Make claims about Rosaville beyond the approved sentence.'),
  H1('Next steps'),
  NUM('You confirm the ideas and the decisions above.', 'n7'),
  NUM('Writers draft each piece from a line-by-line brief.', 'n7'),
  NUM('Each draft is tested with first-time readers to find where attention drops, and every fact is checked again.', 'n7'),
  NUM('We shoot, edit and send first cuts for review.', 'n7'),
];
const H = (size, before, after, color = '14081E') => ({ run: { font: FONT, size, bold: true, color }, paragraph: { spacing: { before, after }, keepNext: true, keepLines: true } });
const refs = ['bul', 'n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8'];
const doc = new Document({
  creator: 'Rosaville', title: 'Rosaville: ideas for December',
  styles: { default: { document: { run: { font: FONT, size: 22, color: '14081E' }, paragraph: { spacing: { after: 140, line: 288 } } },
    title: { run: { font: FONT, size: 56, bold: true, color: '14081E' }, paragraph: { spacing: { before: 0, after: 200 } } },
    heading1: H(36, 120, 160), heading2: H(26, 300, 120, PLUM), heading3: H(23, 220, 100) } },
  numbering: { config: refs.map(r => ({ reference: r, levels: [{ level: 0, format: r === 'bul' ? LevelFormat.BULLET : LevelFormat.DECIMAL, text: r === 'bul' ? '•' : '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] })) },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Rosaville · December ideas · ', size: 16, color: '4D4456' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '4D4456' })] })] }) },
    children }],
});
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('wrote', buf.length); });
