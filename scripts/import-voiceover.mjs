#!/usr/bin/env node
/**
 * Turns a recorded voiceover take into per-line clips for the explainer video.
 * macOS only (uses `afconvert`). Needs ELEVENLABS_API_KEY in .env.local for
 * the transcription step.
 *
 * 1. Transcribe a take, with a start/end time for every word:
 *      node scripts/import-voiceover.mjs transcribe recordings/voiceover-take1.m4a
 *    → recordings/voiceover-take1.words.json, and a timed transcript printed
 *      phrase by phrase.
 *
 * 2. Write a cuts file saying which stretch of which take is each script line
 *    (src/components/vsl/voiceover/cuts.json), then cut:
 *      node scripts/import-voiceover.mjs cut recordings/cuts.json
 *    → public/vsl/vo/<id>.m4a and src/components/vsl/voiceover.json, with
 *      subtitles timed to the spoken words. The video retimes itself.
 *
 * 3. Add a music bed (optional):
 *      node scripts/import-voiceover.mjs music <track.mp3> [gain]
 *    → public/vsl/music.m4a at a low level (default gain 0.017, about 18 dB under the voice). The quiet level
 *      is baked into the file because phones ignore volume set from a web page.
 *
 * A cut is { "id": "4b", "take": "recordings/voiceover-take1.m4a", "from": 61.2, "to": 68.9 }.
 * The file is { "fixes": { "labor": "labour" }, "cuts": [ ... ] }; fixes correct the
 * transcript's spelling in the subtitles.
 * Lines can come from different takes, so a single line can be re-recorded
 * and swapped in without touching the rest.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST = join(ROOT, "src/components/vsl/voiceover.json");
const OUT_DIR = join(ROOT, "public/vsl/vo");
const RATE = 44100;
const PAD_BEFORE = 0.08;
const PAD_AFTER = 0.18;
const MAX_CUE = 78;

function apiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  const env = join(ROOT, ".env.local");
  if (existsSync(env)) {
    const m = readFileSync(env, "utf8").match(/^ELEVENLABS_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?\s*$/m);
    if (m) return m[1].trim();
  }
  console.error("No ELEVENLABS_API_KEY found in .env.local");
  process.exit(1);
}

const wordsPath = (take) => take.replace(/\.[^.]+$/, ".words.json");

/* ------------------------------ transcribe ------------------------------ */

async function transcribe(take) {
  const file = resolve(ROOT, take);
  const form = new FormData();
  form.append("model_id", "scribe_v1");
  form.append("language_code", "en");
  form.append("tag_audio_events", "false");
  form.append("file", new Blob([readFileSync(file)]), basename(file));
  const res = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
    method: "POST",
    headers: { "xi-api-key": apiKey() },
    body: form,
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 400)}`);
  const data = await res.json();
  const words = (data.words ?? [])
    .filter((w) => w.type === "word")
    .map((w) => ({ text: w.text, start: w.start, end: w.end }));
  writeFileSync(wordsPath(file), `${JSON.stringify(words)}\n`);

  // Print phrase by phrase: a new line at each pause or sentence end.
  let line = [];
  const flush = () => {
    if (!line.length) return;
    console.log(
      `${line[0].start.toFixed(2).padStart(7)} – ${line[line.length - 1].end.toFixed(2).padStart(7)}  ${line.map((w) => w.text).join(" ")}`,
    );
    line = [];
  };
  words.forEach((w, i) => {
    line.push(w);
    const next = words[i + 1];
    if (!next || next.start - w.end > 0.45 || /[.?!]$/.test(w.text)) flush();
  });
  console.log(`\n${words.length} words → ${wordsPath(take)}`);
}

/* --------------------------------- cut --------------------------------- */

function decode(take) {
  const wav = join(tmpdir(), `vsl-${basename(take)}-${process.pid}.wav`);
  execFileSync("afconvert", ["-f", "WAVE", "-d", `LEI16@${RATE}`, "-c", "1", resolve(ROOT, take), wav]);
  const buf = readFileSync(wav);
  rmSync(wav);
  // Find the PCM data chunk.
  let at = 12;
  while (at < buf.length - 8) {
    const id = buf.toString("ascii", at, at + 4);
    const size = buf.readUInt32LE(at + 4);
    if (id === "data") return buf.subarray(at + 8, at + 8 + size);
    at += 8 + size + (size % 2);
  }
  throw new Error(`No audio data found in ${take}`);
}

function wavFile(pcm) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

const VOICE_TARGET_DB = -26.5; // speech level every clip is brought to, so clips match
/** One biquad filter pass (RBJ cookbook coefficients) over float samples. */
function biquad(x, { b0, b1, b2, a1, a2 }) {
  const y = new Float64Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v;
    y[i] = v;
  }
  return y;
}
const highPass = (f, q) => {
  const w = (2 * Math.PI * f) / RATE, al = Math.sin(w) / (2 * q), c = Math.cos(w), a0 = 1 + al;
  return { b0: (1 + c) / 2 / a0, b1: -(1 + c) / a0, b2: (1 + c) / 2 / a0, a1: (-2 * c) / a0, a2: (1 - al) / a0 };
};
const highShelf = (f, dB, q) => {
  const A = 10 ** (dB / 40), w = (2 * Math.PI * f) / RATE, c = Math.cos(w);
  const al = Math.sin(w) / (2 * q), r = 2 * Math.sqrt(A) * al, a0 = A + 1 - (A - 1) * c + r;
  return {
    b0: (A * (A + 1 + (A - 1) * c + r)) / a0,
    b1: (-2 * A * (A - 1 + (A + 1) * c)) / a0,
    b2: (A * (A + 1 + (A - 1) * c - r)) / a0,
    a1: (2 * (A - 1 - (A + 1) * c)) / a0,
    a2: (A + 1 - (A - 1) * c - r) / a0,
  };
};

/**
 * How loud a clip sounds, not just how big its waveform is: the samples are weighted
 * the way the ear hears them (rumble cut, presence lifted, as in broadcast loudness
 * metering) and only the spoken 50ms frames count. A take recorded further from the
 * mic has less presence, so plain RMS rates it louder than it sounds.
 */
const rmsOf = (pcm) => {
  const n = Math.floor(pcm.length / 2);
  let x = new Float64Array(n);
  for (let i = 0; i < n; i++) x[i] = pcm.readInt16LE(i * 2);
  x = biquad(biquad(x, highShelf(1680, 4, 0.707)), highPass(60, 0.5));
  const W = Math.floor(RATE * 0.05);
  const frames = [];
  for (let k = 0; k + W <= n; k += W) {
    let sum = 0;
    for (let j = 0; j < W; j++) sum += x[k + j] ** 2;
    frames.push(sum / W);
  }
  if (frames.length === 0) return 1;
  // Gate relative to the typical loud frame, so one spike doesn't set the bar.
  const sorted = [...frames].sort((p, q) => p - q);
  const gate = sorted[Math.floor(sorted.length * 0.9)] / 100;
  const spoken = frames.filter((f) => f >= gate);
  return Math.sqrt(spoken.reduce((p, f) => p + f, 0) / spoken.length);
};

/** Apply gain with a soft ceiling, so louder peaks round off instead of clipping. */
function level(pcm, gain) {
  const out = Buffer.alloc(pcm.length);
  const ceiling = 0.92;
  for (let i = 0; i < pcm.length - 1; i += 2) {
    const x = (pcm.readInt16LE(i) / 32768) * gain;
    out.writeInt16LE(Math.round(Math.tanh(x / ceiling) * ceiling * 32767), i);
  }
  return out;
}

/** Short fades so a cut never clicks. */
function fade(pcm) {
  const n = Math.min(Math.floor(RATE * 0.02), Math.floor(pcm.length / 4));
  const out = Buffer.from(pcm);
  for (let i = 0; i < n; i++) {
    const g = i / n;
    out.writeInt16LE(Math.round(out.readInt16LE(i * 2) * g), i * 2);
    const j = out.length - 2 - i * 2;
    out.writeInt16LE(Math.round(out.readInt16LE(j) * g), j);
  }
  return out;
}

/** Subtitle cues from the spoken words, relative to the start of the clip. */
function cues(words, offset) {
  const text = (ws) => ws.map((w) => w.text).join(" ");
  // 1. Sentences: split at full stops and at clear pauses.
  const sentences = [];
  let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    if (!next || /[.?!]$/.test(w.text) || next.start - w.end > 0.6) {
      sentences.push(cur);
      cur = [];
    }
  });
  // 2. A very short sentence joins the next one when both fit on a cue.
  const merged = [];
  for (const sen of sentences) {
    const prev = merged[merged.length - 1];
    if (prev && text(prev).length < 24 && text(prev).length + 1 + text(sen).length <= MAX_CUE) prev.push(...sen);
    else merged.push([...sen]);
  }
  // 3. A long sentence splits into even parts, at a comma or colon when one is near the even point.
  const parts = [];
  const split = (ws) => {
    const total = text(ws).length;
    if (total <= MAX_CUE + 12 || ws.length < 2) return parts.push(ws);
    const n = Math.ceil(total / MAX_CUE);
    const ideal = total / n;
    let best = 1;
    let bestScore = Infinity;
    for (let i = 1; i < ws.length; i++) {
      const at = text(ws.slice(0, i)).length;
      const score = Math.abs(at - ideal) - (/[,:;]$/.test(ws[i - 1].text) ? 14 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = i;
      }
    }
    parts.push(ws.slice(0, best));
    split(ws.slice(best));
  };
  merged.forEach(split);
  const out = parts.map((ws) => ({
    at: Math.max(0, +(ws[0].start - offset).toFixed(2)),
    end: +(ws[ws.length - 1].end - offset).toFixed(2),
    text: text(ws),
  }));
  // Each cue stays up until the next one starts.
  out.forEach((c, i) => {
    if (out[i + 1]) c.end = out[i + 1].at;
  });
  return out;
}

function cut(cutsFile) {
  const parsed = JSON.parse(readFileSync(resolve(ROOT, cutsFile), "utf8"));
  const cuts = Array.isArray(parsed) ? parsed : parsed.cuts;
  // Spelling fixes for the transcript, e.g. { "Quoti.": "Quotie.", "labor": "labour" }
  const fixes = Array.isArray(parsed) ? {} : (parsed.fixes ?? {});
  const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : { clips: {} };
  manifest.voice = "recorded";
  manifest.model = null;
  delete manifest.settings;
  mkdirSync(OUT_DIR, { recursive: true });
  const pcmCache = new Map();
  const wordCache = new Map();

  // One gain per clip, from the level of its spoken parts, so clips cut from
  // different takes (or quieter stretches of one take) all sit at the same volume.
  const gainFor = (pcm) => (32768 * 10 ** (VOICE_TARGET_DB / 20)) / Math.max(1, rmsOf(pcm));

  for (const c of cuts) {
    if (!pcmCache.has(c.take)) {
      pcmCache.set(c.take, decode(c.take));
      const wp = wordsPath(resolve(ROOT, c.take));
      const raw = existsSync(wp) ? JSON.parse(readFileSync(wp, "utf8")) : [];
      wordCache.set(c.take, raw.map((w) => ({ ...w, text: fixes[w.text] ?? w.text })));
    }
    const pcm = pcmCache.get(c.take);
    const from = Math.max(0, c.from - PAD_BEFORE);
    const to = Math.min(pcm.length / 2 / RATE, c.to + PAD_AFTER);
    const raw = pcm.subarray(Math.floor(from * RATE) * 2, Math.floor(to * RATE) * 2);
    // "boost" (dB) nudges one clip by ear when the automatic level still sounds off.
    const slice = fade(level(raw, gainFor(raw) * 10 ** ((c.boost ?? 0) / 20)));

    const wav = join(tmpdir(), `vsl-${c.id}-${process.pid}.wav`);
    writeFileSync(wav, wavFile(slice));
    const out = join(OUT_DIR, `${c.id}.m4a`);
    execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "128000", wav, out]);
    rmSync(wav);

    // A cut can carry its own "fixes" for words that are only wrong in this line.
    const words = wordCache
      .get(c.take)
      .filter((w) => w.start >= c.from - 0.05 && w.end <= c.to + 0.05)
      .map((w) => ({ ...w, text: c.fixes?.[w.text] ?? w.text }));
    const dur = +(to - from).toFixed(2);
    // A cut can start mid-sentence in the take; the line still starts with a capital.
    if (words[0]) words[0] = { ...words[0], text: words[0].text[0].toUpperCase() + words[0].text.slice(1) };
    manifest.clips[c.id] = {
      src: `/vsl/vo/${c.id}.m4a?v=${Date.now().toString(36)}`,
      dur,
      text: c.text ?? words.map((w) => w.text).join(" "),
      cues: cues(words, from),
    };
    console.log(`${c.id.padEnd(3)} ${String(dur).padStart(6)}s  ${manifest.clips[c.id].text.slice(0, 70)}`);
  }

  writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  const total = Object.values(manifest.clips).reduce((n, c) => n + c.dur, 0);
  console.log(`\n${Object.keys(manifest.clips).length} clips, ${total.toFixed(1)}s of voice.`);
}

function music(track, gain = 0.017) {
  const pcm = Buffer.from(decode(track));
  for (let i = 0; i < pcm.length - 1; i += 2) {
    pcm.writeInt16LE(Math.round(pcm.readInt16LE(i) * gain), i);
  }
  const wav = join(tmpdir(), `vsl-music-${process.pid}.wav`);
  writeFileSync(wav, wavFile(pcm));
  mkdirSync(dirname(OUT_DIR), { recursive: true });
  const out = join(dirname(OUT_DIR), "music.m4a");
  execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "96000", wav, out]);
  rmSync(wav);
  const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : { clips: {} };
  const dur = +(pcm.length / 2 / RATE).toFixed(2);
  manifest.music = { src: `/vsl/music.m4a?v=${Date.now().toString(36)}`, dur, source: basename(track), gain };
  writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Music bed: ${dur}s at gain ${gain} → ${out}`);
}

const [cmd, target, extra] = process.argv.slice(2);
try {
  if (cmd === "transcribe" && target) await transcribe(target);
  else if (cmd === "cut" && target) cut(target);
  else if (cmd === "music" && target) music(target, extra ? Number(extra) : undefined);
  else {
    console.error("Usage:\n  node scripts/import-voiceover.mjs transcribe <take.m4a>\n  node scripts/import-voiceover.mjs cut <cuts.json>\n  node scripts/import-voiceover.mjs music <track.mp3> [gain]");
    process.exit(1);
  }
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
