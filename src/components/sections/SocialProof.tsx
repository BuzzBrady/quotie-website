"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Container from "@/components/ui/Container";

/**
 * Customers shown under the hero, one at a time. Real customers only — see CLAUDE.md.
 * `logo` is a file in public/customers/; without one the company shows its initials.
 * `trade` is left out where we haven't confirmed how the business describes itself.
 */
type Customer = { name: string; trade?: string; country: "Australia" | "New Zealand"; logo?: string };

const CUSTOMERS: Customer[] = [
  { name: "Bolton EC", trade: "Solar & Electrical", country: "Australia" },
  { name: "Hughes Electrical Group", trade: "Solar & Electrical", country: "Australia" },
  { name: "Coastal Cleans Co", trade: "Cleaning", country: "Australia" },
  { name: "EcoFlow", country: "Australia" },
  { name: "Energy Renewables", country: "Australia" },
  { name: "TR Trade Group", country: "New Zealand" },
  { name: "HDK Long Run Roofing", trade: "Roofing", country: "New Zealand" },
];

const HOLD_MS = 2800;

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

          {/* The full list for screen readers; the slideshow itself is decorative. */}
          <ul className="sr-only">
            {CUSTOMERS.map((c) => (
              <li key={c.name}>
                {c.name}, {meta(c)}
              </li>
            ))}
          </ul>

          {reduce ? (
            // No motion: every customer, laid out as a plain list.
            <ul aria-hidden className="flex flex-wrap items-center gap-x-7 gap-y-3">
              {CUSTOMERS.map((c) => (
                <li key={c.name} className="flex items-center gap-2.5">
                  {c.logo && <Mark customer={c} />}
                  <span className="font-jakarta text-[15px] font-extrabold tracking-[-0.02em] text-ink/70 sm:text-base">
                    {c.name}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div
              aria-hidden
              className="flex shrink-0 items-center gap-5 md:w-[420px]"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <div className="relative h-14 min-w-0 flex-1 overflow-hidden">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={current.name}
                    className="absolute inset-0 flex items-center gap-3.5"
                    initial={{ opacity: 0, x: 36 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -36 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Mark customer={current} />
                    <div className="min-w-0">
                      <div className="truncate font-jakarta text-[19px] font-extrabold tracking-[-0.02em] text-ink">
                        {current.name}
                      </div>
                      <div className="truncate font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">
                        {meta(current)}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-ink-faint tnum">
                {String(index + 1).padStart(2, "0")} / {String(CUSTOMERS.length).padStart(2, "0")}
              </span>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
