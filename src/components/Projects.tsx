import { ExternalLink } from "lucide-react";

const PROJECTS = [
  {
    name: "PureStrykAI",
    description:
      "Cross-platform AI desktop app for golf swing analysis. Deployed to 4 facilities.",
    tags: ["React/TS", "Tauri", "FastAPI", "GPT-5", "PostgreSQL"],
  },
  {
    name: "Property Manager AI",
    description:
      "Autonomous email triage agent. Classifies intent, generates replies, runs without human intervention.",
    tags: ["Python", "OpenAI API", "FastAPI", "Pydantic"],
    github: "https://github.com/mattgennarelli/property-manager-agent",
  },
  {
    name: "BracketBrain",
    description:
      "NCAA prediction engine. Monte Carlo simulation trained on 1,000+ games. 19,700 lines Python.",
    tags: ["Python", "NumPy/SciPy", "FastAPI", "GitHub Actions"],
    github: "https://github.com/mattgennarelli/bracketbrain",
  },
  {
    name: "TheSpot",
    description:
      "AI-powered venue discovery mobile app with personalized recommendations and social planning.",
    tags: ["React Native", "Expo", "TypeScript", "Supabase", "Mapbox"],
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
                {p.github && (
                  <a
                    href={p.github}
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
