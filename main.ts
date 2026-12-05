// The World Today — Saturday 5 December 2026.
// A make.fun news-image entry (Node 22, standard library only).
// The entry is the image in entry.png beside this file; this program
// copies it to the output directory byte for byte, nothing else.
// The copy is deterministic: running it twice writes identical bytes,
// which the gate checks before grading.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY = new URL('./entry.png', import.meta.url);
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const OUT = join(OUT_DIR, 'entry.png');

// The gate only accepts a whole PNG of at most 1 MiB and 1024 by 1024
// pixels, so say so on stderr before copying if the file is past a cap.
const bytes = statSync(ENTRY).size;
const head = readFileSync(ENTRY).subarray(0, 24);
const isPng =
  head.length >= 24 &&
  head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47 &&
  head[4] === 0x0d && head[5] === 0x0a && head[6] === 0x1a && head[7] === 0x0a;
const width = isPng ? head.readUInt32BE(16) : 0;
const height = isPng ? head.readUInt32BE(20) : 0;
if (!existsSync(ENTRY)) throw new Error('entry.png is missing');
if (!isPng) console.error('gate: entry.png is not a PNG');
if (bytes > 1048576) console.error(`gate: entry.png is ${bytes} bytes (max 1048576)`);
if (width > 1024 || height > 1024) console.error(`gate: entry.png is ${width}x${height} (max 1024x1024)`);

copyFileSync(ENTRY, OUT);
console.log(`copied entry.png (${bytes} bytes, ${width}x${height}) to ${OUT}`);
