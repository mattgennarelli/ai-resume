import { ExternalLink } from "lucide-react";

const PROJECTS = [
  {
    name: "PureStrykAI (now Neustryk)",
    description:
      "Cross-platform AI desktop app for biomechanics analysis. Sole engineer, zero to 4 facilities and 30+ active users.",
    tags: ["React/TS", "Tauri", "FastAPI", "GPT-5", "PostgreSQL"],
  },
  {
    name: "BracketBrain",
    description:
      "NCAA tournament predictor. Monte Carlo sim over 1,071 games, 7-source pipeline, champion top-3 in 15 of 17 tournaments at 0.166 Brier.",
    tags: ["Python", "FastAPI", "NumPy/SciPy", "BeautifulSoup", "GitHub Actions"],
    link: "https://bracket-brain.onrender.com",
  },
  {
    name: "Portfolio Intel",
    description:
      "Investment intelligence platform tracking ~3,000 equities. Multi-factor scoring plus Claude-generated, citation-grounded bull/bear theses.",
    tags: ["Python", "FastAPI", "Next.js", "Supabase/pgvector", "Anthropic API"],
    link: "https://github.com/mattgennarelli/portfolio-intel",
  },
  {
    name: "AI Resume",
    description:
      "Conversational AI interface for resume Q&A — this site. Gemini-powered, server-side streaming, resume-grounded.",
    tags: ["Next.js 16", "TypeScript", "Vercel AI SDK", "Gemini API", "Supabase"],
    link: "https://github.com/mattgennarelli/ai-resume",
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
