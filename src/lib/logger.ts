import { supabase } from "./supabase";

interface ChatLog {
  session_id: string | null;
  visitor_ip: string | null;
  user_agent: string | null;
  referer: string | null;
  page_referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  country: string | null;
  city: string | null;
  region: string | null;
  user_message: string;
  assistant_response: string;
  error: string | null;
  response_time_ms: number;
  message_count: number;
}

export async function logInteraction(log: ChatLog) {
  if (!supabase) {
    console.warn("[logger] Supabase not configured, skipping log");
    return;
  }

  try {
    const { error } = await supabase.from("chat_logs").insert(log);
    if (error) {
      console.error("[logger] Failed to log interaction:", error.message);
    }
  } catch (err) {
    console.error("[logger] Unexpected error:", err);
  }
}
