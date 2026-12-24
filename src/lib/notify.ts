interface VisitorInfo {
  country: string | null;
  city: string | null;
  region: string | null;
  page_referrer: string | null;
  utm_source: string | null;
  user_message: string;
}

export async function notifyNewSession(visitor: VisitorInfo) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) {
    console.warn("[notify] NTFY_TOPIC not configured, skipping notification");
    return;
  }

  const location = [visitor.city, visitor.region, visitor.country]
    .filter(Boolean)
    .join(", ") || "Unknown location";

  const source = visitor.utm_source
    ? `via ${visitor.utm_source}`
    : visitor.page_referrer
      ? `via ${visitor.page_referrer}`
      : "Direct";

  await publish(
    topic,
    { Title: `New visitor from ${location}`, Tags: "wave" },
    `${source}\n"${visitor.user_message}"`
  );
}

// One alert per distinct error every 10 minutes (per server instance), so an
// outage doesn't bury the phone or hit ntfy's rate limit.
const ALERT_INTERVAL_MS = 10 * 60 * 1000;
const lastAlert = new Map<string, number>();

export async function notifyFailure(error: string, userMessage: string) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) {
    console.warn("[notify] NTFY_TOPIC not configured, skipping failure alert");
    return;
  }

  const now = Date.now();
  if (now - (lastAlert.get(error) ?? 0) < ALERT_INTERVAL_MS) return;
  lastAlert.set(error, now);

  await publish(
    topic,
    { Title: "Resume chatbot failed", Priority: "high", Tags: "rotating_light" },
    `${error.slice(0, 900)}\n\nQuestion: "${userMessage.slice(0, 300)}"`
  );
}

export function notifySelfTestFailed(error: string) {
  return notifyOwner(
    { Title: "Chatbot self-test failed", Priority: "high", Tags: "rotating_light" },
    error.slice(0, 900)
  );
}

export function notifySelfTestOk() {
  return notifyOwner(
    { Title: "chatbot OK", Tags: "white_check_mark" },
    "Weekly heartbeat: today's self-test got a real answer."
  );
}

async function notifyOwner(headers: Record<string, string>, body: string) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) {
    console.error("[notify] NTFY_TOPIC not configured, cannot send", headers.Title);
    return false;
  }
  return publish(topic, headers, body);
}

// Returns whether ntfy accepted the message.
async function publish(topic: string, headers: Record<string, string>, body: string) {
  // Only needed if the topic is a reserved/protected topic on ntfy.sh
  // (requires an ntfy account + paid plan, or a self-hosted server with auth).
  // A plain unreserved topic ignores this header but publishing still works.
  if (process.env.NTFY_TOKEN) {
    headers.Authorization = `Bearer ${process.env.NTFY_TOKEN}`;
  }

  try {
    const res = await fetch(`https://ntfy.sh/${topic}`, {
      method: "POST",
      headers,
      body,
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("[notify] ntfy returned", res.status);
    return res.ok;
  } catch (err) {
    // Best-effort — don't break the chat
    console.error("[notify] Failed to send:", err);
    return false;
  }
}
