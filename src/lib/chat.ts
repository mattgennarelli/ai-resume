import { streamText, APICallError, type ModelMessage } from "ai";
import { google } from "@ai-sdk/google";
import { SYSTEM_PROMPT } from "./prompt";

// Tried in order. Free-tier limits are per model, so when one is used up or
// overloaded the next usually still answers.
export const MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-3.5-flash"];

// A visitor shouldn't stare at a spinner: move on if a model hasn't started
// answering in time. The last model gets the full limit.
const FIRST_TEXT_TIMEOUT_MS = 8_000;
const ATTEMPT_TIMEOUT_MS = 30_000;

const BUSY_MESSAGE =
  "I'm getting a lot of traffic right now — please try again in a minute.";
export const FALLBACK_MESSAGE =
  "Sorry, the chat isn't working right now. You can reach Matt using the email at the top of this page.";

// The real reason, including the provider's HTTP status, for logs and alerts.
export function describeError(error: unknown) {
  if (APICallError.isInstance(error)) {
    return `${error.statusCode ?? "no status"}: ${error.message}`;
  }
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

// Rate limits and overload clear up by themselves; a bad key or billing doesn't.
function isTemporary(error: unknown) {
  return APICallError.isInstance(error) && [429, 503].includes(error.statusCode ?? 0);
}

/**
 * Streams an answer through `onText`. On success `error` is null. Otherwise it
 * holds the real errors, and `visitorMessage` is what to show instead.
 */
export async function generateReply(
  messages: ModelMessage[],
  onText: (text: string) => void
) {
  const errors: string[] = [];
  let lastFailure: unknown = null;

  for (const model of MODELS) {
    let answered = false;
    let failure: unknown = null;

    const slow = new AbortController();
    const firstText =
      model === MODELS[MODELS.length - 1]
        ? undefined
        : setTimeout(() => slow.abort(), FIRST_TEXT_TIMEOUT_MS);

    try {
      const result = streamText({
        model: google(model),
        system: SYSTEM_PROMPT,
        messages,
        // Low, so answers stay close to the resume's own wording.
        temperature: 0.2,
        maxRetries: 0,
        abortSignal: AbortSignal.any([
          slow.signal,
          AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
        ]),
        // Errors are handled from fullStream below.
        onError: () => {},
      });

      // fullStream, not textStream: textStream silently drops errors.
      for await (const part of result.fullStream) {
        if (part.type === "text-delta" && part.text) {
          answered = true;
          clearTimeout(firstText);
          onText(part.text);
        }
        if (part.type === "error") failure = part.error;
        if (part.type === "abort") failure = new Error("Timed out");
      }
      if (!failure && !answered) {
        failure = new Error(`Empty response (finish reason: ${await result.finishReason})`);
      }
    } catch (err: unknown) {
      failure = err;
    } finally {
      clearTimeout(firstText);
    }

    if (!failure) {
      if (errors.length) console.warn(`[chat] ${model} answered after: ${errors.join(" | ")}`);
      return { error: null, visitorMessage: null };
    }

    lastFailure = failure;
    errors.push(`${model} ${describeError(failure)}`);
    // Half an answer is already on screen, so don't start a second one.
    if (answered) break;
  }

  return {
    error: errors.join(" | "),
    visitorMessage: isTemporary(lastFailure) ? BUSY_MESSAGE : FALLBACK_MESSAGE,
  };
}
