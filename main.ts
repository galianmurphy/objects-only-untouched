// First to pass: JSONL object filter in Node 22.
// Reads the file named by argv[2], writes back, byte for byte, only
// the lines that parse as a single JSON object, each followed by \n.
import { readFileSync } from 'node:fs';

const data = readFileSync(process.argv[2]);
const kept: Buffer[] = [];
let start = 0;

function consider(end: number): void {
  const line = data.subarray(start, end);
  if (line.length === 0) return;
  let value: unknown;
  try {
    value = JSON.parse(line.toString('utf8'));
  } catch {
    return;
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    // Copy the original bytes untouched; never reformat a kept line.
    kept.push(Buffer.from(line), Buffer.from('\n'));
  }
}

for (let i = 0; i < data.length; i++) {
  if (data[i] === 10) {
    consider(i);
    start = i + 1;
  }
}
if (start < data.length) consider(data.length);

process.stdout.write(Buffer.concat(kept));
