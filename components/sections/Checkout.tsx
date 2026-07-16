"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Input } from "@/components/ui/8bit/input";
import { Sprite } from "@/components/pixel/Sprite";
import { Coin } from "@/components/pixel/Coin";
import { martialHero } from "@/lib/sprites";
import { CATALOG_BY_ID } from "@/lib/catalog";
import { useShop, type Customer } from "@/lib/shop-store";
import { playSfx } from "@/lib/audio";

// Blank form state.
const EMPTY: Customer = { name: "", email: "", phone: "", address: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Checkout() {
  const {
    cart,
    inventory,
    setQty,
    remove,
    cartTotal,
    placeOrder,
    order,
    status,
    error,
    reset,
  } = useShop();

  const [customer, setCustomer] = useState<Customer>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Customer, string>>>(
    {},
  );
  // Guardian animation state — idle until a submit, then a single attack swing.
  const [guardian, setGuardian] = useState("idle");
  const submitting = status === "submitting";

  // NOTE: the hand-off scroll is owned by the Automation section's sequencer,
  // which walks the viewer through database → spreadsheet → inbox. Scrolling
  // from here too would fight it.

  function set<K extends keyof Customer>(key: K, value: string) {
    setCustomer((c) => ({ ...c, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(c: Customer) {
    const e: Partial<Record<keyof Customer, string>> = {};
    if (!c.name.trim()) e.name = "The delivery raven needs a name.";
    if (!c.email.trim()) e.email = "An email is required.";
    else if (!EMAIL_RE.test(c.email.trim())) e.email = "That email looks off.";
    if (!c.phone.trim()) e.phone = "A phone number is required.";
    if (!c.address.trim()) e.address = "Where should the raven land?";
    return e;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (submitting) return;
    const e = validate(customer);
    setErrors(e);
    if (Object.keys(e).length > 0 || cart.length === 0) return;

    // Guardian strikes to seal the contract.
    setGuardian("attack1");
    const ok = await placeOrder(customer);
    if (ok) {
      playSfx("success");
      setCustomer(EMPTY);
    }
  }

  const placed = !!order;

  return (
    <section
      id="checkout"
      className="relative border-t-4 border-border/60 bg-[oklch(0.2_0.024_156)] py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[1100px] px-6 sm:px-10">
        {/* Header */}
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="retro mb-4 text-[10px] uppercase tracking-[0.16em] text-primary">
              The Trading Post
            </p>
            <h2 className="font-heading text-[clamp(1.1rem,2.6vw,1.7rem)] leading-relaxed text-foreground">
              Seal the contract
            </h2>
          </div>
          {/* Shopkeeper's champion — swings when the order is sealed.
              Beside the heading from sm up; on mobile it gets its own row
              below so it stays visible without crushing the headline. */}
          <div className="hidden shrink-0 sm:block">
            <Sprite
              def={martialHero}
              state={guardian}
              height={150}
              flip
              onEnd={() => setGuardian("idle")}
            />
          </div>
        </div>

        <div className="mt-6 flex justify-center sm:hidden">
          <Sprite
            def={martialHero}
            state={guardian}
            height={110}
            flip
            onEnd={() => setGuardian("idle")}
          />
        </div>

        {placed ? (
          <Confirmation
            onReset={reset}
            email={order!.customer.email}
            code={order!.code}
          />
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_1fr]">
              {/* ---- Satchel ---- */}
              <div className="border-y-6 border-border bg-card p-5">
                <h3 className="retro mb-4 text-[11px] text-foreground">
                  Your Satchel
                </h3>
                {cart.length === 0 ? (
                  <div className="py-10 text-center">
                    <p className="text-sm text-muted-foreground">
                      Empty. Add a few wares from the stall above to place an
                      order.
                    </p>
                    <button
                      onClick={() =>
                        document
                          .getElementById("shop")
                          ?.scrollIntoView({ behavior: "smooth" })
                      }
                      className="retro mt-4 text-[9px] text-primary underline-offset-4 hover:underline"
                    >
                      ◄ back to the stall
                    </button>
                  </div>
                ) : (
                  <>
                    <ul className="divide-y divide-border/50">
                      {cart.map((line) => {
                        const p = CATALOG_BY_ID[line.id];
                        const stock = inventory[line.id] ?? 0;
                        return (
                          <li
                            key={line.id}
                            className="flex items-center gap-3 py-3"
                          >
                            <div className="grid size-12 shrink-0 place-items-center overflow-hidden border border-border bg-[oklch(0.16_0.02_155)]">
                              <Sprite
                                def={p.visual.def}
                                state="idle"
                                height={34}
                                style={
                                  p.visual.hue
                                    ? { filter: `hue-rotate(${p.visual.hue}deg) saturate(1.25)` }
                                    : undefined
                                }
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-foreground">
                                {p.name}
                              </p>
                              <p className="font-mono text-[11px] text-muted-foreground">
                                {p.stat}
                              </p>
                            </div>
                            <QtyStepper
                              qty={line.qty}
                              max={stock}
                              onChange={(q) => setQty(line.id, q)}
                            />
                            <span className="inline-flex w-16 items-center justify-end gap-1 font-heading text-[11px] text-foreground">
                              <Coin size={12} />
                              {p.price * line.qty}
                            </span>
                            <button
                              onClick={() => remove(line.id)}
                              aria-label={`Remove ${p.name}`}
                              className="grid size-6 place-items-center text-muted-foreground transition-colors hover:text-destructive"
                            >
                              ✕
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="mt-4 space-y-2 border-t-2 border-border pt-4 text-sm">
                      <Row label="Subtotal" value={cartTotal} />
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span>Delivery by raven</span>
                        <span className="retro text-[9px] text-primary">
                          FREE
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1 text-foreground">
                        <span className="retro text-[10px]">TOTAL</span>
                        <span className="inline-flex items-center gap-1.5 font-heading text-sm">
                          <Coin size={15} />
                          {cartTotal}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* ---- Form ---- */}
              <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
                <Field
                  label="Name"
                  value={customer.name}
                  onChange={(v) => set("name", v)}
                  error={errors.name}
                  autoComplete="name"
                  placeholder="Sir Reginald of Ashford"
                />
                <Field
                  label="Email"
                  type="email"
                  value={customer.email}
                  onChange={(v) => set("email", v)}
                  error={errors.email}
                  autoComplete="email"
                  placeholder="reginald@ashford.realm"
                />
                <Field
                  label="Phone"
                  type="tel"
                  value={customer.phone}
                  onChange={(v) => set("phone", v)}
                  error={errors.phone}
                  autoComplete="tel"
                  placeholder="+1 555 018 2024"
                />
                <Field
                  label="Delivery address"
                  value={customer.address}
                  onChange={(v) => set("address", v)}
                  error={errors.address}
                  autoComplete="street-address"
                  placeholder="12 Windmere Lane, Ashford"
                />

                {error && (
                  <p
                    role="alert"
                    className="border-l-0 border-y-2 border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || cart.length === 0}
                  className="retro group relative mt-1 inline-flex items-center justify-center gap-2 bg-primary px-6 py-4 text-[11px] text-primary-foreground shadow-[0_6px_0_oklch(0.55_0.11_80)] transition-transform active:translate-y-1 active:shadow-[0_2px_0_oklch(0.55_0.11_80)] disabled:pointer-events-none disabled:opacity-50"
                >
                  {submitting ? "Sealing…" : "Place the order"}
                  {!submitting && (
                    <span
                      aria-hidden
                      className="transition-transform group-hover:translate-x-1"
                    >
                      ▸
                    </span>
                  )}
                </button>
                <p className="text-center text-[11px] text-muted-foreground">
                  Four fields, all required. The automation validates every one.
                </p>
              </form>
          </div>
        )}
      </div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between text-muted-foreground">
      <span>{label}</span>
      <span className="inline-flex items-center gap-1.5 text-foreground">
        <Coin size={12} />
        {value}
      </span>
    </div>
  );
}

function QtyStepper({
  qty,
  max,
  onChange,
}: {
  qty: number;
  max: number;
  onChange: (q: number) => void;
}) {
  return (
    <div className="flex items-center border border-border">
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => onChange(qty - 1)}
        className="grid size-7 place-items-center text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        –
      </button>
      <span className="w-7 text-center font-mono text-xs text-foreground">
        {qty}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={qty >= max}
        onClick={() => onChange(qty + 1)}
        className="grid size-7 place-items-center text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-30"
      >
        +
      </button>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  const id = label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="retro text-[9px] uppercase tracking-wide text-muted-foreground"
      >
        {label}
      </label>
      <Input
        id={id}
        font="normal"
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 bg-[oklch(0.16_0.02_155)] px-3 text-sm text-foreground placeholder:text-[oklch(0.6_0.02_150)]"
      />
      {error && (
        <span className="text-xs text-destructive" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

function Confirmation({
  code,
  email,
  onReset,
}: {
  code: string;
  email: string;
  onReset: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto mt-10 max-w-xl border-y-6 border-primary bg-card p-8 text-center"
    >
      <p className="retro text-[10px] uppercase tracking-widest text-primary">
        Order {code} placed
      </p>
      <h3 className="mt-4 text-lg font-semibold text-foreground">
        The automation has the order.
      </h3>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        Watch it flow through the inventory database, the fulfilment
        spreadsheet, and a confirmation email to{" "}
        <span className="text-foreground">{email}</span>. It plays out live,
        just below.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() =>
            document
              .getElementById("automation")
              ?.scrollIntoView({ behavior: "smooth" })
          }
          className="retro bg-primary px-5 py-3 text-[10px] text-primary-foreground shadow-[0_5px_0_oklch(0.55_0.11_80)] transition-transform active:translate-y-0.5"
        >
          Watch it process ▼
        </button>
        <button
          onClick={onReset}
          className="retro px-5 py-3 text-[10px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          start another order
        </button>
      </div>
    </motion.div>
  );
}
