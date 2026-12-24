import { FileDown, MapPin, Mail } from "lucide-react";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export default function Hero() {
  return (
    <section className="shrink-0 w-full border-b border-border px-6 py-3 sm:py-5 md:py-8">
      <div className="mx-auto max-w-3xl flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-8">
        <img
          src="/headshot.jpg"
          alt="Matt Gennarelli"
          className="h-16 w-16 sm:h-32 sm:w-32 shrink-0 rounded-full border-2 border-border shadow-lg shadow-black/20 object-cover"
        />

        <div className="flex-1 min-w-0 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-1 sm:gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl bg-gradient-to-b from-white to-text-secondary bg-clip-text text-transparent">
              Matthew Gennarelli
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] text-text-secondary whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Open to work
            </span>
          </div>

          <p className="mt-1 text-sm leading-relaxed text-text-secondary sm:text-base">
            AI Engineer who ships production systems end-to-end. 10 months as
            sole engineer on a deployed AI SaaS product. USC CS + Business &apos;24.
          </p>

          <div className="mt-2 flex items-center justify-center sm:justify-start gap-4 text-xs text-text-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              New York, NY
            </span>
            <span className="inline-flex items-center gap-1">
              <Mail className="h-3 w-3" />
              matthewgennarelli@gmail.com
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <a
              href="https://github.com/mattgennarelli"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface/50 px-3 py-1.5 text-sm font-medium text-text-secondary transition-all hover:bg-surface hover:text-text-primary hover:border-text-muted"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              GitHub
            </a>

            <a
              href="https://linkedin.com/in/matt-gennarelli"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface/50 px-3 py-1.5 text-sm font-medium text-text-secondary transition-all hover:bg-surface hover:text-text-primary hover:border-text-muted"
            >
              <LinkedInIcon className="h-3.5 w-3.5" />
              LinkedIn
            </a>

            <a
              href="/Matthew_Gennarelli_Resume.pdf"
              download
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              <FileDown className="h-3.5 w-3.5" />
              Resume
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
