"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useShop, type Order } from "@/lib/shop-store";
import { useInView } from "@/lib/use-in-view";

// When the visitor reaches this section without having placed an order, we run a
// representative sample order so the pipeline is never empty. Health Potion
// 30 → 29 mirrors the brief's example.
const DEMO_ORDER: Order = {
  code: "WF-DEMO",
  lines: [
    { id: "health-potion", name: "Health Potion", qty: 1, price: 12, before: 30, after: 29 },
    { id: "mana-potion", name: "Mana Potion", qty: 2, price: 15, before: 26, after: 24 },
  ],
  total: 42,
  customer: {
    name: "A Wandering Adventurer",
    email: "adventurer@wayfore.dev",
    phone: "+1 555 000 0000",
    address: "The Crossroads Inn",
  },
  // Fixed, not Date.now(): this object is built at module scope, so a live
  // clock would evaluate differently on the server than in the browser.
  placedAt: 0,
};

// Sequence beats (ms from the order landing). Each gap leaves room for the
// smooth scroll to settle before the next stage lights up.
const T_DB = 200; // database stage lights up
const T_SHEET = 2400; // inventory committed, connector 1 fires, row appended
const T_INBOX = 5000; // connector 2 fires, email arrives
const T_DONE = 7000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Automation() {
  const { order, status, fulfill } = useShop();
  const isReal = !!order;
  const shown = order ?? DEMO_ORDER;

  // How far the pipeline has advanced: 0 idle, 1 database, 2 spreadsheet,
  // 3 inbox, 4 finished. Drives every highlight and both connectors.
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const ranFor = useRef<string | null>(null);

  // The section itself only needs to know it's been seen, so the sample run can
  // play for someone who scrolls here without ordering.
  const [sectionRef, sectionSeen] = useInView<HTMLElement>(0.05);

  useEffect(() => {
    const key = isReal ? shown.code : sectionSeen ? "demo" : null;
    if (!key || ranFor.current === key) return;
    // A real order drives the scroll as well; a sample run must never hijack
    // the page out from under someone who is just browsing.
    const withScroll = isReal;
    ranFor.current = key;

    let cancelled = false;
    const goTo = (id: string) => {
      if (!withScroll) return;
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    };

    (async () => {
      await sleep(T_DB);
      if (cancelled) return;
      setActive(1);
      goTo("stage-db");

      await sleep(T_SHEET - T_DB);
      if (cancelled) return;
      // The database finished writing: commit the decrement to the real store
      // so the shop's stock numbers drop, then hand off to the spreadsheet.
      if (isReal) fulfill();
      setActive(2);
      goTo("stage-sheet");

      await sleep(T_INBOX - T_SHEET);
      if (cancelled) return;
      setActive(3);
      goTo("stage-inbox");

      await sleep(T_DONE - T_INBOX);
      if (cancelled) return;
      setActive(4);
    })();

    return () => {
      cancelled = true;
    };
    // Intentionally keyed on the order code / first sight only — `status` flips
    // to "fulfilled" mid-run and must not restart the sequence.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReal, shown.code, sectionSeen]);

  return (
    <section
      ref={sectionRef}
      id="automation"
      className="relative overflow-hidden border-t-4 border-border/60 bg-background py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
        <div className="max-w-2xl">
          <p className="retro mb-4 text-[10px] uppercase tracking-[0.16em] text-primary">
            Behind the Counter
          </p>
          <h2 className="font-heading text-[clamp(1.1rem,2.7vw,1.8rem)] leading-relaxed text-foreground">
            The order runs itself
          </h2>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            One checkout fans out into three systems with nobody touching a
            keyboard. Stock drops in the database, a fulfilment row is written,
            and the buyer gets an email. Watch{" "}
            <span className="font-mono text-primary">{shown.code}</span> move
            through all three.
          </p>
          {!isReal && (
            <p className="retro mt-5 inline-block bg-[oklch(0.26_0.03_152)] px-3 py-2 text-[8px] uppercase tracking-wider text-muted-foreground ring-1 ring-border">
              ▲ sample run · place an order above to watch your own
            </p>
          )}
        </div>

        {/* Stage 1 — Database */}
        <Stage id="stage-db" step="01" title="Inventory database" tool="Postgres · n8n node" align="left">
          <DatabasePanel order={shown} active={active >= 1} committed={active >= 2} />
        </Stage>

        <FlowConnector note="row appended" fired={active >= 2} />

        {/* Stage 2 — Spreadsheet */}
        <Stage id="stage-sheet" step="02" title="Fulfilment spreadsheet" tool="Google Sheets" align="right">
          <SpreadsheetPanel order={shown} active={active >= 2} />
        </Stage>

        <FlowConnector note="email triggered" fired={active >= 3} />

        {/* Stage 3 — Inbox */}
        <Stage id="stage-inbox" step="03" title="Confirmation inbox" tool="Gmail" align="left">
          <InboxPanel order={shown} active={active >= 3} />
        </Stage>

        {/* Completion marker */}
        <div className="mt-10 flex justify-center">
          <div
            className={`retro flex items-center gap-2 border-2 px-4 py-2.5 text-[9px] uppercase tracking-wider transition-colors duration-500 ${
              active >= 4
                ? "border-primary/60 bg-[oklch(0.26_0.03_152)] text-primary"
                : "border-border bg-transparent text-muted-foreground"
            }`}
          >
            <span
              className={`inline-block size-2 ${active >= 4 ? "bg-primary" : "bg-border"}`}
            />
            {active >= 4 ? `${shown.code} fulfilled · 3 of 3 systems` : "pipeline idle"}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ *
 *  Stage shell. Content is visible by default — only the emphasis is
 *  animated — so a stage can never fail to appear.
 * ------------------------------------------------------------------ */
function Stage({
  id,
  step,
  title,
  tool,
  align,
  children,
}: {
  id: string;
  step: string;
  title: string;
  tool: string;
  align: "left" | "right";
  children: React.ReactNode;
}) {
  return (
    <div
      id={id}
      className={`mt-8 flex flex-col gap-4 ${
        align === "right" ? "lg:ml-auto lg:items-end" : "lg:items-start"
      }`}
      style={{ maxWidth: "min(100%, 760px)" }}
    >
      <div className={`flex items-baseline gap-3 ${align === "right" ? "lg:flex-row-reverse" : ""}`}>
        <span className="font-heading text-[13px] text-primary">{step}</span>
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <span className="retro text-[8px] uppercase tracking-wider text-muted-foreground">
          {tool}
        </span>
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  Connector — the wire between two nodes. Dim until its stage fires.
 * ------------------------------------------------------------------ */
function FlowConnector({ note, fired }: { note: string; fired: boolean }) {
  return (
    <div aria-hidden className="relative mx-auto flex h-28 w-full items-center justify-center">
      <div className="relative h-full w-[3px] overflow-hidden bg-border">
        {fired && (
          <div className="flow-pulse absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-primary to-transparent" />
        )}
      </div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div
          className={`flex items-center gap-2 border-2 px-3 py-1.5 shadow-[0_3px_0_oklch(0.16_0.02_150)] transition-colors duration-500 ${
            fired
              ? "border-primary/60 bg-[oklch(0.26_0.03_152)]"
              : "border-border bg-[oklch(0.22_0.02_152)]"
          }`}
        >
          <span
            className={`size-2 transition-colors duration-500 ${
              fired ? "animate-pulse bg-primary" : "bg-border"
            }`}
          />
          <span
            className={`retro text-[7px] uppercase tracking-wider transition-colors duration-500 ${
              fired ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            {fired ? `${note} ✓` : note}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  Stage 1: Database terminal (retro).
 * ------------------------------------------------------------------ */
function DatabasePanel({
  order,
  active,
  committed,
}: {
  order: Order;
  active: boolean;
  committed: boolean;
}) {
  const rowsUpdated = order.lines.length;
  return (
    <div className="scanlines relative overflow-hidden border-2 border-[oklch(0.4_0.08_150)] bg-[oklch(0.13_0.02_150)] shadow-[0_10px_0_oklch(0.08_0.015_150),0_18px_40px_oklch(0_0_0_/_0.4)]">
      <div className="flex items-center gap-2 border-b border-[oklch(0.3_0.05_150)] bg-[oklch(0.17_0.025_150)] px-3 py-2">
        <span className="size-2.5 bg-[oklch(0.6_0.18_25)]" />
        <span className="size-2.5 bg-[oklch(0.8_0.14_85)]" />
        <span className="size-2.5 bg-[oklch(0.7_0.16_150)]" />
        <span className="ml-2 text-[13px] text-[oklch(0.7_0.09_150)]" style={{ fontFamily: "var(--font-terminal)" }}>
          inventory.db · live
        </span>
      </div>

      <div
        className="space-y-1 px-4 py-4 text-[17px] leading-snug text-[oklch(0.82_0.13_150)]"
        style={{ fontFamily: "var(--font-terminal)" }}
      >
        <p>
          <span className="text-[oklch(0.6_0.08_150)]">wf@fulfilment</span>:~$ order{" "}
          {order.code} received
        </p>
        <p className="text-[oklch(0.7_0.09_150)]">
          → validating name · email · phone · address …{" "}
          <span className="text-[oklch(0.85_0.16_145)]">OK</span>
        </p>
        <p className="text-[oklch(0.7_0.09_150)]">→ UPDATE inventory SET stock = stock − qty:</p>

        <div className="my-2 border-y border-[oklch(0.28_0.04_150)] py-2">
          {order.lines.map((l) => (
            <div key={l.id} className="grid grid-cols-[1fr_auto] items-center gap-2 py-0.5">
              <span className="truncate text-[oklch(0.78_0.06_150)]">{l.name}</span>
              <span className="tabular-nums">
                <span className="text-[oklch(0.55_0.06_150)] line-through">{l.before}</span>
                <span className="mx-2 text-[oklch(0.6_0.08_150)]">→</span>
                <motion.span
                  initial={false}
                  animate={active ? { scale: [1, 1.25, 1] } : undefined}
                  transition={{ duration: 0.5 }}
                  className="inline-block font-bold text-[oklch(0.88_0.17_145)]"
                >
                  {l.after}
                </motion.span>
                <span className="ml-2 text-[oklch(0.6_0.13_25)]">(−{l.before - l.after})</span>
              </span>
            </div>
          ))}
        </div>

        <p className={committed ? "text-[oklch(0.85_0.16_145)]" : "text-[oklch(0.6_0.08_150)]"}>
          {committed
            ? `✓ ${rowsUpdated} row${rowsUpdated > 1 ? "s" : ""} updated · committed`
            : `… writing ${rowsUpdated} row${rowsUpdated > 1 ? "s" : ""}`}
          <span className="caret-blink ml-1 inline-block h-4 w-2.5 translate-y-0.5 bg-[oklch(0.82_0.13_150)]" />
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  Stage 2: Fulfilment spreadsheet (clean, no retro treatment).
 * ------------------------------------------------------------------ */
function SpreadsheetPanel({ order, active }: { order: Order; active: boolean }) {
  const priorRows = [
    { code: "WF-11A3", item: "Iron Sword", qty: 1, cust: "K. Vantar" },
    { code: "WF-10F8", item: "Mana Potion", qty: 3, cust: "E. Sole" },
  ];
  return (
    <div className="overflow-hidden rounded-md border border-slate-300 bg-white font-sans text-slate-800 shadow-[0_14px_40px_oklch(0_0_0_/_0.45)]">
      <div className="flex items-center gap-2 bg-[#188038] px-3 py-2 text-white">
        <span className="grid size-5 place-items-center rounded-sm bg-white/20 text-[11px] font-bold">▦</span>
        <span className="text-sm font-medium">Orders · Fulfilment</span>
        <span className="ml-auto text-[11px] text-white/80">
          {active ? "● all changes saved" : "○ waiting"}
        </span>
      </div>
      {/* The grid needs real width to stay legible, so it scrolls inside its
          own container on narrow screens rather than truncating every cell. */}
      <div className="overflow-x-auto">
        <div className="min-w-[560px]">
          <div className="grid grid-cols-[80px_1fr_44px_1fr_88px] border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            {["Order", "Item", "Qty", "Customer", "Status"].map((h) => (
              <div key={h} className="border-r border-slate-200 px-3 py-2 last:border-r-0">
                {h}
              </div>
            ))}
          </div>
          {priorRows.map((r) => (
            <Row key={r.code} code={r.code} item={r.item} qty={r.qty} cust={r.cust} status="fulfilled" muted />
          ))}
          {order.lines.map((l, i) => (
            <motion.div
              key={l.id}
              initial={false}
              animate={active ? { backgroundColor: ["#d7f0dc", "#ffffff"] } : undefined}
              transition={{ duration: 1.4, delay: i * 0.15, ease: "easeOut" }}
            >
              <Row
                code={order.code}
                item={l.name}
                qty={l.qty}
                cust={order.customer.name}
                status={active ? "new" : "pending"}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Row({
  code,
  item,
  qty,
  cust,
  status,
  muted,
}: {
  code: string;
  item: string;
  qty: number;
  cust: string;
  status: "fulfilled" | "new" | "pending";
  muted?: boolean;
}) {
  const badge =
    status === "new"
      ? { cls: "bg-emerald-100 text-emerald-700", label: "Queued" }
      : status === "pending"
        ? { cls: "bg-slate-100 text-slate-400", label: "Waiting" }
        : { cls: "bg-slate-100 text-slate-500", label: "Shipped" };
  return (
    <div
      className={`grid grid-cols-[80px_1fr_44px_1fr_88px] border-b border-slate-200 text-[13px] ${
        muted ? "text-slate-400" : "text-slate-700"
      }`}
    >
      <div className="border-r border-slate-100 px-3 py-2 font-mono text-[12px]">{code}</div>
      <div className="truncate border-r border-slate-100 px-3 py-2">{item}</div>
      <div className="border-r border-slate-100 px-3 py-2 tabular-nums">{qty}</div>
      <div className="truncate border-r border-slate-100 px-3 py-2">{cust}</div>
      <div className="px-3 py-2">
        <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
          {badge.label}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  Stage 3: Confirmation inbox (clean Gmail-style, no retro).
 * ------------------------------------------------------------------ */
function InboxPanel({ order, active }: { order: Order; active: boolean }) {
  const itemSummary = order.lines.map((l) => `${l.qty}× ${l.name}`).join(", ");
  return (
    <div className="overflow-hidden rounded-md border border-slate-300 bg-white font-sans text-slate-800 shadow-[0_14px_40px_oklch(0_0_0_/_0.45)]">
      <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-3">
        <span className="text-lg font-semibold tracking-tight">
          <span className="text-[#4285F4]">M</span>
          <span className="text-[#EA4335]">a</span>
          <span className="text-[#FBBC05]">i</span>
          <span className="text-[#34A853]">l</span>
        </span>
        <div className="ml-3 hidden h-8 flex-1 items-center rounded-full bg-slate-100 px-4 text-[12px] text-slate-400 sm:flex">
          Search mail
        </div>
      </div>

      <motion.div
        initial={false}
        animate={active ? { backgroundColor: ["#eef6ff", "#ffffff"] } : undefined}
        transition={{ duration: 1.6, ease: "easeOut" }}
        className="flex items-start gap-3 border-b border-slate-100 px-4 py-3"
      >
        <span className={`mt-1 size-2 shrink-0 rounded-full ${active ? "bg-[#1a73e8]" : "bg-slate-300"}`} />
        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e8f0fe] text-sm font-bold text-[#1a73e8]">
          W
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-[13px] font-bold text-slate-900">Wayforé Fulfilment</span>
            <span className="ml-auto shrink-0 text-[11px] text-slate-400">
              {active ? "now" : "queued"}
            </span>
          </div>
          <p className="truncate text-[13px] font-semibold text-slate-800">
            Order {order.code} confirmed, the raven is on its way
          </p>
          <p className="truncate text-[12px] text-slate-500">
            Hi {order.customer.name.split(" ")[0]}, we&apos;ve got your order: {itemSummary}.
            Delivering to {order.customer.address}.
          </p>
          <p className="mt-0.5 truncate text-[11px] text-slate-400">to {order.customer.email}</p>
        </div>
      </motion.div>

      {[
        { from: "Guild Ledger", subj: "Weekly stock reconciliation", time: "9:41" },
        { from: "Raven Logistics", subj: "3 deliveries completed overnight", time: "Yest." },
      ].map((m) => (
        <div key={m.subj} className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 text-slate-500">
          <span className="size-2 shrink-0" />
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-sm font-semibold text-slate-500">
            {m.from[0]}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-[13px] text-slate-600">{m.from}</span>
              <span className="ml-auto shrink-0 text-[11px] text-slate-400">{m.time}</span>
            </div>
            <p className="truncate text-[13px] text-slate-500">{m.subj}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
