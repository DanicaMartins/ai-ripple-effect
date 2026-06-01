import { HeroFactsChatbox } from "@/components/HeroFactsChatbox";

type HeroSectionProps = {
  facts: string[];
};

export function HeroSection({ facts }: HeroSectionProps) {
  return (
    <section
      id="overview"
      className="relative flex min-h-screen flex-col"
    >
      <div className="section-shell relative z-10 flex min-h-screen flex-1 flex-col">
        <div className="grid min-h-[calc(100vh-var(--nav-height))] flex-1 grid-cols-1 items-center gap-12 py-12 lg:grid-cols-2 lg:gap-16 lg:py-16">
          <div className="flex flex-col justify-center text-left">
            <h1 className="max-w-[14ch] font-serif text-[clamp(3.25rem,6.5vw,5.75rem)] leading-[1.02] tracking-[-0.03em] text-text-primary">
              The AI Ripple Effect
            </h1>

            <p className="mt-8 max-w-xl text-[clamp(1.125rem,2vw,1.5rem)] leading-[1.45] text-text-secondary">
              Tracking AI capability, labor markets, and media narratives from
              2020–2026.
            </p>
          </div>

          <div className="flex items-center justify-center lg:justify-end">
            <div className="w-full max-w-[480px] lg:mr-2">
              <HeroFactsChatbox facts={facts} />
            </div>
          </div>
        </div>

        <p
          className="pointer-events-none pb-10 text-center font-serif text-[clamp(1.125rem,2vw,1.5rem)] font-semibold leading-snug tracking-[-0.01em] text-text-primary"
          aria-hidden
        >
          To explore this website, keep scrolling.
        </p>
      </div>
    </section>
  );
}
