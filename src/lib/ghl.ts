import "server-only";

// GoHighLevel (LeadConnector) API v2. The app keeps GHL in step so your CRM, pipelines,
// workflows and email history stay in one place.
//
// Settings (server environment variables, set by the account owner, never committed):
//   GHL_API_TOKEN               Private Integration token (Settings > Private Integrations)
//   GHL_LOCATION_ID             Sub-account id, e.g. 8a0ygvwv4OlEiXgg9zpS
//   GHL_TRADE_PIPELINE_ID       "Tradesman Applications" pipeline id
//   GHL_STAGE_NEW / GHL_STAGE_APPROVED / GHL_STAGE_REJECTED / GHL_STAGE_CHANGES   stage ids in that pipeline
// Without GHL_API_TOKEN every function here is a no-op, so local development needs no GHL access.

const BASE = "https://services.leadconnectorhq.com";
const VERSION = "2021-07-28";

export const ghlEnabled = () => Boolean(process.env.GHL_API_TOKEN && process.env.GHL_LOCATION_ID);

async function call<T = unknown>(method: string, path: string, body?: unknown): Promise<T | null> {
  if (!ghlEnabled()) return null;
  try {
    const res = await fetch(BASE + path, {
      method,
      headers: {
        Authorization: `Bearer ${process.env.GHL_API_TOKEN}`,
        Version: VERSION,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error(`[ghl] ${method} ${path} -> ${res.status} ${(await res.text()).slice(0, 300)}`);
      return null;
    }
    return (await res.json().catch(() => ({}))) as T;
  } catch (e) {
    console.error(`[ghl] ${method} ${path} failed`, e);
    return null;
  }
}

type Person = { email: string; firstName: string; lastName: string; phone?: string | null; role?: string };

/** Creates or updates the GHL contact for this person. Returns the GHL contact id, or null. */
export async function syncContact(p: Person, opts: { addTags?: string[]; removeTags?: string[] } = {}): Promise<string | null> {
  const roleTag = p.role === "TRADESMAN" ? "tradesman" : p.role === "CUSTOMER" ? "customer" : undefined;
  const r = await call<{ contact?: { id: string } }>("POST", "/contacts/upsert", {
    locationId: process.env.GHL_LOCATION_ID,
    email: p.email,
    firstName: p.firstName,
    lastName: p.lastName,
    ...(p.phone ? { phone: p.phone } : {}),
    source: "Builders Terminal app",
    tags: [roleTag, ...(opts.addTags ?? [])].filter(Boolean),
  });
  const id = r?.contact?.id ?? null;
  if (id && opts.removeTags?.length) await call("DELETE", `/contacts/${id}/tags`, { tags: opts.removeTags });
  return id;
}

type TradeStage = "NEW" | "APPROVED" | "REJECTED" | "CHANGES";

/** Puts the tradesman's application opportunity at the given stage, creating it if needed. */
export async function setTradeApplicationStage(contactId: string | null, name: string, stage: TradeStage) {
  const pipelineId = process.env.GHL_TRADE_PIPELINE_ID;
  const stageId = process.env[`GHL_STAGE_${stage}`];
  if (!contactId || !pipelineId || !stageId) return;
  const found = await call<{ opportunities?: { id: string }[] }>(
    "GET",
    `/opportunities/search?location_id=${encodeURIComponent(process.env.GHL_LOCATION_ID!)}&pipeline_id=${encodeURIComponent(pipelineId)}&contact_id=${encodeURIComponent(contactId)}`,
  );
  const existing = found?.opportunities?.[0];
  const status = stage === "REJECTED" ? "lost" : stage === "APPROVED" ? "won" : "open";
  if (existing) {
    await call("PUT", `/opportunities/${existing.id}`, { pipelineStageId: stageId, status });
  } else {
    await call("POST", "/opportunities/", {
      locationId: process.env.GHL_LOCATION_ID,
      pipelineId,
      pipelineStageId: stageId,
      contactId,
      name,
      status,
    });
  }
}

/** Sends an email through GHL Conversations (so it appears on the contact). Returns true if GHL accepted it. */
export async function sendGhlEmail(to: Person, subject: string, html: string): Promise<boolean> {
  const contactId = await syncContact(to);
  if (!contactId) return false;
  const r = await call("POST", "/conversations/messages", { type: "Email", contactId, subject, html });
  return r !== null;
}
