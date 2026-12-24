import { convertToModelMessages } from "ai";
import { after } from "next/server";
import { generateReply, describeError, FALLBACK_MESSAGE } from "@/lib/chat";
import { logInteraction } from "@/lib/logger";
import { notifyNewSession, notifyFailure } from "@/lib/notify";

// Caps request body size — not a rate limit, just a backstop so a single
// oversized paste (or a direct curl to the endpoint) can't burn a huge
// chunk of the Gemini quota in one request. 32KB comfortably covers a long
// multi-turn resume-chat conversation.
const MAX_BODY_BYTES = 32 * 1024;

class PayloadTooLargeError extends Error {}

async function readJsonWithLimit(req: Request, maxBytes: number) {
  const contentLength = req.headers.get("content-length");
  if (contentLength && Number(contentLength) > maxBytes) {
    throw new PayloadTooLargeError();
  }

  if (!req.body) {
    return JSON.parse(await req.text());
  }

  // Content-Length can be absent or spoofed on a direct request, so also
  // enforce the cap while actually reading the stream.
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > maxBytes) {
      await reader.cancel();
      throw new PayloadTooLargeError();
    }
    chunks.push(value);
  }

  const body = Buffer.concat(chunks.map((c) => Buffer.from(c))).toString("utf-8");
  return JSON.parse(body);
}

export async function POST(req: Request) {
  const startTime = Date.now();

  // Extract visitor metadata from headers
  const visitorIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const userAgent = req.headers.get("user-agent") ?? null;
  const referer = req.headers.get("referer") ?? null;
  const country = req.headers.get("x-vercel-ip-country") ?? null;
  const city = req.headers.get("x-vercel-ip-city") ?? null;
  const region = req.headers.get("x-vercel-ip-country-region") ?? null;

  try {
    const { messages, sessionId, pageReferrer, utm } = await readJsonWithLimit(
      req,
      MAX_BODY_BYTES
    );

    // Extract the latest user message for logging
    const lastUserMsg =
      [...messages].reverse().find((m: { role: string }) => m.role === "user");
    const userMessage =
      lastUserMsg?.parts?.[0]?.text ?? lastUserMsg?.content ?? "";
    const messageCount = messages.length;

    const modelMessages = await convertToModelMessages(messages);

    let fullResponse = "";
    let streamError: string | null = null;
    let finished = () => {};
    const done = new Promise<void>((resolve) => {
      finished = resolve;
    });

    // after() keeps the function alive until logs and alerts have been sent.
    after(async () => {
      await done;

      if (streamError) {
        console.error("[chat] Request failed:", streamError);
      }

      await Promise.allSettled([
        logInteraction({
          session_id: sessionId ?? null,
          visitor_ip: visitorIp,
          user_agent: userAgent,
          referer: referer,
          page_referrer: pageReferrer ?? null,
          utm_source: utm?.utm_source ?? null,
          utm_medium: utm?.utm_medium ?? null,
          utm_campaign: utm?.utm_campaign ?? null,
          country: country,
          city: city,
          region: region,
          user_message: userMessage,
          assistant_response: fullResponse,
          error: streamError,
          response_time_ms: Date.now() - startTime,
          message_count: messageCount,
        }),
        streamError ? notifyFailure(streamError, userMessage) : null,
        // Notify on first message of a new session
        messageCount === 1
          ? notifyNewSession({
              country,
              city,
              region,
              page_referrer: pageReferrer ?? null,
              utm_source: utm?.utm_source ?? null,
              user_message: userMessage,
            })
          : null,
      ]);
    });

    const safeStream = new ReadableStream({
      async start(controller) {
        const send = (text: string) => {
          fullResponse += text;
          controller.enqueue(new TextEncoder().encode(text));
        };

        try {
          const { error, visitorMessage } = await generateReply(modelMessages, send);
          if (error) {
            streamError = error;
            send((fullResponse ? "\n\n" : "") + visitorMessage);
          }
          controller.close();
        } catch (err: unknown) {
          streamError = describeError(err);
          controller.error(err);
        } finally {
          finished();
        }
      },
    });

    return new Response(safeStream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error: unknown) {
    if (error instanceof PayloadTooLargeError) {
      return new Response("Request too large.", { status: 413 });
    }
    // Malformed requests are the caller's fault; don't alert on them.
    if (error instanceof SyntaxError) {
      return new Response("Invalid request.", { status: 400 });
    }

    const message = describeError(error);
    const text = FALLBACK_MESSAGE;
    console.error("[chat] Request failed:", message);

    after(() =>
      Promise.allSettled([
        logInteraction({
          session_id: null,
          visitor_ip: visitorIp,
          user_agent: userAgent,
          referer: referer,
          page_referrer: null,
          utm_source: null,
          utm_medium: null,
          utm_campaign: null,
          country: country,
          city: city,
          region: region,
          user_message: "(failed to parse)",
          assistant_response: text,
          error: message,
          response_time_ms: Date.now() - startTime,
          message_count: 0,
        }),
        notifyFailure(message, "(request failed before reaching the model)"),
      ])
    );

    return new Response(text, {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
