/**
 * The explainer video's script and timing — the single source of truth.
 *
 * Each segment is one voiceover line plus how long its visuals hold (seconds).
 * Scene components read their timing from `T`, subtitles are cut from `vo`,
 * and the player reads `DURATION`. To retime the video (for example to a
 * recorded voiceover), change `dur` here and nothing else.
 *
 * `dur` was set from the spoken length of each line at a natural pace plus a
 * short breath. Once a voiceover has been generated
 * (scripts/generate-voiceover.mjs → voiceover.json) each segment instead runs
 * for as long as its clip plus a breath, but never shorter than its visuals
 * need (`dur - VISUAL_SLACK`).
 */

import voiceover from "./voiceover.json";

type Clip = {
  src: string;
  dur: number;
  /** What was actually said, when the clip is a recording (may differ from `vo`). */
  text?: string;
  /** Subtitle cues timed to the spoken words, relative to the start of the clip. */
  cues?: { at: number; end: number; text: string }[];
};
const CLIPS = voiceover.clips as Partial<Record<string, Clip>>;

/** Optional music bed that loops quietly under the whole video. */
export const MUSIC = ((voiceover as { music?: { src: string; dur: number } }).music ?? null) as {
  src: string;
  dur: number;
} | null;

/** Silence before a line starts and after it ends, in seconds. */
export const VO_LEAD = 0.3;
const VO_TAIL = 0.6;
/** Every scene's animation finishes at least this long before its `dur`. */
const VISUAL_SLACK = 1.5;

export type SegmentId =
  | "1a" | "1b" | "1c" | "2" | "3"
  | "4a" | "4b" | "4c" | "4d" | "4e" | "4f" | "5"
  | "6a" | "6b" | "6c" | "6d" | "6e" | "6f" | "6g" | "6h" | "7";

type SegmentDef = {
  id: SegmentId;
  /** Chapter shown in the scrub bar and the top-left eyebrow. */
  chapter: string;
  dur: number;
  vo: string;
};

const SEGMENTS: SegmentDef[] = [
  {
    id: "1a",
    chapter: "The quote you send now",
    dur: 27,
    vo: "If you run a service-based business, you probably quote in one of these ways. A spreadsheet you've reused from other jobs. A document template, where you go back, fill everything in by hand, and check it all again. Quoting software that's a bit generic, and was never built around your business. Or lately, an AI chatbot, which gives you an okay-looking quote with numbers you can't trust. Whichever it is, what goes out is one plain page that you've fiddled with for far too long.",
  },
  {
    id: "1b",
    chapter: "The quote you send now",
    dur: 5.5,
    vo: "And after all that time, it looks like every other quote your customer got.",
  },
  {
    id: "1c",
    chapter: "Welcome to Quotie",
    dur: 21,
    vo: "Welcome to Quotie. We've spent nearly two years building a different way to quote. Your own business logic, built into an engine that generates a full proposal for every job. Your scope, your options, your pricing, your past work, your reviews, your terms. All of it yours, in under thirty seconds.",
  },
  {
    id: "2",
    chapter: "We build it",
    dur: 13,
    vo: "Here's how it works. You tell us how you price a job and send us some quotes you've already done. We take it from there: your form, your pricing logic, your wording and all of your documents.",
  },
  {
    id: "3",
    chapter: "You fill in a form",
    dur: 13,
    vo: "After that, you or your team fill in a form. Here's a simple example: a solar installer, a few questions, on a phone, on site. Then hit Create Quote.",
  },
  {
    id: "4a",
    chapter: "Your engine",
    dur: 7.5,
    vo: "Nothing is previewed. Your answers go straight into a custom engine built on your rules, and it does three things.",
  },
  {
    id: "4b",
    chapter: "Your engine",
    dur: 10,
    vo: "One: calculations. Double storey, so labour moves to the two-storey rate, and access equipment goes in, like EWP hire and edge protection.",
  },
  {
    id: "4c",
    chapter: "Your engine",
    dur: 8,
    vo: "Two: text. Battery selected, so the backup circuit goes into the scope of works.",
  },
  {
    id: "4d",
    chapter: "Your engine",
    dur: 10,
    vo: "Three: pages. Battery quoted, so the battery's spec and warranty pages go in. No battery, no battery pages.",
  },
  {
    id: "4e",
    chapter: "Your engine",
    dur: 5.5,
    vo: "And a fully fleshed-out, multi-page proposal comes back.",
  },
  {
    id: "4f",
    chapter: "Your engine",
    dur: 18.5,
    vo: "That example had three fields and three rules. A real build goes a lot further: price matrices, sections that repeat for every room, rules that depend on other rules, up to four options on one quote. However you actually price a job, that's what we build.",
  },
  {
    id: "5",
    chapter: "Rules, not AI",
    dur: 15,
    vo: "Same answers in, same quote out, no matter who on your team fills in the form. It isn't AI. It can only do what your rules say. That's why the setup is real work, and it's why you can hit send without re-reading every line.",
  },
  {
    id: "6a",
    chapter: "After the quote",
    dur: 6.5,
    vo: "Then there's everything after the quote. Send it straight from your own Gmail or Outlook.",
  },
  {
    id: "6b",
    chapter: "After the quote",
    dur: 8.5,
    vo: "Your client gets their own hosted page. You know the moment they open it, and they can accept and sign right there online.",
  },
  {
    id: "6c",
    chapter: "After the quote",
    dur: 10.5,
    vo: "Your pipeline keeps itself up to date. A new lead, a booked site visit, a sent quote, a signature: each one moves the card for you.",
  },
  {
    id: "6d",
    chapter: "After the quote",
    dur: 8,
    vo: "Mark it won and it becomes a job, with your playbook attached and the signed copy on file.",
  },
  {
    id: "6e",
    chapter: "After the quote",
    dur: 10,
    vo: "From there it goes onto the schedule. Who's on which job, which day, morning, midday or afternoon, with a warning if someone's double-booked.",
  },
  {
    id: "6f",
    chapter: "After the quote",
    dur: 9.5,
    vo: "Follow-ups, callback leads, site visits, calendar and automations are all in there too.",
  },
  {
    id: "6g",
    chapter: "After the quote",
    dur: 8,
    vo: "Prices change? Update them yourself. Anything that changes the logic or the wording comes through our team.",
  },
  {
    id: "6h",
    chapter: "After the quote",
    dur: 6.5,
    vo: "Quotie is the CRM. The one thing it doesn't do is calling and texting.",
  },
  {
    id: "7",
    chapter: "We build it. You quote.",
    dur: 6,
    vo: "We build it. You quote. Schedule a demo.",
  },
];

export type Segment = SegmentDef & { start: number; end: number; clip: Clip | null };

let cursor = 0;
export const TIMELINE: Segment[] = SEGMENTS.map((s) => {
  const clip = CLIPS[s.id] ?? null;
  const dur = clip
    ? Math.max(s.dur - VISUAL_SLACK, VO_LEAD + clip.dur + VO_TAIL)
    : s.dur;
  const seg = { ...s, dur, clip, start: cursor, end: cursor + dur };
  cursor += dur;
  return seg;
});

export const HAS_VOICEOVER = TIMELINE.some((s) => s.clip);
export const HAS_SOUND = HAS_VOICEOVER || Boolean(MUSIC);

export const DURATION = cursor;

/** Timing of every segment by id: T["4b"].start, T["4b"].end, T["4b"].dur */
export const T = Object.fromEntries(TIMELINE.map((s) => [s.id, s])) as Record<
  SegmentId,
  Segment
>;

export function segmentAt(t: number): Segment {
  return TIMELINE.find((s) => t < s.end) ?? TIMELINE[TIMELINE.length - 1];
}

/** Chapters for the scrub bar: runs of segments sharing a chapter title. */
export const CHAPTERS = TIMELINE.reduce<{ title: string; start: number; end: number }[]>(
  (acc, s) => {
    const last = acc[acc.length - 1];
    if (last && last.title === s.chapter) last.end = s.end;
    else acc.push({ title: s.chapter, start: s.start, end: s.end });
    return acc;
  },
  [],
);

/* ------------------------------ Subtitles ------------------------------ */

export type Cue = { start: number; end: number; text: string };

const MAX_CUE_CHARS = 78;

/**
 * Break a line into subtitle-sized chunks. Short sentences that fit together
 * share a cue; a long sentence is split into even parts, at a comma or colon
 * where one is near the split point, so no cue is left with a stray word.
 */
function chunk(vo: string): string[] {
  const out: string[] = [];
  for (const raw of vo.match(/[^.?!]+[.?!]+/g) ?? [vo]) {
    const sentence = raw.trim();
    const prev = out[out.length - 1];
    if (prev && prev.length + sentence.length + 1 <= MAX_CUE_CHARS * 0.75) {
      out[out.length - 1] = `${prev} ${sentence}`;
      continue;
    }
    const parts = Math.ceil(sentence.length / MAX_CUE_CHARS);
    let rest = sentence;
    for (let left = parts; left > 1; left--) {
      const target = Math.round(rest.length / left);
      const spaces = [...rest.matchAll(/ /g)].map((m) => m.index);
      const clause = spaces.filter((i) => /[,:]/.test(rest[i - 1]));
      const nearest = (list: number[]) =>
        list.reduce((best, i) => (Math.abs(i - target) < Math.abs(best - target) ? i : best), list[0] ?? -1);
      let cut = nearest(clause);
      if (cut < 0 || Math.abs(cut - target) > target * 0.35) cut = nearest(spaces);
      if (cut < 0) break;
      out.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
  }
  return out;
}

/**
 * Subtitle cues. Each segment's line is spread across the spoken part of the
 * segment in proportion to length. Once a real voiceover exists these should
 * be nudged to the recording.
 */
export const CUES: Cue[] = TIMELINE.flatMap((s) => {
  if (s.clip?.cues?.length) {
    const base = s.start + VO_LEAD;
    return s.clip.cues.map((c) => ({ start: base + c.at, end: base + c.end + 0.25, text: c.text }));
  }
  const parts = chunk(s.vo);
  const lead = s.clip ? VO_LEAD : 0.25;
  const tail = Math.min(1, s.dur * 0.12);
  // With a voiceover the cues cover exactly the spoken clip.
  const span = s.clip ? s.clip.dur : s.dur - lead - tail;
  const total = parts.reduce((n, p) => n + p.length, 0);
  let at = s.start + lead;
  return parts.map((text) => {
    const len = (text.length / total) * span;
    const cue = { start: at, end: at + len, text };
    at += len;
    return cue;
  });
});

export function cueAt(t: number): Cue | null {
  return CUES.find((c) => t >= c.start && t < c.end) ?? null;
}

export function formatTime(t: number): string {
  const s = Math.max(0, Math.floor(t));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
