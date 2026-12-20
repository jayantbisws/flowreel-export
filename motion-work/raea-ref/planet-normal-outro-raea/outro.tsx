/**
 * Planet Normal outro. 5.8 s = 174 frames at 30 fps, 1920x1080 (16:9).
 *
 * What happens: the planet lights up on the first music hit, the rocket swoops round its orbit drawing
 * the ring, the wordmark rises, the subscribe line fades in, and the rocket stays on the logo to the end.
 *
 * Where the numbers come from: timeline.json holds one row per frame (camera, planet, glow, rocket matrix,
 * wordmark offsets, subscribe line, grain shift). It is exported from the original film (../film.html) by
 * ../tools/bake.mjs, so this composition matches that film frame for frame. The layers in media/ are baked
 * from the brand's PN_Logo_Stacked_Full-Colour.png by the same script.
 */
import { AbsoluteFill, Audio, Composition, Img, registerRoot, staticFile, useCurrentFrame } from "raea";
import data from "./timeline.json";

const W = 1920;
const H = 1080;

type Row = {
  cam: number[]; z: number; planet: number[]; glow: number[]; haze: number;
  rocket: { m: number[]; o: number } | null;
  w1: number; w2: number; url: number[]; fade: number; grain: number[];
};
const ROWS = data.timeline as Row[];
const { W0, H0, SPLIT_Y, LINE_Y, S, markFrames, rocketSize } = data;

/** A layer pinned to the frame's top-left corner; everything is placed with its own transform. */
const layer = { position: "absolute", left: 0, top: 0, transformOrigin: "0 0" } as const;

/** A picture centred on (x, y) with radius r, used for the glow and the haze. */
function Disc({ src, x, y, r, opacity }: { src: string; x: number; y: number; r: number; opacity: number }) {
  return <Img src={staticFile(src)} style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity }} />;
}

/** One line of the wordmark rising inside its own clip box. */
function WordLine({ src, top, height, offset, cam }: { src: string; top: number; height: number; offset: number; cam: string }) {
  return (
    <div style={{ ...layer, width: W0, height, overflow: "hidden", transform: `${cam} translate(0px, ${top}px)` }}>
      <Img src={staticFile(src)} style={{ ...layer, width: W0, height, transform: `translate(0px, ${offset}px)` }} />
    </div>
  );
}

export default function Outro() {
  const f = Math.min(ROWS.length - 1, Math.max(0, useCurrentFrame()));
  const r = ROWS[f];
  const [s, tx, ty] = r.cam;
  const cam = `translate(${tx}px, ${ty}px) scale(${s})`;
  const [px, py, pr] = r.planet;
  const [gx, gy, gr, go] = r.glow;
  const mark = `mark/m_${String(Math.min(f, markFrames - 1)).padStart(3, "0")}.png`;

  return (
    <AbsoluteFill style={{ background: "#F5F1E6", overflow: "hidden" }}>
      <Img src={staticFile("bg.jpg")} style={{ ...layer, width: W, height: H }} />

      {/* soft colour behind the planet */}
      <Disc src="haze.png" x={px} y={py} r={pr * 3.4} opacity={r.haze} />
      <Disc src="glow.png" x={gx} y={gy} r={gr * (512 / 456)} opacity={go} />

      {/* cream disc under the planet so the ring's slot reads as paper, not glow */}
      <div style={{ position: "absolute", left: px - pr - 0.6, top: py - pr - 0.6, width: 2 * pr + 1.2, height: 2 * pr + 1.2, borderRadius: "50%", background: "#F7F4EA" }} />

      {/* planet and ring: one baked picture per frame until the ring is complete, then the last one holds */}
      <Img src={staticFile(mark)} style={{ ...layer, width: W0, height: SPLIT_Y, transform: cam }} />

      {/* the rocket, placed by its matrix; it stays on the logo after its lap */}
      {r.rocket && (
        <Img src={staticFile("rocket.png")} style={{ ...layer, width: rocketSize[0], height: rocketSize[1], opacity: r.rocket.o, transform: `matrix(${r.rocket.m.join(", ")})` }} />
      )}

      <WordLine src="word1.png" top={SPLIT_Y} height={LINE_Y - SPLIT_Y} offset={r.w1} cam={cam} />
      <WordLine src="word2.png" top={LINE_Y} height={H0 - LINE_Y} offset={r.w2} cam={cam} />

      {/* subscribe line, baked as a picture so no font is needed */}
      <Img src={staticFile("url.png")} style={{ ...layer, width: 700, height: 45, opacity: r.url[2], transform: `translate(${r.url[0]}px, ${r.url[1]}px) scale(${r.z}) translate(-350px, 0px)` }} />

      {/* fade up from paper at the start */}
      <AbsoluteFill style={{ background: "#F5F1E6", opacity: r.fade }} />

      {/* film grain, shifted every frame */}
      <Img src={staticFile("grain.png")} style={{ ...layer, width: 2176, height: 1336, transform: `translate(${-r.grain[0]}px, ${-r.grain[1]}px)` }} />

      <Audio src={staticFile("music.wav")} />
    </AbsoluteFill>
  );
}

registerRoot(() => (
  <Composition id="planet-normal-outro" component={Outro} width={W} height={H} fps={data.fps} durationInFrames={data.frames} />
));
