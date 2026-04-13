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

  const headers: Record<string, string> = {
    Title: `New visitor from ${location}`,
    Tags: "wave",
  };
  // Only needed if the topic is a reserved/protected topic on ntfy.sh
  // (requires an ntfy account + paid plan, or a self-hosted server with auth).
  // A plain unreserved topic ignores this header but publishing still works.
  if (process.env.NTFY_TOKEN) {
    headers.Authorization = `Bearer ${process.env.NTFY_TOKEN}`;
  }

  try {
    await fetch(`https://ntfy.sh/${topic}`, {
      method: "POST",
      headers,
      body: `${source}\n"${visitor.user_message}"`,
    });
  } catch {
    // Best-effort — don't break the chat
  }
}
