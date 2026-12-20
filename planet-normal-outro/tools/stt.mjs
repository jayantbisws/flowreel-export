import { pipeline } from '@huggingface/transformers';
import fs from 'node:fs';
const buf = fs.readFileSync(new URL('../audio/mono16k.f32', import.meta.url));
const audio = new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4);
const asr = await pipeline('automatic-speech-recognition', 'Xenova/whisper-base.en');
const out = await asr(audio.subarray(0, 16000 * 30), { return_timestamps: 'word', chunk_length_s: 30 });
for (const c of out.chunks) console.log(c.timestamp.map(x => x?.toFixed(2)).join('-'), c.text);
