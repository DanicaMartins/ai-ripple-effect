export function MethodologySection() {
  return (
      <section
        id="methodology"
        className="story-stack-cover section-shell border-t border-border py-16 md:py-20"
        aria-labelledby="methodology-heading"
      >
        <h2
          id="methodology-heading"
          className="chapter-title max-w-2xl"
        >
          How we measure change
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-text-secondary">
          This project combines editorial timelines with transparent, dataset-driven
          metrics. Capability scores are a proxy index—not benchmark leaderboard
          results—and job posting indices follow Indeed&apos;s sector methodology.
        </p>

        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-lg border border-border p-6">
            <h3 className="font-serif text-lg text-text-primary">
              Model capability index
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              Scores (0–100) are derived from training scale, task breadth, and
              frontier flags in our OpenAI and Anthropic release dataset. Lower
              capability rank means higher relative capability in the index.
            </p>
            <p className="mt-3 text-xs text-text-muted">
              See docs/model_capability_methodology.md
            </p>
          </article>

          <article className="rounded-lg border border-border p-6">
            <h3 className="font-serif text-lg text-text-primary">
              Job posting indices
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              Sector and occupation series are indexed to March 2020 = 100, with
              AI-era comparisons anchored to November 2022 where noted.
            </p>
            <p className="mt-3 text-xs text-text-muted">
              See docs/job_posting_data.md
            </p>
          </article>

          <article className="rounded-lg border border-border p-6">
            <h3 className="font-serif text-lg text-text-primary">
              Media narratives
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              Headlines are rule-classified into frames (job loss, productivity,
              ethics, etc.) from retained articles in the master dataset—no
              invented counts.
            </p>
          </article>
        </div>
      </section>
  );
}
