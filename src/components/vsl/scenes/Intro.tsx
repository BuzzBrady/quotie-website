import { T } from "../script";
import { Appear, Mono, glide, hold, lerp, ramp, stagger } from "../anim";
import { PAGE_H, PAGE_W, PROPOSAL_PAGES, PlainQuote } from "../ProposalPages";

/* 1a · 1b — the quote most businesses send now */

const SHEET_ROWS = [
  ["10kW system", "1", "9,990", "9,990"],
  ["Install labour", "1", "1,800", "1,800"],
  ["Battery 10kWh", "1", "8,200", "8,200"],
  ["Backup circuit", "1", "650", "650"],
  ["Travel", "", "", "?"],
  ["Margin", "", "", "=SUM(D2:D6)*"],
];

function Spreadsheet({ l }: { l: number }) {
  return (
    <div className="w-[560px] overflow-hidden rounded-md bg-white text-[13px] text-[#222] shadow-[0_24px_50px_-24px_rgba(11,22,38,0.4)] ring-1 ring-black/10">
      <div className="flex items-center gap-2 bg-[#1d6f42] px-3 py-2 text-[12px] font-semibold text-white">
        <span className="h-2.5 w-2.5 rounded-sm bg-white/80" />
        quotes_FINAL_v7.xlsx
        <span className="ml-auto font-normal text-white/70">Copy of last month&apos;s job</span>
      </div>
      <div className="grid grid-cols-[34px_1.6fr_0.5fr_0.8fr_1fr] bg-[#f3f3f3] text-center text-[11px] text-[#777]">
        {["", "A", "B", "C", "D"].map((c) => (
          <div key={c} className="border-b border-r border-[#d9d9d9] py-1">
            {c}
          </div>
        ))}
      </div>
      {SHEET_ROWS.map((row, i) => {
        const shown = stagger(l, 0.6, 0.3, i, 0.25);
        const active = shown > 0 && stagger(l, 0.6, 0.3, i + 1, 0.25) === 0;
        return (
          <div
            key={i}
            className="grid grid-cols-[34px_1.6fr_0.5fr_0.8fr_1fr]"
            style={{ outline: active ? "2px dashed #1d6f42" : "none", outlineOffset: -2 }}
          >
            <div className="border-b border-r border-[#d9d9d9] bg-[#f3f3f3] py-[7px] text-center text-[11px] text-[#777]">
              {i + 2}
            </div>
            {row.map((cell, c) => (
              <div
                key={c}
                className={`border-b border-r border-[#e4e4e4] px-2 py-[7px] ${c > 0 ? "text-right tnum" : ""}`}
                style={{ opacity: shown }}
              >
                {cell}
              </div>
            ))}
          </div>
        );
      })}
      <div className="h-8 bg-white" />
    </div>
  );
}

/** An old quote opened in a word processor: find-and-replace the last customer's details. */
function WordDoc({ l }: { l: number }) {
  const replaced = l >= 0.8;
  return (
    <div className="w-[430px] overflow-hidden rounded-md bg-[#eef0f3] text-[#222] shadow-[0_24px_50px_-20px_rgba(11,22,38,0.45)] ring-1 ring-black/10">
      <div className="flex items-center gap-2 bg-[#2b579a] px-3 py-2 text-[12px] font-semibold text-white">
        <span className="h-2.5 w-2.5 rounded-sm bg-white/80" />
        Quote_TEMPLATE_old (3).docx
      </div>
      <div
        className="flex items-center gap-2 border-b border-[#d5d8de] bg-white px-3 py-1.5 text-[11px]"
        style={{ opacity: ramp(l, 0.25, 0.5) }}
      >
        <span className="text-[#777]">Find</span>
        <span className="rounded border border-[#c9cdd4] px-1.5 py-0.5">Last customer</span>
        <span className="text-[#777]">Replace</span>
        <span className="rounded border border-[#c9cdd4] px-1.5 py-0.5">Sarah Mitchell</span>
        <span className="ml-auto font-semibold text-[#2b579a]" style={{ opacity: replaced ? 1 : 0 }}>
          6 of 7 replaced
        </span>
      </div>
      <div className="mx-auto my-3 w-[350px] bg-white px-6 py-5 text-[11.5px] leading-[1.7] shadow-sm" style={{ fontFamily: "Times New Roman, Times, serif" }}>
        <div className="text-[17px] font-bold tracking-wide">QUOTE</div>
        <div className="mt-2">
          Dear{" "}
          <span className={replaced ? "bg-yellow-200" : ""}>
            {replaced ? "Sarah Mitchell" : "Last customer"}
          </span>
          ,
        </div>
        <div>Thanks for having us out. Please find our quote below.</div>
        <div className="mt-2">Supply and install solar system as discussed.</div>
        <div>
          Site: <span className="bg-red-200">Last customer&apos;s address</span>
        </div>
        <div className="mt-2 font-bold">Total: $__________</div>
      </div>
    </div>
  );
}

const CHAT_REPLY =
  "Sure! Here's a quote: 10kW solar system $12,500. Battery $9,000. Installation $2,000. Total $23,500.";

/** A generic AI chat window asked to write the quote: fluent, and guessed. */
function AiChat({ l }: { l: number }) {
  const typing = l >= 0.6 && l < 1;
  const reply = CHAT_REPLY.slice(0, Math.max(0, Math.floor((l - 1) * 70)));
  return (
    <div className="w-[350px] overflow-hidden rounded-xl bg-[#17191f] text-white shadow-[0_24px_50px_-18px_rgba(11,22,38,0.55)] ring-1 ring-black/20">
      <div className="flex items-center gap-2 border-b border-white/10 px-3.5 py-2.5 text-[12px] font-semibold">
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        AI chat
      </div>
      <div className="space-y-2.5 px-3.5 py-3.5 text-[12.5px] leading-snug">
        <div
          className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-[#2f6bff] px-3 py-2"
          style={{ opacity: ramp(l, 0.3, 0.7) }}
        >
          Write me a quote for a 10kW solar system with a battery, double storey.
        </div>
        <div
          className="min-h-[92px] w-fit max-w-[92%] rounded-2xl rounded-bl-sm bg-white/10 px-3 py-2"
          style={{ opacity: l >= 0.6 ? 1 : 0 }}
        >
          {typing ? <span className="tracking-[0.3em] text-white/60">•••</span> : reply}
        </div>
        <div
          className="font-mono text-[10px] uppercase tracking-[0.14em] text-amber-300"
          style={{ opacity: ramp(l, 2.5, 2.9) }}
        >
          Whose prices are those?
        </div>
      </div>
    </div>
  );
}

const APP_LINES = [
  ["Solar system", "$9,990"],
  ["Installation", "$1,800"],
  ["Battery", "$8,200"],
];

/** Generic off-the-shelf quoting software: tidy enough, one fixed template, no room for your rules. */
function QuotingApp({ l }: { l: number }) {
  return (
    <div className="w-[340px] overflow-hidden rounded-lg bg-white text-[#222] shadow-[0_24px_50px_-18px_rgba(11,22,38,0.55)] ring-1 ring-black/10">
      <div className="flex items-center gap-2 bg-[#5b4bc4] px-3.5 py-2.5 text-[12px] font-semibold text-white">
        <span className="h-2.5 w-2.5 rounded-full bg-white/80" />
        Quoting software
        <span className="ml-auto font-normal text-white/70">New quote</span>
      </div>
      <div className="space-y-2 px-3.5 py-3 text-[12px]">
        <div className="flex items-center justify-between rounded border border-[#d9dbe3] px-2.5 py-1.5" style={{ opacity: ramp(l, 0.15, 0.4) }}>
          <span className="text-[#777]">Template</span>
          <span className="font-semibold">Standard ▾</span>
        </div>
        {APP_LINES.map(([label, price], i) => (
          <div
            key={label}
            className="flex items-center justify-between border-b border-[#eceef3] pb-1.5"
            style={{ opacity: stagger(l, 0.35, 0.18, i, 0.2) }}
          >
            <span>{label}</span>
            <span className="tnum">{price}</span>
          </div>
        ))}
        <div className="flex items-center justify-between text-[#9aa0ad]" style={{ opacity: ramp(l, 0.9, 1.15) }}>
          <span>+ Add your own pricing rule</span>
          <span className="rounded bg-[#eef0f4] px-1.5 py-0.5 text-[10px] uppercase tracking-wide">Not available</span>
        </div>
        <div
          className="pt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#b45309]"
          style={{ opacity: ramp(l, 0.95, 1.2) }}
        >
          Built for everyone. Not for you.
        </div>
      </div>
    </div>
  );
}

const WAYS = ["Last month's spreadsheet", "An old Word template", "Off-the-shelf software", "An AI chatbot"];

const LOOKALIKES = [
  { business: "Your Business", price: "$20,640" },
  { business: "Another Business", price: "$19,900" },
  { business: "Business No. 3", price: "$21,200" },
  { business: "Business No. 4", price: "$20,150" },
];

// Sample evening, minutes after noon: 7:55 pm to 9:47 pm.
const CLOCK_FROM = 7 * 60 + 55;
const CLOCK_TO = 9 * 60 + 47;
const clockText = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} pm`;

function Problem({ t }: { t: number }) {
  const l = t - T["1a"].start;
  const b = t - T["1b"].start; // negative until 1b
  const toRow = glide(b, 0, 0.9);
  const sheetOut = 1 - ramp(b, 0, 0.5);
  // The three ways people quote now arrive one after another, then the result.
  const d = T["1a"].dur;
  const wordAt = d * 0.33;
  const appAt = d * 0.4;
  const chatAt = d * 0.54;
  const pageAt = d * 0.81;
  const pageIn = ramp(l, pageAt, pageAt + 0.8);
  // The evening goes by while the quote gets fiddled with.
  const mins = Math.round(lerp(CLOCK_FROM, CLOCK_TO, ramp(l, 0.6, pageAt + 0.6)));
  const starts = [0.3, wordAt, appAt, chatAt];
  // Opaque once in, so a window never shows through the one stacked on top of it.
  const windowOpacity = (i: number) => (sheetOut < 1 ? sheetOut : ramp(l, starts[i], starts[i] + 0.3));

  // The plain page shrinks from its solo spot into the first slot of a row of four.
  const soloW = 330;
  const rowW = 232;
  const w = lerp(soloW, rowW, toRow);
  const x = lerp(880, 100, toRow);
  const y = lerp(126, 170, toRow);

  return (
    <>
      <Appear t={l} at={0.2} className="absolute left-[90px] top-[70px]">
        <Mono className="text-[13px] text-ink-faint">The quote you send now</Mono>
      </Appear>
      <div className="absolute right-[90px] top-[66px]" style={{ opacity: Math.min(ramp(l, 0.4, 0.9), sheetOut) }}>
        <div className="flex items-baseline justify-end gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
            Started {clockText(CLOCK_FROM)}
          </span>
          <span className="font-mono text-[20px] text-ink tnum">{clockText(mins)}</span>
        </div>
      </div>

      <div className="absolute left-[90px] top-[126px]" style={{ opacity: windowOpacity(0) }}>
        <Spreadsheet l={l} />
      </div>
      <div
        className="absolute left-[230px] top-[184px]"
        style={{ opacity: windowOpacity(1), transform: `translateY(${(1 - ramp(l, wordAt, wordAt + 0.5)) * 18}px)` }}
      >
        <WordDoc l={l - wordAt} />
      </div>
      <div
        className="absolute left-[380px] top-[244px]"
        style={{ opacity: windowOpacity(2), transform: `translateY(${(1 - ramp(l, appAt, appAt + 0.5)) * 18}px)` }}
      >
        <QuotingApp l={l - appAt} />
      </div>
      <div
        className="absolute left-[520px] top-[306px]"
        style={{ opacity: windowOpacity(3), transform: `translateY(${(1 - ramp(l, chatAt, chatAt + 0.5)) * 18}px)` }}
      >
        <AiChat l={l - chatAt} />
      </div>

      <div className="absolute left-[90px] top-[572px] flex gap-6" style={{ opacity: sheetOut }}>
        {WAYS.map((w, i) => (
          <div
            key={w}
            className="flex items-baseline gap-2"
            style={{ opacity: ramp(l, starts[i], starts[i] + 0.5) }}
          >
            <span className="font-mono text-[11px] text-brand-blue tnum">0{i + 1}</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-soft">{w}</span>
          </div>
        ))}
      </div>
      <div className="absolute left-[90px] top-[610px]" style={{ opacity: Math.min(pageIn, sheetOut) }}>
        <div className="font-jakarta text-[34px] font-extrabold tracking-[-0.03em] text-ink">
          An evening gone, for <span className="mark-live">one plain page.</span>
        </div>
      </div>

      <div
        className="absolute"
        style={{
          left: x,
          top: y,
          opacity: pageIn,
          transform: `translateY(${(1 - pageIn) * 24}px)`,
        }}
      >
        <PlainQuote width={w} />
      </div>

      {LOOKALIKES.slice(1).map((q, i) => {
        const p = ramp(b, 0.7 + i * 0.35, 1.3 + i * 0.35);
        return (
          <div
            key={q.business}
            className="absolute"
            style={{
              left: 100 + (i + 1) * (rowW + 50),
              top: 170,
              opacity: b < 0 ? 0 : p,
              transform: `translateY(${(1 - p) * 20}px)`,
            }}
          >
            <PlainQuote business={q.business} price={q.price} width={rowW} />
          </div>
        );
      })}

      <Appear t={b} at={2.1} className="absolute left-0 right-0 top-[560px] text-center">
        <div className="font-jakarta text-[34px] font-extrabold tracking-[-0.03em] text-ink">
          One plain page. <span className="mark-live">Same as everyone else&apos;s.</span>
        </div>
      </Appear>
    </>
  );
}

/* 1c — welcome, and what a Quotie proposal looks like page by page */

// When each proposal page comes up, in seconds into a scene 18.9s long (it scales with
// the scene). Set from the recording: the cover holds while the engine is described,
// then each page lands as it is named ("your scope, your options, ...").
const PAGE_AT = [4.2, 9.9, 10.85, 11.75, 12.8, 13.8, 14.8];
const PAGE_AT_DUR = 18.9;

function Welcome({ t }: { t: number }) {
  const l = t - T["1c"].start;
  const starts = PAGE_AT.map((s) => (s * T["1c"].dur) / PAGE_AT_DUR);
  const WELCOME = starts[0];
  const logo = hold(l, 0, WELCOME, 0.45);
  const body = ramp(l, WELCOME, WELCOME + 0.5);
  const current = Math.max(0, starts.filter((s) => l >= s).length - 1);

  return (
    <>
      {logo > 0 && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ opacity: logo }}
        >
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" width={72} height={72} />
            <span className="font-jakarta text-[76px] font-extrabold tracking-[-0.04em] text-ink">
              Welcome to Quotie
            </span>
          </div>
          <Mono className="mt-6 text-[14px] text-ink-faint">Nearly two years in the making</Mono>
        </div>
      )}

      <div className="absolute left-[90px] top-[70px] w-[500px]" style={{ opacity: body }}>
        <Mono className="text-[13px] text-ink-faint">A sample Quotie proposal</Mono>
        <div className="mt-4 font-jakarta text-[44px] font-extrabold leading-[1.05] tracking-[-0.035em] text-ink">
          A full proposal
          <br />
          <span className="mark-live">for every job.</span>
        </div>

        <div className="mt-8 border-t-2 border-ink">
          {PROPOSAL_PAGES.map((p, i) => {
            const on = i === current;
            const seen = i < current;
            return (
              <div
                key={p.name}
                className="flex items-baseline gap-3 border-b border-rule py-[9px]"
                style={{ opacity: on ? 1 : seen ? 0.75 : 0.4 }}
              >
                <span className="w-6 font-mono text-[12px] text-brand-blue tnum">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={`font-jakarta text-[19px] font-bold tracking-[-0.01em] text-ink ${on ? "mark-live" : ""}`}>
                  {p.name}
                </span>
                <span className="leader" />
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">
                  {p.note}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-7 flex gap-8">
          {["Custom business logic", "Dynamic proposal generation"].map((c) => (
            <Mono key={c} className="text-[12px] text-brand-blue">
              {c}
            </Mono>
          ))}
        </div>
      </div>

      {PROPOSAL_PAGES.map(({ name, Page }, i) => {
        const a = starts[i];
        const last = i === PROPOSAL_PAGES.length - 1;
        const inP = ramp(l, a, a + 0.3);
        const outP = last ? 0 : ramp(l, starts[i + 1], starts[i + 1] + 0.3);
        const o = Math.min(inP, 1 - outP);
        if (o <= 0) return null;
        return (
          <div
            key={name}
            className="absolute"
            style={{
              left: 730,
              top: (720 - PAGE_H) / 2,
              width: PAGE_W,
              opacity: o,
              transform: `translateX(${(1 - inP) * 60 - outP * 60}px)`,
            }}
          >
            <Page />
          </div>
        );
      })}
    </>
  );
}

export default function Intro({ t }: { t: number }) {
  if (t >= T["1c"].start) return <Welcome t={t} />;
  return (
    <div style={{ opacity: 1 - ramp(t, T["1c"].start - 0.35, T["1c"].start) }}>
      <Problem t={t} />
    </div>
  );
}
