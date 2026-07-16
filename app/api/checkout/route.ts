import { NextResponse } from "next/server";

// Server-side proxy to the n8n order webhook. Living here (not in the browser)
// keeps the real webhook URL out of dev-tools / the network tab. The live n8n
// workflow requires four fields — name, email, phone, address — and rejects the
// order with a 400 if any are missing, so we mirror that validation here. That
// way the form behaves identically whether or not a webhook is wired up.

type Customer = {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
};

const REQUIRED = ["name", "email", "phone", "address"] as const;

export async function POST(req: Request) {
  let payload: { customer?: Customer; code?: string } & Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Malformed request body." }, { status: 400 });
  }

  const customer = (payload?.customer ?? {}) as Customer;

  // The four fields n8n validates. Missing any → 400, same as the live flow.
  const missing = REQUIRED.filter((f) => !String(customer[f] ?? "").trim());
  if (missing.length > 0) {
    return NextResponse.json(
      { error: `Missing required field(s): ${missing.join(", ")}.` },
      { status: 400 },
    );
  }

  // Email must be well-formed — the workflow drops malformed addresses.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email!.trim())) {
    return NextResponse.json(
      { error: "That email address doesn't look valid." },
      { status: 400 },
    );
  }

  const webhook = process.env.N8N_WEBHOOK_URL;

  // Demo mode: no webhook configured, so simulate a successful acceptance and
  // let the on-page automation carry the story. Set N8N_WEBHOOK_URL to go live.
  if (!webhook) {
    return NextResponse.json({ ok: true, mode: "demo", code: payload?.code });
  }

  try {
    const upstream = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      // Don't let a slow workflow hang the request forever.
      signal: AbortSignal.timeout(8000),
    });
    if (!upstream.ok) {
      return NextResponse.json(
        { error: `Automation rejected the order (${upstream.status}).` },
        { status: 502 },
      );
    }
    return NextResponse.json({ ok: true, mode: "live", code: payload?.code });
  } catch {
    return NextResponse.json(
      { error: "Couldn't reach the automation service." },
      { status: 502 },
    );
  }
}
