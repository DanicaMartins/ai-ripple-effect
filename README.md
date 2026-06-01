# The AI Ripple Effect

An editorial interactive data storytelling website about AI model releases, job-market trends, and media narratives from 2020–2026.

## Tech stack

- [Next.js](https://nextjs.org/) (App Router)
- TypeScript
- Tailwind CSS
- [Framer Motion](https://www.framer.com/motion/)
- [D3](https://d3js.org/) (for upcoming visualizations)
- Google Fonts: Instrument Serif & Manrope

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command              | Description                              |
| -------------------- | ---------------------------------------- |
| `npm run dev`        | Start development server                 |
| `npm run build`      | Production build                         |
| `npm run start`      | Serve production build                   |
| `npm run lint`       | Run ESLint                               |
| `npm run process:jobs` | Process Indeed job posting CSVs        |
| `npm run process:media` | Process media narrative master CSV    |

## Project structure

```
src/
├── app/              # App Router pages and global styles
├── components/       # Shared UI components
├── sections/         # Page sections (hero, story blocks)
└── lib/
    └── data/         # Dataset loaders and types

public/
└── data/             # Static JSON/CSV datasets
```

## Deployment

### Vercel

Push to GitHub and import the repository in [Vercel](https://vercel.com/new). No extra configuration is required — Next.js is detected automatically.

### GitHub

```bash
git remote add origin git@github.com:<your-org>/ai-ripple-effect.git
git push -u origin main
```

## Data

- **Models:** `data/processed/model_release_visualization.csv` (see `docs/model_capability_methodology.md`)
- **Jobs:** Indeed sector CSVs → `npm run process:jobs` (see `docs/job_posting_data.md`)
- **Media:** `ai_jobs_master_dataset.csv` → `npm run process:media` (see `docs/media_narratives_data.md`)

Processed files are copied to `public/data/` where needed for static serving.
