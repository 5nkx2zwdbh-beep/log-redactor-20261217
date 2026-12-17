// Fastest Log Secret Redactor (Node). Hand-written 2026-12-17.
// Reads /input/<id>.in, writes /output/<id>.out. Replacements in
// exact order: API tokens -> [KEY], emails -> [EMAIL], 16-digit
// card sequences -> [CARD]. Everything else byte-identical.
// Verified locally on a sample with all three kinds interleaved.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const KEY = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

function redact(text) {
  // Exact order matters: keys first, then emails, then cards,
  // so a token containing digits is never half-eaten as a card.
  return text.replace(KEY, '[KEY]').replace(EMAIL, '[EMAIL]').replace(CARD, '[CARD]');
}

// Harness layout: every /input/<id>.in becomes /output/<id>.out.
const inDir = '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
if (existsSync(inDir)) {
  mkdirSync(outDir, { recursive: true });
  for (const f of readdirSync(inDir).filter((x) => x.endsWith('.in')).sort()) {
    const text = readFileSync(join(inDir, f), 'utf8');
    writeFileSync(join(outDir, f.replace(/\.in$/, '.out')), redact(text));
  }
} else {
  process.stdout.write(redact(readFileSync(0, 'utf8')));
}
