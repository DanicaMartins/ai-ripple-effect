const navLinks = [
  { label: "Models", href: "#models" },
  { label: "Job Market", href: "#job-market" },
  { label: "Media Narratives", href: "#media-narratives" },
  { label: "Methodology", href: "#methodology" },
];

export function Nav() {
  return (
    <header className="relative z-10 bg-transparent">
      <nav
        className="section-shell flex h-(--nav-height) items-center justify-between gap-6"
        aria-label="Primary"
      >
        <a
          href="#overview"
          className="shrink-0 font-serif text-base tracking-tight text-text-primary md:text-lg"
        >
          The AI Ripple Effect
        </a>

        <ul className="flex flex-wrap items-center justify-end gap-x-6 gap-y-1 sm:gap-x-8">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-xs text-text-muted transition-colors hover:text-text-primary sm:text-sm"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
