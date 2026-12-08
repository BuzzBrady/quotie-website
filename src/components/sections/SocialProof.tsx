"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Container from "@/components/ui/Container";

/**
 * Customers shown under the hero, one at a time, each linking to its own website.
 * Real customers only — see CLAUDE.md.
 * `logo` is a file in public/customers/; without one the company shows its initials.
 * `trade` is left out where we haven't confirmed how the business describes itself.
 */
type Customer = {
  name: string;
  trade?: string;
  country: "Australia" | "New Zealand";
  logo?: string;
  /** The customer's own website; the slide links to it. */
  url?: string;
};

const CUSTOMERS: Customer[] = [
  {
    name: "Bolton EC",
    trade: "Solar & Electrical",
    country: "Australia",
    logo: "bolton-ec.png",
    url: "https://boltonec.com.au/",
  },
  {
    name: "Hughes Electrical Group",
    trade: "Solar & Electrical",
    country: "Australia",
    logo: "hughes-electrical-group.png",
    url: "https://www.hugheselectrical.au/",
  },
  {
    name: "Coastal Cleans Co",
    trade: "Cleaning",
    country: "Australia",
    logo: "coastal-cleans-co.png",
    url: "https://www.coastalcleansco.com.au/",
  },
  {
    name: "EnergyFlo Renewables",
    trade: "Solar & Electrical",
    country: "Australia",
    logo: "energy-flo-renewables.png",
    url: "https://energyflo.au/",
  },
  {
    name: "TR Trade Group",
    trade: "Painting & Washing",
    country: "New Zealand",
    logo: "tr-trade-group.png",
    url: "https://www.trtradegroup.co.nz/",
  },
  {
    name: "HDK Long Run Roofing",
    trade: "Roofing",
    country: "New Zealand",
    logo: "hdk-long-run-roofing.png",
    url: "https://www.hdklongrunroofing.co.nz/",
  },
];

const HOLD_MS = 5000;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => !/^(co|group)$/i.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

function Mark({ customer }: { customer: Customer }) {
  if (customer.logo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/customers/${customer.logo}`}
        alt=""
        className="h-11 w-auto max-w-[150px] shrink-0 object-contain"
      />
    );
  }
  return (
    <span
      aria-hidden
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-ink font-jakarta text-[15px] font-extrabold tracking-[-0.02em] text-white"
    >
      {initials(customer.name)}
    </span>
  );
}

const meta = (c: Customer) => [c.trade, c.country].filter(Boolean).join(" · ");

export default function SocialProof() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduce || paused) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % CUSTOMERS.length), HOLD_MS);
    return () => window.clearInterval(id);
  }, [reduce, paused]);

  const current = CUSTOMERS[index];

  return (
    <section className="bg-paper pb-14 lg:pb-20">
      <Container>
        <div className="flex flex-col gap-x-6 gap-y-5 border-t border-rule pt-6 md:flex-row md:items-center">
          <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
            Trusted by trades across Australia &amp; New Zealand
          </span>
          <span className="leader hidden md:block" style={{ alignSelf: "center", marginBottom: 0 }} aria-hidden />

          {reduce ? (
            // No motion: every customer, laid out as a plain list.
            <ul className="flex flex-wrap items-center gap-x-7 gap-y-3">
              {CUSTOMERS.map((c) => (
                <li key={c.name}>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 font-jakarta text-[15px] font-extrabold tracking-[-0.02em] text-ink/70 hover:text-ink sm:text-base"
                  >
                    {c.logo && <Mark customer={c} />}
                    {c.name}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div
              className="flex shrink-0 items-center md:w-[400px]"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
            >
              <div className="relative h-14 min-w-0 flex-1 overflow-hidden">
                <AnimatePresence initial={false}>
                  <motion.a
                    key={current.name}
                    href={current.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${current.name}, ${meta(current)} (opens their website)`}
                    className="group absolute inset-0 flex items-center gap-3.5"
                    initial={{ opacity: 0, x: 36 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -36 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Mark customer={current} />
                    <div className="min-w-0">
                      <div className="truncate font-jakarta text-[19px] font-extrabold tracking-[-0.02em] text-ink decoration-rule-strong underline-offset-4 group-hover:underline">
                        {current.name}
                      </div>
                      <div className="truncate font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">
                        {meta(current)}
                      </div>
                    </div>
                  </motion.a>
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
