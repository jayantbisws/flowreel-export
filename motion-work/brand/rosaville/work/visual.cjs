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
  return new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: widths, rows: rows.map((r, ri) => new TableRow({ cantSplit: true, tableHeader: header && ri === 0, children: widths.map((w, ci) => new TableCell({
    width: { size: w, type: WidthType.DXA }, borders, margins: { top: 80, bottom: 80, left: 110, right: 110 },
    shading: header && ri === 0 ? { type: ShadingType.CLEAR, color: 'auto', fill: TINT } : undefined,
    children: [new Paragraph({ spacing: { after: 0, line: 264 }, children: R(r[ci] || '', { size: 19, bold: header && ri === 0 ? true : undefined }) })] })) })) });
}
const VD = __dirname + '/visual/';
function dims(file) { const b = fs.readFileSync(file); let i = 2; while (i < b.length) { const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xC0 && m <= 0xC3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + len; } }
function pic(rel, alt, width = 600) {
  const f = VD + rel, [w, h] = dims(f);
  return new Paragraph({ keepNext: true, spacing: { before: 80, after: 60 }, children: [new ImageRun({ type: 'jpg', data: fs.readFileSync(f), transformation: { width, height: Math.round(width * h / w) }, altText: { title: alt, description: alt, name: 'image' } })] });
}
const capn = t => new Paragraph({ spacing: { after: 240 }, children: [new TextRun({ text: t, size: 18, color: '4D4456' })] });
const fig = (rel, c) => [pic(rel, c), capn(c)];
const sp = () => new Paragraph({ spacing: { after: 60 }, children: [] });
function quote(t) {
  return new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [CW], rows: [new TableRow({ cantSplit: true, children: [new TableCell({
    width: { size: CW, type: WidthType.DXA }, borders: { top: nb, bottom: nb, right: nb, left: { style: BorderStyle.SINGLE, size: 24, color: PLUM } },
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: TINT }, margins: { top: 180, bottom: 180, left: 240, right: 220 },
    children: [new Paragraph({ spacing: { after: 0, line: 300 }, children: [new TextRun({ text: t, size: 26 })] })] })] })] });
}

const children = [
  new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: 'ROSAVILLE · VISUAL DIRECTION · FILMS AND REELS', bold: true, color: PLUM, size: 20 })] }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('How Rosaville looks on screen')] }),
  quote('The story is told in the dark: fast, real and close. The answer arrives in the light: slow, clear and calm.'), sp(),
  P('Every Rosaville film has two halves, and the cut between them carries the idea.'),
  P('The first half tells a true story about people and what they posted. It runs on real footage: archive film, news, interviews and real posts. It is dark and quick, cut on almost every phrase, so it feels like a documentary told at the speed of a feed.'),
  P('Then it turns. In one cut everything opens into a soft plum light. Real footage now sits on clean floating cards, and Rosaville\'s answer appears as one calm fact at a time: which post beat your norm, and why. The change of light pulls the viewer back in at the moment they would scroll.'),
  P('Real pictures lead. Most of every film is real footage and real photos; what we make in code (the plum light, the cards, the type) frames them and never stands in for a fact.'),

  H2('The two halves'),
  table([
    ['', 'The story (before the turn)', 'The answer (after the turn)'],
    ['Job', 'Tell a true story and raise the question', 'Give the answer and show the product'],
    ['Pictures', 'Real footage and photos, full frame', 'Real footage on floating cards, glass panels, one-fact data cards'],
    ['Light and colour', 'Dark: deep blacks, dim whites, little colour, heavy vignette. Black and white for crowds and the past', 'Soft plum, magenta and blush light. Bright, never stark white'],
    ['Pace', 'A new picture every half second to a second, cut on the words', 'Holds of 1.5 to 3 seconds, one idea per screen'],
    ['Movement', 'Hard cuts, slow pushes into found footage', 'Cards glide, tilt and settle; soft blur dissolves'],
    ['Type', 'Small white caption, dead centre, built word by word; rare big words', 'Small dark type on cards; one big number at a time'],
    ['Feeling', 'Pressure, curiosity, truth', 'Clarity, calm, release'],
  ], [1700, 3663, 3663]),
  ...fig('out/s1_hook.jpg', 'Example frame, the story: a real face in a real crowd, graded dark, one caption dead centre.'),

  H1('Part 1: The story'),
  P('Every film opens on a real person and a line that cuts against what the viewer believes. From there it borrows a story people already feel something about, and tells it with the real record: the face, the moment, the post, the headline.'),
  P('Pictures change on the words. A named person gets their real face. An idea gets one picture of that idea: a crowd from above for "everyone", a pile of headlines for "the news", a launch for "growth". The frame stays dark and matte so that sharp new footage and soft old archive sit together as one world.'),
  ...fig('out/s2_bigtype.jpg', 'Example frame: big type is rare and saved for the claim, the turn, a number and the punchline.'),
  ...fig('out/s3_hud.jpg', 'Example frame: tracking boxes in the one accent colour mark the few that stood out.'),
  P('**Mood for the story.** Real crowds, black and white archive, low-key light, faces lit from one side.', { keepNext: true }),
  ...fig('mood/story.jpg', 'Moodboard, the story (Pinterest references, mood only).'),

  H1('The turn'),
  P('The turn is one short line on a stopped frame. It hits with a white flash and a single inverted frame, and the music lifts under it. It is the only place the film stops moving. We use the flash and invert on turns only, five or six times in a long film at most, so it never becomes a tic.'),
  ...fig('out/s4_turn.jpg', 'Example frame: the inverted frame at the turn, with the caption switched to black.'),

  H1('Part 2: The answer'),
  P('After the turn the walls of the dark frame fall away. The background becomes a soft field of plum and blush light. The real footage from the story comes back, smaller, on rounded cards that float, fan out and settle. Rosaville speaks here, and only here.'),
  P('Each screen carries one fact. A glass card lists why a post beat your norm, by hook, topic, format and style. A black data card shows one multiplier against your typical post, with two plain bars. Nothing on screen is decoration: if a card moves, it is because a fact is arriving.'),
  ...fig('out/s6_answer.jpg', 'Example frame: real footage on a card, and the reasons it beat the norm on glass. Numbers are examples.'),
  ...fig('out/s7_data.jpg', 'Example frame: one multiplier, one comparison. Numbers are examples.'),
  ...fig('out/s8_fan.jpg', 'Example frame: footage from the story returns as cards, sorted by what they have in common.'),
  P('**Mood for the answer.** Plum and magenta light, frosted glass, cards floating in soft depth.', { keepNext: true }),
  ...fig('mood/answer.jpg', 'Moodboard, the answer (Pinterest references, mood only).'),
  ...fig('mood/cards.jpg', 'Moodboard, cards and glass (Pinterest references, mood only).'),

  PB(), H1('Typography'),
  P('One typeface does everything: Helvetica. It is set tight, at -60 tracking, so the letters nearly touch, and it is never italic. There is no outline and no box behind it. Set small and white in the middle of a dark frame, it reads like a newsroom, not an ad; set dark on soft plum glass, it reads like a calm, well-made tool. Same letters, two moods, one brand.'),
  table([
    ['Where', 'How it is set'],
    ['Running captions (the voice)', 'Helvetica Bold, white, sentence case, tracking -60, about 4% of the frame height, dead centre. About three words a phrase, built word by word in place; the line clears at the end of the phrase and carries across cuts. On a light frame it switches to black.'],
    ['Big type', 'About six moments a film: the claim, the turn, a number, the punchline. Helvetica Bold, four to six times caption size, same tight tracking.'],
    ['Cards and glass', 'Helvetica Regular in near-black. Labels small and quiet; the multiplier in Bold plum.'],
    ['Numbers', 'One big number at a time, Helvetica Regular, white on a black card. Always marked as an example when it is not a real result.'],
    ['End card', 'One line in white on black, with rosaville.ai below in grey.'],
  ], [2200, 6826]),
  sp(), P('**Never:** italic, outline type, lower-thirds, condensed or display fonts, a second typeface, captions at the bottom of the frame.'),
  ...fig('mood/type.jpg', 'Moodboard, type (Pinterest references, mood only).'),

  PB(), H1('Choosing B-roll'),
  quote('A name gets its real face. An idea gets one picture of the idea.'), sp(),
  LI('**A named person, company or post:** real footage or a real photo of them at a moment people recognise, or the real post on screen.'),
  LI('**An idea:** one picture per idea word, from archive or dark cinematic stock. Crowds from above for "everyone", headlines for "the news", a launch for "growth", a grid of frames for "patterns", phones in hands for "the feed".'),
  LI('**Archive first.** Public-domain film and photographs (the Internet Archive, NASA, the Library of Congress) give us the look and come cleared.'),
  LI('**Fiction only as the borrowed story,** in the first quarter of a film, and never as proof.'),
  LI('**AI imagery only for abstract ideas.** Never for a real person, never in the proof.'),
  LI('**Old footage stays honest.** Soft archive stays soft: no sharpening, no added grain. We keep it short, or put it on a card.'),
  LI('**Footage keeps its shape.** Odd ratios sit on black or on a card. Never a blurred fill, never stretched.'),
  ...fig('out/s5_pattern.jpg', 'Example frame from 1878 archive: an idea word ("patterns") gets one picture, with the winner marked.'),
  ...fig('mood/archive.jpg', 'The public-domain archive used for these frames (Internet Archive and NASA).'),

  H1('Assets: real first, made second'),
  P('About two thirds of every film is real: footage, photographs, real posts and real screens. About one third is made in code: the plum light, the glass and data cards, the tracking boxes and the type. Made assets frame the real ones; they never stand in for a fact.'),
  table([
    ['Real assets', 'Where they come from', 'What they do'],
    ['Archive film and photos', 'Internet Archive, NASA, Library of Congress (public domain)', 'The story, the past, crowds, ideas'],
    ['News and event footage', 'Licensed or short commentary clips', 'Named people at famous moments'],
    ['Interviews and podcasts', 'Short clips, cleared before release', 'A famous voice opening a film'],
    ['Real posts and screens', 'Screen recordings of public posts, with permission where needed', 'Proof'],
    ['Rosaville product', 'Real screens, or mock-ups marked as examples', 'The answer'],
  ], [2400, 3600, 3026]),
  sp(),
  table([
    ['Made assets', 'Made from', 'What they do'],
    ['Plum light field', 'Code', 'The background of the answer'],
    ['Glass and data cards', 'Code', 'One fact at a time: the multipliers'],
    ['Tracking boxes and outlines', 'Code, over real footage', 'Mark the post that won'],
    ['Cut-outs, duotone, halftone', 'Real photographs, treated', 'Make a small or weak source look designed'],
    ['Type', 'Code', 'The voice on screen'],
  ], [2400, 3600, 3026]),
  ...fig('out/raw_vs_graded.jpg', 'Real footage before and after the grade: the dark frame is what joins every source into one world.'),
  ...fig('mood/techniques.jpg', 'Moodboard, treatments: cut-outs, pinned photos, tracking boxes, halftone (Pinterest references, mood only).'),

  H1('Intercutting and techniques'),
  H2('Cutting'),
  LI('Cut on the phrase, not the beat: about one picture for every two or three spoken words.'),
  LI('In the story the typical shot lasts about half a second; in the answer, 1.5 to 3 seconds.'),
  LI('Most changes are hard cuts, 85 to 95 percent of them.'),
  LI('Any shot held longer than about 2.4 seconds must carry something: type to read, a number, movement inside a graphic, or live sound.'),
  H2('Pace, part by part'),
  LI('**The hook:** slow enough to read the face and the line.'),
  LI('**The borrowed story:** unhurried, so the viewer settles in.'),
  LI('**Lists and "everyone" moments:** the fastest, eight to ten pictures in under two seconds.'),
  LI('**The turn:** a full stop.'),
  LI('**The answer:** calm and even, one card at a time.'),
  H2('Transitions'),
  LI('**Flash and one inverted frame:** turns only.'),
  LI('**Footage onto a card:** a story shot shrinks onto a rounded card and carries into the answer. This is how the two halves meet.'),
  LI('**Pixel and mosaic reveals** for screens and posts.'),
  LI('**Blur dissolves,** in the answer only.'),
  LI('**Match cuts on shape:** a grid of horses to a grid of posts, a crowd to a feed.'),
  H2('Treatments'),
  P('Cut-outs of people, floating cards, frames within frames, tracking boxes, duotone in plum, halftone. Each is used for a reason: to point, to group, or to make a weak source look designed.'),
  P('**Never:** film burn, light leaks, added grain, camera shake, speed ramps, blurred-fill backgrounds.'),

  H1('Grade'),
  LI('**The story:** blacks crushed, whites held to about three quarters of full brightness, colour at about a fifth of normal, and a strong vignette for most of the running time. Black and white for crowds, rivals and the past.'),
  LI('**One accent colour:** Rosaville plum. It marks the post that won, a key word, a tracking box. Nothing else is plum in the story.'),
  LI('**The answer:** plum, magenta and blush light. Bright, but never a plain white background.'),

  H1('Sound'),
  LI('A steady music bed under the voice, mixed to about -14 LUFS so it is never quiet.'),
  LI('The bed lifts by 3 to 6 dB on each turn.'),
  LI('Soft, small sounds on card moves in the answer. Silence only on the end card.'),

  H1('Format'),
  P('Masters are made landscape 16:9, which suits the documentary feel. Vertical 9:16 and 4:5 versions reframe each shot around its subject; captions stay dead centre in every version.'),

  H1('The end'),
  P('Every film ends on black, with one line and the address.', { keepNext: true }),
  ...fig('out/s9_end.jpg', 'Example frame: the end card.'),

  H1('What we will not do'),
  LI('Use an AI picture for a real person, or a made graphic in place of a real fact.'),
  LI('Show a number we cannot stand behind. Example numbers are always marked.'),
  LI('Overuse the flash at the turn, or leave white captions on a white frame.'),
  LI('Use charts for decoration. One fact, one card.'),
  LI('Add fake texture: grain, film burn or light leaks.'),

  H1('Sources and rights'),
  P('The example frames in this document are built from public-domain archive: Prelinger Archives films (Spot News, 1937; 17 Days, 1945; Don\'t Be a Sucker, 1947; Design for Dreaming, 1956), Eadweard Muybridge\'s The Horse in Motion (1878), NASA photographs (Apollo 15 launch, Earthrise, STS-4 landing crowd, UNIVAC room) and Grace Hopper with UNIVAC (CC0), all from the Internet Archive. Text and numbers in the frames are examples.'),
  P('The moodboard images come from Pinterest. They show mood only and will not appear in any film.'),
];

const H = (size, before, after, color = '14081E') => ({ run: { font: FONT, size, bold: true, color }, paragraph: { spacing: { before, after }, keepNext: true, keepLines: true } });
const doc = new Document({
  creator: 'Rosaville', title: 'Rosaville: visual direction',
  styles: { default: { document: { run: { font: FONT, size: 22, color: '14081E' }, paragraph: { spacing: { after: 140, line: 288 } } },
    title: { run: { font: FONT, size: 56, bold: true, color: '14081E' }, paragraph: { spacing: { before: 0, after: 240 } } },
    heading1: H(36, 120, 160), heading2: H(26, 300, 120, PLUM), heading3: H(23, 220, 100) } },
  numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Rosaville · Visual direction · ', size: 16, color: '4D4456' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '4D4456' })] })] }) },
    children }],
});
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('wrote', buf.length); });
