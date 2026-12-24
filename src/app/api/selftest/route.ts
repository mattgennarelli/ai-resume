import { createHash, timingSafeEqual } from "node:crypto";
import { convertToModelMessages } from "ai";
import { generateReply, describeError } from "@/lib/chat";
import { notifySelfTestFailed, notifySelfTestOk } from "@/lib/notify";

// Run daily by the cron job in vercel.json. It asks a real question through the
// same model code visitors use, and is deliberately not logged as a visitor.
export const maxDuration = 200;

const QUESTION = "What has Matt built?";
const RETRY_DELAY_MS = 60_000;

// Vercel sends CRON_SECRET as a bearer token on cron requests.
function isAuthorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("[selftest] CRON_SECRET is not set; refusing to run");
    return false;
  }
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(
    hash(req.headers.get("authorization") ?? ""),
    hash(`Bearer ${secret}`)
  );
}

// Returns null if the chatbot answered, otherwise the real error.
async function askOnce() {
  try {
    const messages = await convertToModelMessages([
      { role: "user", parts: [{ type: "text", text: QUESTION }] },
    ]);
    let answer = "";
    const { error } = await generateReply(messages, (text) => {
      answer += text;
    });
    return error ?? (answer.trim() ? null : "No answer");
  } catch (err) {
    return describeError(err);
  }
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return new Response("Unauthorized", { status: 401 });
  }

  let error = await askOnce();
  if (error) {
    console.warn("[selftest] First attempt failed, retrying:", error);
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    error = await askOnce();
  }

  if (error) {
    console.error("[selftest] Chatbot is failing:", error);
    const alerted = await notifySelfTestFailed(error);
    return Response.json({ ok: false, alerted, error }, { status: 500 });
  }

  // Monday heartbeat: if it stops arriving, the check itself has died.
  const isMonday = new Date().getUTCDay() === 1;
  const notified = isMonday ? await notifySelfTestOk() : false;
  return Response.json({ ok: true, notified });
}
