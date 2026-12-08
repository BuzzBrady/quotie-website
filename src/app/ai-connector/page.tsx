import { ArrowRight, Check, X } from "@phosphor-icons/react/ssr";
import { createMetadata } from "@/lib/metadata";
import Container from "@/components/ui/Container";
import SectionHeader from "@/components/ui/SectionHeader";
import Eyebrow from "@/components/ui/Eyebrow";
import Reveal from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { FAQSchema } from "@/components/seo/JsonLd";

export const metadata = createMetadata({
  title: "AI Connector: Quote From Your AI Assistant",
  description:
    "Connect an AI assistant such as Claude to your Quotie account. It can find contacts, fill in your quote form, save drafts and send quotes you approve. Your engine still does the pricing.",
  path: "/ai-connector",
  ogTag: "AI Connector",
});

/**
 * User-facing explanation of the AI Connector (the Quotie MCP server).
 * Keep this in step with the tool list in quote-pro-working/quotie-mcp-server/src/tools.
 * The assistant fills in the form; the engine still builds the quote. Do not
 * describe Quotie as an AI quoting tool here or anywhere else.
 */

const FLOW = [
  {
    n: "01",
    title: "You ask in plain English",
    body: "Type or paste what you know about the job: call notes, a site visit summary, a text from the customer.",
  },
  {
    n: "02",
    title: "The assistant fills in your form",
    body: "It reads the questions on your quote template and answers the ones it can. It works with your form and nothing else.",
  },
  {
    n: "03",
    title: "Your engine builds the quote",
    body: "The answers go to the same engine as a quote made in the app. The prices, wording and pages come from your rules.",
  },
] as const;

const CAN = [
  {
    title: "Find a customer",
    body: "Search your Quotie contacts by name, email, phone or company. If your company has GoHighLevel connected, it searches there too and can bring the contact across.",
  },
  {
    title: "Add a new contact",
    body: "If the email is already in Quotie it uses the existing contact, so you don't end up with two.",
  },
  {
    title: "Read your quote forms",
    body: "It can see your templates and the questions on each one, so it knows what a quote needs.",
  },
  {
    title: "Save a draft",
    body: "When it only has half the answers it saves a draft with notes. The draft is in your Unsent tab, ready for you to finish.",
  },
  {
    title: "Create a quote",
    body: "With all the answers, it submits the form. Your engine prices it and builds the PDF.",
  },
  {
    title: "Group options together",
    body: "Bundle the quotes for one customer into a single proposal, the same as you do in the app.",
  },
  {
    title: "Send it, once you say yes",
    body: "It shows you the email first: subject, message, CC and BCC, from your own template. It sends from your connected mailbox after you approve.",
  },
  {
    title: "Look things up",
    body: "List your quotes and drafts, and check a quote's status and total.",
  },
] as const;

const CANNOT = [
  {
    title: "Set or change a price",
    body: "It can't edit your prices, products, discounts or totals. It can only answer the form.",
  },
  {
    title: "Change your templates or pricing rules",
    body: "Form questions, quote wording and pricing logic stay with the Quotie team, as they do today.",
  },
  {
    title: "Delete anything",
    body: "No quotes, contacts or drafts can be removed through the connector.",
  },
  {
    title: "Read your inbox",
    body: "It can't see your emails, customer replies or attachments.",
  },
  {
    title: "Open your files",
    body: "Photos, documents and anything else stored in Quotie are off limits.",
  },
  {
    title: "Mark a quote won or lost",
    body: "Outcomes, follow-ups and tasks are still yours to update in the app.",
  },
  {
    title: "Touch jobs, the calendar or automations",
    body: "Jobs, scheduling, site visits, pipelines and automations aren't part of the connector.",
  },
  {
    title: "Change settings or users",
    body: "Company settings, team members, integrations and billing can't be reached.",
  },
  {
    title: "See another company",
    body: "It is limited to your company and to what your own login can see.",
  },
] as const;

const GUARDS = [
  {
    title: "You sign in to Quotie yourself",
    body: "Connecting opens the normal Quotie sign-in page. The assistant never sees your password.",
  },
  {
    title: "It works as you",
    body: "Quotes it creates are yours, and emails go from your connected mailbox, the same as if you had done it in the app.",
  },
  {
    title: "The limits don't rely on the assistant behaving",
    body: "The connector has no tools for anything outside quoting. Settings, users, files and other companies are also blocked by Quotie itself, whatever the assistant is told.",
  },
  {
    title: "You can disconnect any time",
    body: "Go to Settings, then Connected accounts, and remove the assistant. It stops working straight away.",
  },
] as const;

const STEPS = [
  {
    title: "Ask us to switch it on",
    body: "The AI Connector is off until the Quotie team turns it on for your company. Send us a message and we'll sort it out.",
  },
  {
    title: "Add Quotie to your assistant",
    body: "We send you the connector address. In your assistant's settings, add it as a new connector.",
  },
  {
    title: "Sign in and approve",
    body: "Your assistant opens Quotie in your browser. Sign in, check the name of the assistant, and approve it.",
  },
  {
    title: "Try it",
    body: "Ask \"Who am I signed in as in Quotie?\" It should answer with your name and company.",
  },
] as const;

const FAQS = [
  {
    question: "Is Quotie an AI quoting tool now?",
    answer:
      "No. Your quotes are still built by your engine from your rules: same answers in, same quote out. The AI Connector only changes who fills in the form. The assistant types the answers so you don't have to.",
  },
  {
    question: "Can the assistant get a price wrong?",
    answer:
      "It can't change a price, because pricing happens in your engine. It can give a wrong answer on the form, such as picking single storey when the house is double storey, and that would change the quote. Read the quote before you send it, the same as you would with one a new team member prepared.",
  },
  {
    question: "Which AI assistants does it work with?",
    answer:
      "Any assistant that supports MCP connectors with sign-in. We have tested it with Claude. If you use something else, tell us which one and we'll check it with you.",
  },
  {
    question: "What does the assistant see?",
    answer:
      "The contacts, quote forms, quotes and drafts that your own Quotie login can see. That information is sent to the company that runs your assistant, so check you're comfortable with their privacy terms before you connect.",
  },
  {
    question: "Will it send a quote without asking me?",
    answer:
      "It is built to show you the email and wait for your approval before sending. You are still the one sending the quote, so read what it shows you.",
  },
  {
    question: "How do I turn it off?",
    answer:
      "In Quotie, go to Settings, then Connected accounts, and remove the assistant. You can also ask us to switch the AI Connector off for your whole company.",
  },
] as const;

export default function AiConnectorPage() {
  return (
    <>
      <FAQSchema items={FAQS.map((f) => ({ question: f.question, answer: f.answer }))} />

      {/* Hero */}
      <section className="bg-paper pt-28 sm:pt-32 lg:pt-40 pb-14 lg:pb-20">
        <Container>
          <div className="max-w-4xl">
            <Eyebrow className="mb-6">AI Connector</Eyebrow>
            <h1 className="font-jakarta font-extrabold text-ink tracking-[-0.04em] leading-[1.04] text-[clamp(2.2rem,5vw,4.25rem)] text-balance">
              Quote from your AI assistant.{" "}
              <span className="mark-live mark-live-anim">Your engine still does the pricing.</span>
            </h1>
            <p className="mt-6 text-ink-soft text-lg leading-relaxed max-w-2xl text-pretty">
              Connect an assistant such as Claude to your Quotie account. Tell
              it about the job and it finds the customer, fills in your quote
              form and gets the quote ready to send. This page covers what it
              can do, and what it can&apos;t.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <ButtonLink href="/contact" variant="ink" size="lg">
                Ask us to switch it on
                <ArrowRight
                  weight="bold"
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </ButtonLink>
              <ButtonLink href="#limits" variant="outline" size="lg">
                See what it can&apos;t do
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* How it fits with the engine */}
      <section className="bg-sheet border-y border-rule py-20 lg:py-24">
        <Container>
          <SectionHeader
            badge="How it works"
            trail="Assistant fills the form, engine builds the quote"
            title="The assistant does the typing. Nothing else changes."
            gradient="Nothing else changes."
            subtitle="A quote made through your assistant goes through the same form and the same engine as one made in the app."
            className="mb-12 lg:mb-14"
          />
          <div className="grid md:grid-cols-3 border-t-2 border-ink">
            {FLOW.map((step, i) => (
              <Reveal key={step.n} delay={i * 0.08}>
                <div
                  className={`py-8 border-b border-rule h-full ${
                    i > 0 ? "md:pl-8 md:border-l" : ""
                  } ${i < FLOW.length - 1 ? "md:pr-8" : ""}`}
                >
                  <div className="font-mono text-sm text-brand-blue mb-4">{step.n}</div>
                  <h3 className="font-jakarta font-extrabold text-ink text-xl tracking-[-0.02em] mb-3">
                    {step.title}
                  </h3>
                  <p className="text-ink-soft text-[15px] leading-relaxed text-pretty">
                    {step.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Example conversation */}
      <section className="bg-deep text-white py-20 lg:py-28">
        <Container>
          <div className="grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-10 lg:gap-16 items-start">
            <Reveal>
              <SectionHeader
                dark
                badge="An example"
                title="From call notes to a draft in your Unsent tab"
                gradient="a draft in your Unsent tab"
                subtitle="You don't need every answer. The assistant saves what it knows as a draft and tells you what is missing. You finish it in Quotie."
              />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-lg border border-deep-rule bg-deep-2">
                <div className="flex items-baseline gap-3 px-5 py-3 border-b border-deep-rule font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">
                  <span className="text-brand-cyan">Your assistant</span>
                  <span>Example only, sample data</span>
                </div>
                <div className="p-5 sm:p-6 space-y-5 text-[15px] leading-relaxed">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45 mb-1.5">
                      You
                    </div>
                    <p className="text-white/85 text-pretty">
                      Just off the phone with Sarah Nguyen. She wants solar on a
                      single storey house with a tile roof, and she&apos;s
                      thinking about a battery later. Start a quote for her.
                    </p>
                  </div>
                  <div className="pt-5 border-t border-deep-rule">
                    <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-cyan mb-1.5">
                      Assistant
                    </div>
                    <p className="text-white/85 text-pretty">
                      I found Sarah Nguyen in your contacts and saved a draft
                      on your Solar template with her details, single storey
                      and tile roof filled in. I added a note that she may want
                      a battery later.
                    </p>
                    <p className="mt-3 text-white/85 text-pretty">
                      Still needed before it can be generated: system size,
                      panel choice and meter type. The draft is in your Unsent
                      tab.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Can / can't */}
      <section id="limits" className="bg-paper py-20 lg:py-28 scroll-mt-16">
        <Container>
          <SectionHeader
            badge="The limits"
            title="What it can do, and what it can't"
            gradient="what it can't"
            subtitle="The connector covers quoting: contacts, drafts, quotes and sending. Everything else in Quotie is out of its reach."
            className="mb-12 lg:mb-14"
          />

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <Reveal>
              <div>
                <Eyebrow trail={`${CAN.length} things`} className="mb-4">
                  It can
                </Eyebrow>
                <ul className="border-t-2 border-ink">
                  {CAN.map((item) => (
                    <li key={item.title} className="flex gap-3.5 py-4 border-b border-rule">
                      <Check
                        weight="bold"
                        className="w-4 h-4 mt-1 shrink-0 text-brand-blue"
                        aria-hidden
                      />
                      <div>
                        <h3 className="font-jakarta font-bold text-ink text-[17px] tracking-[-0.01em]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-ink-soft text-[15px] leading-relaxed text-pretty">
                          {item.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div>
                <Eyebrow trail={`${CANNOT.length} things`} className="mb-4">
                  It can&apos;t
                </Eyebrow>
                <ul className="border-t-2 border-ink">
                  {CANNOT.map((item) => (
                    <li key={item.title} className="flex gap-3.5 py-4 border-b border-rule">
                      <X
                        weight="bold"
                        className="w-4 h-4 mt-1 shrink-0 text-ink-faint"
                        aria-hidden
                      />
                      <div>
                        <h3 className="font-jakarta font-bold text-ink text-[17px] tracking-[-0.01em]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-ink-soft text-[15px] leading-relaxed text-pretty">
                          {item.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Guardrails */}
      <section className="bg-sheet border-y border-rule py-20 lg:py-24">
        <Container>
          <SectionHeader
            badge="Staying in control"
            title="It works as you, and only as far as you allow"
            gradient="only as far as you allow"
            className="mb-12 lg:mb-14"
          />
          <div className="grid sm:grid-cols-2 gap-x-12 lg:gap-x-16 border-t-2 border-ink">
            {GUARDS.map((g, i) => (
              <Reveal key={g.title} delay={(i % 2) * 0.08}>
                <div className="py-7 border-b border-rule h-full">
                  <h3 className="font-jakarta font-extrabold text-ink text-xl tracking-[-0.02em] mb-2.5">
                    {g.title}
                  </h3>
                  <p className="text-ink-soft leading-relaxed text-pretty">{g.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Getting connected */}
      <section className="bg-paper py-20 lg:py-24">
        <Container>
          <div className="grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-10 lg:gap-20 items-start">
            <div className="lg:sticky lg:top-28">
              <SectionHeader
                badge="Getting connected"
                title="Four steps, about five minutes"
                gradient="about five minutes"
                subtitle="You need a Quotie login and an AI assistant that supports connectors."
              />
            </div>
            <ol className="border-t-2 border-ink">
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-5 py-6 border-b border-rule">
                  <span className="font-mono text-sm text-brand-blue tnum pt-0.5">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-jakarta font-bold text-ink text-[17px] tracking-[-0.01em]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-ink-soft leading-relaxed text-pretty">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* Questions */}
      <section className="bg-sheet border-y border-rule py-20 lg:py-24">
        <Container>
          <div className="grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-10 lg:gap-20 items-start">
            <div className="lg:sticky lg:top-28">
              <SectionHeader badge="Common questions" title="Before you connect" />
            </div>
            <dl className="border-t-2 border-ink">
              {FAQS.map((faq) => (
                <div key={faq.question} className="py-6 border-b border-rule">
                  <dt className="font-jakarta font-bold text-ink text-[17px] tracking-[-0.01em]">
                    {faq.question}
                  </dt>
                  <dd className="mt-2 text-ink-soft leading-relaxed text-pretty">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="bg-paper py-20 lg:py-24">
        <Container>
          <SectionHeader
            title="Want it switched on for your team?"
            gradient="switched on"
            subtitle="Already a customer? Send us a message and we'll turn it on and help you connect. New to Quotie? Book a demo and we'll show you the whole system."
            className="mb-9"
          />
          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink href="/contact" variant="ink" size="lg">
              Get in Touch
              <ArrowRight
                weight="bold"
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </ButtonLink>
            <ButtonLink href="/demo" variant="outline" size="lg">
              Schedule a Demo
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
