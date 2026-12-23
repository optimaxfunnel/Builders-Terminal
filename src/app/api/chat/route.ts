import { cookies } from "next/headers";
import { answer, chatEnabled, chatMessages, findChat, limitReached, startChat, type ChatEvent } from "@/lib/assistant";
import { getSession } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { chatMessageSchema } from "@/lib/validation";

const COOKIE = "bt_chat";
const HOUR = 60 * 60 * 1000;
const answering = new Set<string>(); // chats with an answer in progress

const currentChat = async () => findChat((await cookies()).get(COOKIE)?.value);

/** The visitor's chat so far. */
export async function GET() {
  if (!chatEnabled()) return fail("Chat isn't available.", 503);
  const chat = await currentChat();
  return ok({ ok: true, messages: chat ? await chatMessages(chat.id) : [] });
}

/** Ask a question. The answer streams back as one JSON event per line. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!chatEnabled()) return fail("Chat isn't available.", 503);
  const parsed = chatMessageSchema.safeParse(await readJson(req));
  if (!parsed.success) return fail(parsed.error.issues[0].message, 422);
  const ip = clientIp(req);
  if (!rateLimit(`chat:${ip}`, 30, HOUR / 4)) return fail("You're sending messages very quickly. Please wait a few minutes.", 429);

  const { message, page } = parsed.data;
  let chat = await currentChat();
  const store = await cookies();
  if (!chat) {
    if (!rateLimit(`chat-new:${ip}`, 10, HOUR)) return fail("You've started a lot of chats. Please try again later.", 429);
    const started = await startChat(page);
    chat = started.chat;
    store.set(COOKIE, started.token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/api/chat",
      maxAge: 60 * 60 * 24,
      secure: process.env.NODE_ENV === "production",
    });
  }
  const { id } = chat;
  if (answering.has(id)) return fail("Please wait for the answer to your last message.", 409);
  answering.add(id);
  try {
    const limit = await limitReached(id);
    if (limit) {
      answering.delete(id);
      return fail(limit, 429);
    }
  } catch (e) {
    answering.delete(id);
    throw e;
  }
  const role = (await getSession())?.role;

  const encoder = new TextEncoder();
  let open = true;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      // If the visitor closes the page, the answer still finishes and is saved.
      const emit = (e: ChatEvent) => {
        if (open) controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
      };
      try {
        await answer(id, message, { page, role, ip }, emit);
      } finally {
        answering.delete(id);
        if (open) controller.close();
      }
    },
    cancel() {
      open = false;
    },
  });
  return new Response(body, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform", // no-transform stops compression from holding text back
      "X-Accel-Buffering": "no",
    },
  });
}

/** Start again with an empty chat. The old one stays in the admin area until it expires. */
export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  (await cookies()).delete({ name: COOKIE, path: "/api/chat" });
  return ok();
}
