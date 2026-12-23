import "server-only";
import crypto from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import type { Prisma } from "@prisma/client";
import { assistantPrompt, describePage, isSitePage, PHONE } from "@/content/assistant";
import { prisma } from "./db";
import { appUrl, esc, sendMail } from "./mail";
import { feeTable, getSetting, money, shortlistLimit } from "./market";
import { rateLimit } from "./rate-limit";
import { cardRequired } from "./tradesman";
import { chatHandoverSchema } from "./validation";

// The website chat assistant: Claude, answering only from src/content/assistant.ts. Chats are stored
// so visitors can carry on where they left off and admins can read them at /admin/chats.

/** The chat appears on the site only when an Anthropic API key is set. */
export const chatEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

const model = () => process.env.CHAT_MODEL || "claude-opus-5-6";
export const dailyLimit = () => Number(process.env.CHAT_DAILY_LIMIT) || 300;
export const CHAT_KEEP_DAYS = 90;
const MAX_QUESTIONS_PER_CHAT = 40;
const MAX_HANDOVERS_PER_CHAT = 3;
const MAX_STEPS = 4; // model calls for one answer
const DAY = 86_400_000;

const REACH_US = `You can call us on ${PHONE} or use the [contact page](/contact-us).`;
const UNAVAILABLE = `Sorry, I can't answer right now. ${REACH_US}`;
const DECLINED = `Sorry, I can't help with that one. ${REACH_US}`;

export type ChatEvent =
  | { type: "text"; text: string } // more of the answer
  | { type: "replace"; text: string } // throw away what's been shown and use this
  | { type: "status"; text: string }
  | { type: "notice"; text: string } // from the site, not the assistant
  | { type: "done" };

type Message = Anthropic.Beta.BetaMessageParam;
type Block = Anthropic.Beta.BetaContentBlock;
type ToolCall = Anthropic.Beta.BetaToolUseBlock;
type ToolResult = Anthropic.Beta.BetaToolResultBlockParam;

let api: Anthropic | null = null;
const client = () => (api ??= new Anthropic({ timeout: 60_000 }));

// ---------------------------------------------------------------- Chats

const hash = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

export const findChat = (token: string | undefined) =>
  token ? prisma.chatConversation.findUnique({ where: { tokenHash: hash(token) } }) : Promise.resolve(null);

export async function startChat(page?: string) {
  await deleteOldChats();
  const token = crypto.randomBytes(32).toString("base64url");
  const chat = await prisma.chatConversation.create({
    data: { tokenHash: hash(token), startPage: page && describePage(page) ? page : null },
  });
  return { chat, token };
}

export const chatMessages = (chatId: string) =>
  prisma.chatMessage.findMany({ where: { chatId }, orderBy: { createdAt: "asc" }, select: { id: true, role: true, text: true } });

export const deleteOldChats = () =>
  prisma.chatConversation.deleteMany({ where: { lastMessageAt: { lt: new Date(Date.now() - CHAT_KEEP_DAYS * DAY) } } });

export const answersToday = () =>
  prisma.chatMessage.count({ where: { role: "ASSISTANT", createdAt: { gte: new Date(Date.now() - DAY) } } });

/** Returns why this chat can't take another question, or null if it can. */
export async function limitReached(chatId: string) {
  const [asked, today] = await Promise.all([prisma.chatMessage.count({ where: { chatId, role: "VISITOR" } }), answersToday()]);
  if (asked >= MAX_QUESTIONS_PER_CHAT) return `This chat has got quite long. Please start a new one, or call us on ${PHONE}.`;
  if (today >= dailyLimit()) {
    await saveProblem(`The daily limit of ${dailyLimit()} answers was reached. Raise CHAT_DAILY_LIMIT in Railway if this keeps happening.`);
    return `The assistant is very busy today. Please call us on ${PHONE} or use the contact page.`;
  }
  return null;
}

// ---------------------------------------------------------------- Problems shown to admins

/** Remembers the latest failure so /admin/chats can tell the owner why the assistant isn't answering. */
const saveProblem = (text: string) => {
  const value = JSON.stringify({ at: new Date().toISOString(), text });
  return prisma.setting.upsert({ where: { key: "chat.problem" }, update: { value }, create: { key: "chat.problem", value } });
};

/** The latest failure, unless the assistant has answered someone since. */
export async function currentProblem(): Promise<{ at: string; text: string } | null> {
  const saved = await getSetting("chat.problem", "");
  if (!saved) return null;
  const problem = JSON.parse(saved) as { at: string; text: string };
  const since = await prisma.chatMessage.findFirst({ where: { role: "ASSISTANT", createdAt: { gt: new Date(problem.at) } }, select: { id: true } });
  return since ? null : problem;
}

function explain(e: unknown) {
  const text = e instanceof Error ? e.message : String(e);
  if (/credit balance/i.test(text)) return "The Anthropic account has run out of credit. Add credit under Billing in the Claude Console.";
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) {
    return "Anthropic didn't accept the API key. Check ANTHROPIC_API_KEY in Railway.";
  }
  if (e instanceof Anthropic.NotFoundError) return `The model "${model()}" wasn't found. Check CHAT_MODEL in Railway.`;
  if (e instanceof Anthropic.RateLimitError) return "Too many questions arrived at once for the Anthropic account's limits.";
  return `The assistant couldn't answer: ${text.slice(0, 300)}`;
}

// ---------------------------------------------------------------- Prompt

async function systemPrompt(page: string | undefined, role: string | undefined): Promise<Anthropic.Beta.BetaTextBlockParam[]> {
  const [fees, limit, categories, notes] = await Promise.all([
    feeTable(),
    shortlistLimit(),
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], include: { subCategories: { orderBy: { id: "asc" } } } }),
    getSetting("chat.notes", ""),
  ]);
  const text = assistantPrompt({
    fees: fees.map((f) => ({ label: f.label, hint: f.hint, fee: money(f.fee) })),
    shortlistLimit: limit,
    trades: categories.map((c) => ({ id: c.id, name: c.name, services: c.subCategories.map((s) => s.name) })),
    cardRequired: cardRequired(),
    notes,
  });
  const where = page && describePage(page);
  const who = role === "CUSTOMER" ? "They're logged in as a customer." : role === "TRADESMAN" ? "They're logged in as a tradesman." : role ? "They're logged in." : "They aren't logged in.";
  return [
    // The long part is the same for everyone, so it's cached: repeat questions cost far less.
    { type: "text", text, cache_control: { type: "ephemeral" } },
    { type: "text", text: `# This visitor\n\n${where ? `They're on this page: ${where}. ` : ""}${who}` },
  ];
}

/**
 * Earlier messages as the model needs them. Answers that used a tool are sent back with the tool call,
 * so the assistant knows what it really did and doesn't learn to claim it sent something.
 */
async function history(chatId: string): Promise<Message[]> {
  const past = await prisma.chatMessage.findMany({ where: { chatId, role: { not: "NOTICE" }, refused: false }, orderBy: { createdAt: "asc" } });
  return past.flatMap((m) =>
    m.turns ? (m.turns as unknown as Message[]) : [{ role: m.role === "VISITOR" ? ("user" as const) : ("assistant" as const), content: m.text }],
  );
}

/**
 * Checks links while the answer is streaming: holds back an unfinished [link](…) until it's complete,
 * and keeps only the words if the link isn't to a page on this site.
 */
function linkChecker() {
  let held = "";
  const check = (s: string) => s.replace(/\[([^[\]\n]+)\]\(([^()\s]*)\)/g, (link, words, href) => (isSitePage(href) ? link : words));
  return {
    push(text: string) {
      held += text;
      const open = held.search(/\[[^[\]\n]{0,120}(\](\([^()\s]{0,200})?)?$/);
      const ready = open < 0 ? held : held.slice(0, open);
      held = held.slice(ready.length);
      return check(ready);
    },
    end() {
      const rest = check(held);
      held = "";
      return rest;
    },
  };
}

// ---------------------------------------------------------------- Passing a message to the team

const HANDOVER_TOOL: Anthropic.Beta.BetaTool = {
  name: "send_message_to_team",
  description:
    "Sends the visitor's message and contact details to the Builders Terminal team, who will get back to them. Use it once the visitor has given their name, a phone number or email address, and what they want to say, and wants it sent. It sends straight away and can't be undone.",
  input_schema: {
    type: "object",
    properties: {
      name: { type: "string", description: "The visitor's name, as they typed it" },
      email: { type: "string", description: "The visitor's email address, exactly as they typed it. Leave out if not given." },
      phone: { type: "string", description: "The visitor's UK phone number, as they typed it. Leave out if not given." },
      message: { type: "string", description: "What the visitor wants the team to know or do, in a few plain sentences, using only what they said" },
    },
    required: ["name", "message"],
    additionalProperties: false,
  },
  eager_input_streaming: true,
};

const digits = (s: string) => s.replace(/\D/g, "").replace(/^(0044|44|0)/, "");

async function sendToTeam(input: unknown, chatId: string, ip: string): Promise<{ sent: boolean; result: string }> {
  const no = (result: string) => ({ sent: false, result: `Not sent. ${result}` });
  const parsed = chatHandoverSchema.safeParse(input);
  if (!parsed.success) return no(parsed.error.issues.map((i) => `${i.path.join(".") || "input"}: ${i.message}`).join(". "));
  const { name, email = "", phone = "", message } = parsed.data;

  // The details must be the visitor's own words, never the model's guess.
  const typed = (await prisma.chatMessage.findMany({ where: { chatId, role: "VISITOR" }, select: { text: true } })).map((m) => m.text).join("\n");
  if (email && !typed.toLowerCase().includes(email)) return no("The visitor hasn't typed that email address in this chat. Ask them for it.");
  if (phone && !typed.replace(/\D/g, "").includes(digits(phone))) return no("The visitor hasn't typed that phone number in this chat. Ask them for it.");

  const already = await prisma.contactMessage.count({ where: { chatId } });
  if (already >= MAX_HANDOVERS_PER_CHAT || !rateLimit(`contact:${ip}`, 5, 60 * 60 * 1000)) {
    return no(`Too many messages have been sent from here. Give the visitor the phone number, ${PHONE}.`);
  }

  await prisma.contactMessage.create({ data: { name, email, phone, message, chatId } });
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (to) {
    void sendMail(
      to,
      `Website chat: message from ${name}`,
      `<p><strong>${esc(name)}</strong> &middot; ${esc([email, phone].filter(Boolean).join(" · "))}</p><p>${esc(message).replace(/\n/g, "<br>")}</p><p><a href="${appUrl(`/admin/chats?id=${chatId}`)}">Read the chat</a> &middot; <a href="${appUrl("/admin/messages")}">All messages</a></p>`,
    );
  }
  return { sent: true, result: "Sent. The team has the message and will get back to the visitor." };
}

// ---------------------------------------------------------------- Answering

type Answer = { text: string; turns?: Message[]; usage: Prisma.JsonObject } | "refused";

/**
 * If the first model declined partway and another took over, its unfinished thinking and tool calls must
 * not be used or sent back.
 */
function usable(content: Block[]) {
  const handedOver = content.findLastIndex((b) => b.type === "fallback");
  return content.filter((b, i) => i >= handedOver || !["thinking", "redacted_thinking", "tool_use"].includes(b.type));
}

async function generate(chatId: string, system: Anthropic.Beta.BetaTextBlockParam[], ip: string, emit: (e: ChatEvent) => void): Promise<Answer> {
  const messages = await history(chatId);
  const signal = AbortSignal.timeout(90_000);
  // Safety checks can stop an answer by mistake; "default" lets another Claude model finish it. Haiku doesn't have this.
  const fallback = model().includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01" as const], fallbacks: "default" as const };
  const usage = { model: model(), input: 0, cacheWrite: 0, cacheRead: 0, output: 0 };
  const turns: Message[] = [];
  let text = "";
  let sent = false;
  let badInput = 0;

  const show = (more: string) => {
    if (!more) return;
    text += more;
    emit({ type: "text", text: more });
  };

  try {
    for (let step = 0; step < MAX_STEPS; step++) {
      const before = text;
      const links = linkChecker();
      let message: Anthropic.Beta.BetaMessage;
      try {
        const stream = client().beta.messages.stream(
          {
            model: model(),
            max_tokens: 5000, // includes the model's thinking
            thinking: { type: "adaptive" },
            output_config: { effort: "low" },
            system,
            tools: [HANDOVER_TOOL],
            messages,
            ...fallback,
          },
          { signal },
        );
        stream.on("text", (delta) => {
          if (text === before && before) show("\n\n");
          show(links.push(delta));
        });
        message = await stream.finalMessage();
      } catch (e) {
        // Anything but an API error means the tool's input arrived broken: ask again.
        if (e instanceof Anthropic.APIError || ++badInput > 2) throw e;
        text = before;
        emit({ type: "replace", text });
        step--;
        continue;
      }
      show(links.end());

      usage.model = message.model;
      usage.input += message.usage.input_tokens;
      usage.cacheWrite += message.usage.cache_creation_input_tokens ?? 0;
      usage.cacheRead += message.usage.cache_read_input_tokens ?? 0;
      usage.output += message.usage.output_tokens;

      if (message.stop_reason === "refusal") {
        if (sent) break;
        return "refused";
      }

      const content = usable(message.content);
      if (message.stop_reason !== "tool_use") {
        const own = text.slice(before.length).trim();
        if (!own) {
          if (before) break;
          throw new Error(`empty answer (stop reason: ${message.stop_reason})`);
        }
        turns.push({ role: "assistant", content: own });
        return { text: text.trim(), turns: turns.length > 1 ? turns : undefined, usage };
      }

      const results: ToolResult[] = [];
      for (const call of content.filter((b): b is ToolCall => b.type === "tool_use")) {
        emit({ type: "status", text: "Passing your message to the team…" });
        const r = call.name === HANDOVER_TOOL.name ? await sendToTeam(call.input, chatId, ip) : { sent: false, result: "There is no such tool." };
        sent ||= r.sent;
        results.push({ type: "tool_result", tool_use_id: call.id, content: r.result, is_error: !r.sent });
      }
      messages.push({ role: "assistant", content }, { role: "user", content: results });
      // Stored without the model's thinking, which can't be sent back in a later request on its own.
      turns.push({ role: "assistant", content: content.filter((b) => b.type === "tool_use" || (b.type === "text" && b.text)) }, { role: "user", content: results });
    }
  } catch (e) {
    if (!sent) throw e;
    console.error("[chat] failed after the message was sent:", e);
  }

  if (!sent) {
    if (!text.trim()) throw new Error("no answer after several steps");
    return { text: text.trim(), turns, usage };
  }
  // The message reached the team but the model didn't finish its reply, so confirm it ourselves.
  const confirm = "Thanks, I've passed your message to the team and they'll get back to you.";
  emit({ type: "replace", text: confirm });
  return { text: confirm, turns: [...turns, { role: "assistant", content: confirm }], usage };
}

/** Saves a visitor's question, streams the answer through `emit` and saves that too. Never throws. */
export async function answer(
  chatId: string,
  question: string,
  visitor: { page?: string; role?: string; ip: string },
  emit: (e: ChatEvent) => void,
) {
  const notice = async (text: string) => {
    emit({ type: "replace", text: "" });
    emit({ type: "notice", text });
    await prisma.chatMessage.create({ data: { chatId, role: "NOTICE", text } });
  };
  try {
    const asked = await prisma.chatMessage.create({ data: { chatId, role: "VISITOR", text: question } });
    await prisma.chatConversation.update({ where: { id: chatId }, data: { lastMessageAt: new Date() } });
    const reply = await generate(chatId, await systemPrompt(visitor.page, visitor.role), visitor.ip, emit);
    if (reply === "refused") {
      await prisma.chatMessage.update({ where: { id: asked.id }, data: { refused: true } });
      await notice(DECLINED);
    } else {
      await prisma.chatMessage.create({
        data: { chatId, role: "ASSISTANT", text: reply.text, usage: reply.usage, turns: reply.turns as unknown as Prisma.InputJsonValue | undefined },
      });
    }
  } catch (e) {
    console.error("[chat]", e);
    await saveProblem(explain(e)).catch(() => {});
    await notice(UNAVAILABLE).catch(() => {});
  }
  emit({ type: "done" });
}
