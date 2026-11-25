#!/usr/bin/env node
/**
 * Generates the explainer video's voiceover with ElevenLabs — one clip per
 * line of src/components/vsl/script.ts — and records each clip's length in
 * src/components/vsl/voiceover.json so the video retimes itself to the voice.
 *
 * Needs ELEVENLABS_API_KEY in .env.local (never commit it).
 *
 *   node scripts/generate-voiceover.mjs --list-voices
 *   node scripts/generate-voiceover.mjs --sample <voiceId>[,<voiceId>...]   # opening line only, to compare voices
 *   node scripts/generate-voiceover.mjs --voice <voiceId>                   # every line
 *   node scripts/generate-voiceover.mjs --voice <voiceId> --only 4b,6c      # redo some lines
 *
 * Optional: --model <id> (default eleven_multilingual_v2), --speed <0.7–1.2>,
 * --stability <0–1> (lower = more expressive, default 0.5), --style <0–1> (higher = more
 * performance, default 0), --label <name> (suffix for --sample files, to compare settings).
 * Uses credits on your ElevenLabs plan: roughly one per character.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = join(ROOT, "src/components/vsl/script.ts");
const MANIFEST = join(ROOT, "src/components/vsl/voiceover.json");
const OUT_DIR = join(ROOT, "public/vsl/vo");
const SAMPLE_DIR = join(ROOT, "public/vsl/vo/samples");
const API = "https://api.elevenlabs.io";
const BITRATE = 128_000; // mp3_44100_128 is constant bitrate, so length = bytes × 8 / bitrate

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) return undefined;
  const next = process.argv[i + 1];
  return next && !next.startsWith("--") ? next : true;
}

function apiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  const env = join(ROOT, ".env.local");
  if (existsSync(env)) {
    const m = readFileSync(env, "utf8").match(/^ELEVENLABS_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?\s*$/m);
    if (m) return m[1].trim();
  }
  console.error("No ELEVENLABS_API_KEY found. Add it to .env.local:\n  ELEVENLABS_API_KEY=your-key");
  process.exit(1);
}

/** The voiceover lines, read straight from script.ts so there is one copy of the words. */
function lines() {
  const src = readFileSync(SCRIPT, "utf8");
  const out = [];
  for (const m of src.matchAll(/id:\s*"([^"]+)",[\s\S]*?vo:\s*"((?:[^"\\]|\\.)*)"/g)) {
    out.push({ id: m[1], text: m[2].replace(/\\"/g, '"') });
  }
  if (out.length === 0) throw new Error("Couldn't read any voiceover lines from script.ts");
  return out;
}

async function call(path, init = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { "xi-api-key": apiKey(), ...(init.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`ElevenLabs ${res.status} on ${path.split("?")[0]}: ${body.slice(0, 400)}`);
  }
  return res;
}

async function speak({ voice, text, previous, next, model, speed, stability = 0.5, style = 0 }) {
  const res = await call(`/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({
      text,
      model_id: model,
      // Neighbouring lines keep the delivery continuous across clips.
      previous_text: previous,
      next_text: next,
      voice_settings: {
        stability,
        similarity_boost: 0.75,
        style,
        use_speaker_boost: true,
        ...(speed ? { speed } : {}),
      },
    }),
  });
  return Buffer.from(await res.arrayBuffer());
}

const seconds = (buf) => Math.round(((buf.length * 8) / BITRATE) * 100) / 100;

async function listVoices() {
  const res = await call("/v1/voices");
  const { voices } = await res.json();
  for (const v of voices) {
    const l = v.labels ?? {};
    console.log(
      [v.voice_id, v.name, l.accent, l.gender, l.age, l.description ?? l.descriptive, l.use_case]
        .filter(Boolean)
        .join("  ·  "),
    );
  }
  console.log(`\n${voices.length} voices on this account. Add more from the ElevenLabs Voice Library, then re-run.`);
}

async function main() {
  const model = typeof arg("model") === "string" ? arg("model") : "eleven_multilingual_v2";
  const speed = typeof arg("speed") === "string" ? Number(arg("speed")) : undefined;
  const stability = typeof arg("stability") === "string" ? Number(arg("stability")) : undefined;
  const style = typeof arg("style") === "string" ? Number(arg("style")) : undefined;
  const label = typeof arg("label") === "string" ? `-${arg("label")}` : "";
  const all = lines();

  if (arg("list-voices")) return listVoices();

  const sample = arg("sample");
  if (typeof sample === "string") {
    mkdirSync(SAMPLE_DIR, { recursive: true });
    for (const voice of sample.split(",")) {
      const buf = await speak({ voice, text: all[0].text, next: all[1].text, model, speed, stability, style });
      const file = join(SAMPLE_DIR, `${voice}${label}.mp3`);
      writeFileSync(file, buf);
      console.log(`${voice}: ${seconds(buf)}s → ${file}`);
    }
    return;
  }

  const voice = arg("voice");
  if (typeof voice !== "string") {
    console.error("Say which voice: --voice <voiceId>  (find ids with --list-voices)");
    process.exit(1);
  }

  const only = typeof arg("only") === "string" ? new Set(arg("only").split(",")) : null;
  const manifest = existsSync(MANIFEST)
    ? JSON.parse(readFileSync(MANIFEST, "utf8"))
    : { voice: null, model: null, clips: {} };
  if (!only) manifest.clips = {};
  mkdirSync(OUT_DIR, { recursive: true });

  let chars = 0;
  for (let i = 0; i < all.length; i++) {
    const line = all[i];
    if (only && !only.has(line.id)) continue;
    const buf = await speak({
      voice,
      text: line.text,
      previous: all[i - 1]?.text,
      next: all[i + 1]?.text,
      model,
      speed,
      stability,
      style,
    });
    writeFileSync(join(OUT_DIR, `${line.id}.mp3`), buf);
    // `v` busts the browser cache when a line is regenerated.
    manifest.clips[line.id] = { src: `/vsl/vo/${line.id}.mp3?v=${Date.now().toString(36)}`, dur: seconds(buf) };
    chars += line.text.length;
    console.log(`${line.id.padEnd(3)} ${String(seconds(buf)).padStart(6)}s  ${line.text.slice(0, 60)}…`);
  }

  manifest.voice = voice;
  manifest.model = model;
  manifest.settings = { stability: stability ?? 0.5, style: style ?? 0, speed: speed ?? 1 };
  writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  const total = Object.values(manifest.clips).reduce((n, c) => n + c.dur, 0);
  console.log(`\nDone. ${chars} characters sent. Spoken length ${total.toFixed(1)}s across ${Object.keys(manifest.clips).length} clips.`);
  console.log("The video now retimes to these clips. Watch it back and adjust `dur` in script.ts if a scene feels rushed.");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
