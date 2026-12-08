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
  | "4a" | "4b" | "4c" | "4d" | "4e" | "4f" | "2b" | "5"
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
    dur: 17,
    vo: "If you guys run a service-based business, I can probably guess how you quote right now. It's a spreadsheet, or a Word template, or some generic software that's built for everyone. Maybe lately it's an AI chatbot. Whichever it is, you end up in the same place: one plain page that took way too long to get right.",
  },
  {
    id: "1b",
    chapter: "The quote you send now",
    dur: 5.5,
    vo: "And it looks like every other quote your customer got.",
  },
  {
    id: "1c",
    chapter: "Welcome to Quotie",
    dur: 21,
    vo: "Welcome to Quotie. We've spent nearly two years building a different way to quote. Your own business logic, built into an engine that generates a full proposal for every job. Your scope, your options, your pricing, your past work, your reviews, your terms. All of it yours, in under thirty seconds.",
  },
  {
    id: "3",
    chapter: "You fill in a form",
    dur: 13,
    vo: "So, here's what that looks like day to day. You or your team fill in a form. This is a simple example: a solar installer. A few questions on a phone, on site, then hit Create Quote.",
  },
  {
    id: "4a",
    chapter: "Your engine",
    dur: 7.5,
    vo: "Nothing here is previewed. Everything is truly dynamic. Your answers go straight into a custom engine built on your rules, and it does three things.",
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
    dur: 12,
    vo: "Two: text and images. Battery selected, so the backup circuit goes into the scope of works, with the battery's photo beside it. This, again, changes dynamically based on what battery is selected.",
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
    dur: 24,
    vo: "That simple solar example had three questions. A real build goes a lot further than that. This is what your custom quote form can look like. The size and the brand set the price. A steep roof or a long drive adds to it. One answer changes what gets asked next. And you can put up to four options on the one quote. That's why we call it an engine. It's all of your pricing logic, working together.",
  },
  {
    id: "2",
    chapter: "We build it",
    dur: 14,
    vo: "So how does this get built for you? Simple. You tell us how you'd price a job, send us a few quotes you've already done, from complex to simple, and we take it from there. Your form, your pricing logic, your wording, and all of your documents.",
  },
  {
    id: "2b",
    chapter: "We build it",
    dur: 16,
    vo: "And this is not a one-and-done solution. Because every business prices a bit differently, we build it, you review it, we adjust it, and we repeat that until it's right. Then you go live. And as your business evolves with new logic and new materials, we're with you the whole way.",
  },
  {
    id: "5",
    chapter: "Rules, not AI",
    dur: 15,
    vo: "Same answers in, same quote out, no matter who on your team fills in the form. This isn't AI. It can only do what your rules say. That's why the setup is real work, and it's why you can hit send without re-reading it every time.",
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
    dur: 8,
    vo: "Your clients get their own hosted page. You know the moment they open it, and they can accept and sign right there online.",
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
    vo: "Mark it won, and it becomes a job, with your playbook attached to it and a signed copy on file.",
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
    dur: 8,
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
    dur: 12,
    vo: "So in a nutshell, that's Quotie. We build it, you quote it. If you ever want to see it built around your business, just get into contact or schedule a demo below. Cheers.",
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
