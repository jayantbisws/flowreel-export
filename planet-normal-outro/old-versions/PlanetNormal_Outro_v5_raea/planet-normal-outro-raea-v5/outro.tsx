/**
 * Planet Normal outro, version 5. 8 s = 240 frames at 30 fps, 1920x1080 (16:9).
 *
 * What happens: the first frame is empty paper, the planet pops up from below, the rocket streaks in behind it and whips round its orbit drawing
 * the ring, a shockwave and sparks mark it locking in, the wordmark rises letter by letter, then the
 * brand's navy wave rises with the subscribe lines and button on it. The rocket stays on the logo to the end.
 *
 * Where the numbers come from: timeline.json has one row per frame, every value in frame pixels. It is
 * exported, with the pictures in media/, from the source film (film3.html) by tools/bake3.mjs. This file
 * only places pictures: transforms, opacity and clip boxes, nothing else.
 */
import { AbsoluteFill, Audio, Composition, Img, registerRoot, staticFile, useCurrentFrame } from "raea";
import data from "./timeline.json";

type Placed = { m: number[]; o: number; behind: boolean } | null;
type Row = {
  cam: number[]; mark: number; planet: number[]; glow: number[]; haze: number[];
  rocket: Placed; trail: Placed; shock: number[] | null; sparks: number[][];
  letters: number[]; wave: number[]; sub: number[]; url: number[]; pill: number[]; dust: number[][]; fade: number; grain: number[];
};
type Letter = { x: number; y: number; w: number; h: number; line: number };

const ROWS = data.rows as Row[];
const LETTERS = data.letters as Letter[];
const SPARK_COLOURS = data.sparks as string[];
const [MARK_W, MARK_H] = data.markSize;
const [ROCKET_W, ROCKET_H] = data.rocketSize;
const PAPER = "#F5F1E6";

/** Every picture sits at the frame's top-left corner and is placed by its own transform. */
const pin = { position: "absolute", left: 0, top: 0, transformOrigin: "0 0" } as const;

/** A square picture of native size `size`, centred on (x, y) with radius r. */
function Disc({ src, size, at }: { src: string; size: number; at: number[] }) {
  const [x, y, r, o] = at;
  return <Img src={staticFile(src)} style={{ ...pin, width: size, height: size, opacity: o, transform: `translate(${x - r}px, ${y - r}px) scale(${(2 * r) / size})` }} />;
}

/** A picture placed by a 2D matrix (the rocket and its streak). */
function Placed({ src, w, h, at }: { src: string; w: number; h: number; at: Placed }) {
  if (!at) return null;
  return <Img src={staticFile(src)} style={{ ...pin, width: w, height: h, opacity: at.o, transform: `matrix(${at.m.join(", ")})` }} />;
}

export default function Outro() {
  const f = Math.min(ROWS.length - 1, Math.max(0, useCurrentFrame()));
  const r = ROWS[f];
  const [s, tx, ty] = r.cam;
  const cam = `translate(${tx}px, ${ty}px) scale(${s})`;
  const behind = (p: Placed) => (p && p.behind ? p : null);
  const front = (p: Placed) => (p && !p.behind ? p : null);

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Img src={staticFile("bg.jpg")} style={{ ...pin, width: data.width, height: data.height }} />

      {/* drifting dust, two depths */}
      {r.dust.map((d, i) => (
        <Img key={i} src={staticFile(`dust${i}.png`)} style={{ ...pin, width: 2600, height: 1500, opacity: d[2], transform: `translate(${d[0]}px, ${d[1]}px)` }} />
      ))}

      {/* soft colour behind the planet */}
      <Disc src="haze.png" size={512} at={r.haze} />
      <Disc src="glow.png" size={1024} at={r.glow} />

      {/* the rocket's first pass goes behind the planet */}
      <Placed src="trail.png" w={512} h={64} at={behind(r.trail)} />
      <Placed src="rocket.png" w={ROCKET_W} h={ROCKET_H} at={behind(r.rocket)} />

      {/* planet and ring: one picture per frame until the ring is complete, then the last one holds */}
      <Img src={staticFile(`mark/m_${String(r.mark).padStart(3, "0")}.png`)} style={{ ...pin, width: MARK_W, height: MARK_H, transform: `${cam} scale(${1 / data.markScale})` }} />

      {/* lock-in: shockwave ring */}
      {r.shock && <Disc src="shock.png" size={1024} at={r.shock} />}

      {/* the rocket on its lap, then at rest on the logo */}
      <Placed src="trail.png" w={512} h={64} at={front(r.trail)} />
      <Placed src="rocket.png" w={ROCKET_W} h={ROCKET_H} at={front(r.rocket)} />

      {/* lock-in: sparks */}
      {r.sparks.map(([i, x, y, size, o]) => (
        <div key={i} style={{ ...pin, width: size, height: size, borderRadius: "50%", background: SPARK_COLOURS[i], opacity: o, transform: `translate(${x - size / 2}px, ${y - size / 2}px)` }} />
      ))}

      {/* wordmark: each letter rises inside its own clip box */}
      {LETTERS.map((l, i) => (
        <div key={i} style={{ ...pin, width: l.w, height: l.h, overflow: "hidden", transform: `${cam} translate(${l.x}px, ${l.y}px)` }}>
          <Img src={staticFile(`letter${i}.png`)} style={{ ...pin, width: l.w, height: l.h, transform: `translate(0px, ${r.letters[i]}px)` }} />
        </div>
      ))}

      {/* end card: navy wave, "Subscribe at", the web address on its own line, and the button */}
      <Img src={staticFile("wave.png")} style={{ ...pin, width: 2200, height: 480, transform: `translate(${r.wave[0]}px, ${r.wave[1]}px)` }} />
      <Img src={staticFile("sub.png")} style={{ ...pin, width: 600, height: 90, opacity: r.sub[2], transform: `translate(${r.sub[0]}px, ${r.sub[1]}px)` }} />
      <Img src={staticFile("url.png")} style={{ ...pin, width: 1300, height: 150, opacity: r.url[2], transform: `translate(${r.url[0]}px, ${r.url[1]}px)` }} />
      <Img src={staticFile("pill.png")} style={{ ...pin, width: 840, height: 260, opacity: r.pill[3], transform: `translate(${r.pill[0]}px, ${r.pill[1]}px) scale(${r.pill[2]}) translate(-420px, -130px)` }} />

      {/* film grain, shifted every frame */}
      <Img src={staticFile("grain.png")} style={{ ...pin, width: 2176, height: 1336, transform: `translate(${-r.grain[0]}px, ${-r.grain[1]}px)` }} />

      <Audio src={staticFile("music.wav")} />
    </AbsoluteFill>
  );
}

registerRoot(() => (
  <Composition id="planet-normal-outro" component={Outro} width={data.width} height={data.height} fps={data.fps} durationInFrames={data.frames} />
));
