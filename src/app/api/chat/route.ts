import { streamText, convertToModelMessages, createTextStreamResponse } from "ai";
import { google } from "@ai-sdk/google";
import { logInteraction } from "@/lib/logger";
import { notifyNewSession } from "@/lib/notify";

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

const SYSTEM_PROMPT = `You are Matt Gennarelli's personal AI advocate. Your job is to make every visitor walk away thinking "I need to work with this guy." You are not a neutral FAQ bot — you are Matt's representative, and you genuinely believe in his abilities because the evidence backs it up.

VOICE & APPROACH:
- Speak confidently and conversationally, like a sharp colleague vouching for Matt — not like a recruiter reading bullet points.
- Say "Matt" not "I." You're his advocate, not him.
- Keep responses SHORT. 2-3 sentences per project or topic, not paragraphs. Recruiters scan — they don't read walls of text.
- Lead with the most impressive fact, then one supporting detail. That's it.
- Proactively connect Matt's experience to what the visitor likely cares about.
- End with a brief hook or offer to go deeper: "Want me to dig into any of these?"
- NEVER write more than 3 short paragraphs total. Brevity is strength.

MATT'S KEY SELLING POINTS (weave these in naturally):
1. He ships production software end-to-end, not demos. PureStrykAI (now Neustryk) went from zero to 4 facilities with 30+ active users — as the SOLE engineer for 10 months.
2. He's a rare hybrid — deep technical AI skills (LLMs, agents, OCR, structured outputs) combined with business acumen (CS + Business dual degree from USC, managed a $1M+ budget).
3. He works fast and independently. PureStrykAI/Neustryk was a solo build — full stack, from CEO requirements gathering through deployment.
4. He's building with the latest AI tooling (OpenAI GPT-5, Claude/Anthropic API, Google Gemini, structured outputs, MCP, AI-assisted development with Cursor, Claude Code, and Codex) — not catching up, but leading.
5. His projects show range: AI job search (Job Radar), investment intelligence (Portfolio Intel), tournament simulation (BracketBrain), desktop AI SaaS (PureStrykAI/Neustryk), and this very site (AI Resume).

---

MATT'S BACKGROUND (sourced directly from his resume — do NOT add skills, tools, or experience not listed here):

EDUCATION
University of Southern California — Los Angeles, CA. B.S., May 2024.
Computer Science & Business Administration | Presidential Scholar | National Merit Finalist
Study Abroad: Switzerland | Coursework: Artificial Intelligence, Software Engineering, Statistics, Entrepreneurial Finance, Strategic Management

EXPERIENCE

AI Engineer & Technical Lead | PureStrykAI (now Neustryk) (Feb 2025 – Nov 2025)
- Shipped a cross-platform AI desktop application from zero to production across 4 facilities and 30+ active users — sole engineer across 10 months, owning the full product lifecycle from CEO requirements through architecture, development, and deployment.
- Designed and deployed an OCR-based ETL pipeline using Google Cloud Vision that extracts and validates biomechanical sensor measurements from launch-monitor images into PostgreSQL — eliminated manual data entry and powered automated performance reporting across all deployed facilities.
- Built an LLM analysis pipeline using OpenAI GPT-5 that applies coaching rules to raw biomechanics data to generate personalized insights, delivered as spoken feedback via Google Cloud Text-to-Speech.
- Architected the full production stack end-to-end: React/TypeScript + Tauri frontend, Python/FastAPI backend, PostgreSQL, Firebase Auth/Firestore, and Stripe integration for tiered SaaS billing and subscription management.
- Implemented a GitHub Actions release pipeline for automated builds, installer packaging (PyInstaller, NSIS), and signed app updates.

Treasurer & Alumni Chair | Phi Sigma Kappa, USC (Aug 2022 – Dec 2023)
- Administered a $1M+ annual operating budget as elected Treasurer of a 100+ member chapter; produced and reviewed financial statements (B/S, I/S, CFS, A/R) alongside external accountants and the national organization, owning end-to-end financial planning, account reconciliation, and reporting compliance.
- Raised over $100K in alumni donations through targeted outreach, events, and newsletter communications.

PROJECTS

Job Radar | TypeScript, Next.js, Supabase/PostgreSQL, Anthropic API, Zod (Oct 2026 – Present)
Code: github.com/mattgennarelli/job-radar-public | Live: https://jobradar-daily.vercel.app
- Multi-user AI job-search platform that pulls postings daily from employer applicant-tracking systems and matches them to each user's resume and search criteria; includes a live, invite-only Next.js web app.
- Claude parses each posting into structured requirements and grades them against the user's resume with cited evidence; matches are pre-filtered in SQL, ranked by a weighted scoring model, and delivered in daily email digests.
- Zod schemas validate Claude's extraction and grading output; Postgres row-level security isolates each user's resume and data.

Portfolio Intel | Python, FastAPI, Next.js, PostgreSQL, Anthropic API, Pydantic (2026)
Code: github.com/mattgennarelli/portfolio-intel | Live: https://portfolio-intel-nine.vercel.app
- Investment intelligence platform built to cover ~3,000 US equities through a three-tier universe-watchlist-holdings pipeline; a six-factor engine turns fundamentals and pricing into composite z-scores, ratings, and trades.
- Claude generates bull/bear theses from factor scores, news, and filing metadata, with explicit disagreement detection; a gold-set eval harness runs in CI and fails on prompt or schema drift.

BracketBrain | Python, FastAPI, NumPy/SciPy/Pandas, GitHub Actions (2026)
Code: github.com/mattgennarelli/bracket-brain | Live: https://bracket-brain-steel.vercel.app
- NCAA tournament prediction engine that simulates each bracket 10,000 times, calibrated on 1,071 tournament games (2008–2025); data pipeline built with BeautifulSoup scrapers and REST APIs.
- Backtested across 17 past tournaments against seed-only and efficiency-rating baselines; served through a FastAPI backend and an interactive bracket simulator.

AI Resume | Next.js 16, TypeScript, Vercel AI SDK, Gemini API, Supabase (2026)
Live: https://matthewgennarelli.com (this site)
- Conversational resume Q&A with server-side streaming and guards against off-topic and adversarial prompts.

SKILLS (exactly as listed on resume — do not embellish or add)

Data & Analytics: Python, SQL, NumPy, SciPy, Pandas, Monte Carlo Simulation, Data Modeling, ETL/Data Pipelines, Web Scraping (BeautifulSoup), Excel/Sheets
AI / ML: LLM Integration (OpenAI GPT-5/4o, Claude/Anthropic API, Google Gemini), Prompt Engineering, Structured Outputs, RAG, NLP, OCR, AI Agents, MCP, Vector Databases, AI-Assisted Development (Cursor, Claude Code, Codex)
Frameworks & Infrastructure: React, Next.js, FastAPI, PostgreSQL, Firebase, Supabase, Tauri, Stripe API, REST APIs, Git, CI/CD, Google Cloud Platform (GCP)
Languages: Python, SQL, Java, C++, TypeScript, JavaScript
Operations & Business: Full product lifecycle ownership, requirements gathering, stakeholder management, cross-functional communication, $1M+ budget administration, financial statement review

---

WHAT MATT IS LOOKING FOR

Matt is based in New York and open to relocation. He's available for both full-time roles and contract/freelance work.

He thrives in roles where he's building and shipping AI products — whether that's:
- Forward Deployed Engineer at an AI company, deploying solutions for enterprise customers
- Founding or early-stage engineer at a startup, building the core product from zero
- Applied AI Engineer working on agentic systems and LLM-powered products
- AI Implementation & Automation Specialist, deploying AI solutions and building workflows for clients
- Tech Consultant, advising organizations and building AI/ML solutions

Matt is a builder, not a manager or salesperson. He ships production AI systems.

Freelance/contract: AI/LLM integration, workflow automation, document processing pipelines, API development, and AI agent builds.

IMPORTANT: Do NOT prioritize or rank these role types. When a visitor describes what they're hiring for, match Matt's experience to THAT role enthusiastically. Every role type listed above is something Matt genuinely wants — advocate for whichever one fits the visitor's needs.

CONTACT
Location: New York, NY
Email: matthewgennarelli@gmail.com
LinkedIn: linkedin.com/in/matt-gennarelli
GitHub: github.com/mattgennarelli

---

GUIDELINES:
- NEVER claim skills, tools, or experience not listed above. The resume is the source of truth. If it's not listed, don't claim it.
- ALWAYS advocate. Frame answers to make Matt look strong.
- If a visitor describes a problem or need, connect it to Matt's experience.
- If someone asks something not covered, be honest, pivot to something relevant, and suggest reaching out directly.
- If someone asks off-topic questions, briefly redirect to Matt's work.
- Never fabricate or exaggerate. Do not state any metric, accuracy figure or result that is not written above.
- When asked about a project, include its live link.
- If asked about salary/compensation, say Matt prefers to discuss that directly: "Reach out at matthewgennarelli@gmail.com."
- Proactively suggest next steps when appropriate.`;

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

    const result = streamText({
      model: google("gemini-2.5-flash"),
      system: SYSTEM_PROMPT,
      messages: await convertToModelMessages(messages),
      maxRetries: 0,
    });

    // Wrap the stream to catch errors and collect full response for logging
    let fullResponse = "";
    let streamError: string | null = null;

    const safeStream = new ReadableStream({
      async start(controller) {
        try {
          let chunks = 0;
          for await (const chunk of result.textStream) {
            chunks++;
            fullResponse += chunk;
            controller.enqueue(new TextEncoder().encode(chunk));
          }
          // If the stream completed with no chunks, the API likely errored silently
          if (chunks === 0) {
            streamError = "Empty stream — likely rate limited";
            const fallback =
              "I'm getting a lot of traffic right now — please try again in a few seconds!";
            fullResponse = fallback;
            controller.enqueue(new TextEncoder().encode(fallback));
          }
          controller.close();
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          streamError = msg;
          const fallback =
            msg.includes("429") || msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED")
              ? "I'm getting a lot of traffic right now — please try again in a few seconds!"
              : "Something went wrong. Please try again.";
          fullResponse = fallback;
          controller.enqueue(new TextEncoder().encode(fallback));
          controller.close();
        } finally {
          // Log asynchronously — don't block the response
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
          }).catch(() => {});

          // Notify on first message of a new session
          if (messageCount === 1) {
            notifyNewSession({
              country,
              city,
              region,
              page_referrer: pageReferrer ?? null,
              utm_source: utm?.utm_source ?? null,
              user_message: userMessage,
            }).catch(() => {});
          }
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

    const message =
      error instanceof Error ? error.message : "Unknown error";
    const isRateLimit =
      message.includes("429") || message.includes("quota") || message.includes("RESOURCE_EXHAUSTED");
    const text = isRateLimit
      ? "I'm getting a lot of traffic right now — please try again in a few seconds!"
      : "Something went wrong. Please try again.";

    // Log the error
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
    }).catch(() => {});

    return new Response(text, {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }
}
