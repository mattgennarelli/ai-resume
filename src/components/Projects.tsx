import { ExternalLink } from "lucide-react";

const PROJECTS = [
  {
    name: "PureStrykAI (now Neustryk)",
    description:
      "Shipped a cross-platform AI desktop application from zero to production across 4 facilities and 30+ active users — sole engineer across 10 months, owning the full product lifecycle from CEO requirements through architecture, development, and deployment.",
    tags: ["React/TypeScript", "Tauri", "Python/FastAPI", "OpenAI GPT-5", "PostgreSQL"],
  },
  {
    name: "Job Radar",
    description:
      "Multi-user AI job-search platform that pulls postings daily from employer applicant-tracking systems and matches them to each user's resume and search criteria; includes a live, invite-only Next.js web app.",
    tags: ["TypeScript", "Next.js", "Supabase/PostgreSQL", "Anthropic API", "Zod"],
    link: "https://github.com/mattgennarelli/job-radar-public",
  },
  {
    name: "Portfolio Intel",
    description:
      "Investment intelligence platform built to cover ~3,000 US equities through a three-tier universe-watchlist-holdings pipeline; a six-factor engine turns fundamentals and pricing into composite z-scores, ratings, and trades.",
    tags: ["Python", "FastAPI", "Next.js", "PostgreSQL", "Anthropic API", "Pydantic"],
    link: "https://github.com/mattgennarelli/portfolio-intel",
  },
  {
    name: "BracketBrain",
    description:
      "NCAA tournament prediction engine that simulates each bracket 10,000 times, calibrated on 1,071 tournament games (2008–2025); data pipeline built with BeautifulSoup scrapers and REST APIs.",
    tags: ["Python", "FastAPI", "NumPy/SciPy/Pandas", "GitHub Actions"],
    link: "https://github.com/mattgennarelli/bracket-brain",
  },
  {
    name: "AI Resume",
    description:
      "Conversational resume Q&A with server-side streaming and guards against off-topic and adversarial prompts.",
    tags: ["Next.js 16", "TypeScript", "Vercel AI SDK", "Gemini API", "Supabase"],
    link: "https://matthewgennarelli.com",
  },
];

export default function Projects() {
  return (
    <section className="shrink-0 w-full border-b border-border px-6 py-6">
      <div className="mx-auto max-w-2xl">
        <h2 className="text-sm font-medium text-text-muted mb-3 text-center">
          Projects
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PROJECTS.map((p) => (
            <div
              key={p.name}
              className="rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border/80"
            >
              <div className="flex items-center justify-between mb-1.5">
                <h3 className="text-sm font-semibold text-text-primary">
                  {p.name}
                </h3>
                {p.link && (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-muted hover:text-accent transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
              <p className="text-xs text-text-secondary leading-relaxed mb-3">
                {p.description}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {p.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
