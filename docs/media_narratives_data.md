# Media narratives data

## Source

- **File:** [`ai_jobs_master_dataset.csv`](../ai_jobs_master_dataset.csv) (project root)
- **Corpus:** rows where `keep_for_visualization` is `true` (2,884 articles as of last processing)
- **Date range:** Jan 2020 – May 2026

## Column mapping

| Source column | Usage |
|---------------|--------|
| `article_id` | Unique key |
| `title`, `normalized_title` | Headlines; keyword/frame matching |
| `url` | Evidence card links |
| `publication_date`, `year`, `month` | Timeline and period filters |
| `source_name`, `source_domain` | Evidence cards; top-source insight |
| `relevance_label`, `relevance_score` | Tags; evidence sort order |
| `ai_signals`, `work_signals` | Comma-separated term lists → keywords & language pairs |
| `keep_for_visualization` | Inclusion in corpus |
| `frame`, `topic` | **Empty in source** — derived at processing time |

## Processed outputs

Run `npm run process:media` to regenerate:

| File | Description |
|------|-------------|
| `data/processed/media_coverage_monthly.csv` | Monthly totals + per-keyword counts |
| `data/processed/media_frames.csv` | Frame counts/shares by period |
| `data/processed/media_language_pairs.csv` | Top AI×work pairs per frame |
| `data/processed/media_articles.json` | Slim article records for UI filtering |
| `data/processed/media_summary.json` | Global summary statistics |

## Transformations

### Total coverage

Count of retained articles per `month`, summed for global total.

### Keyword counts

Each chip matches `normalized_title` and/or `ai_signals` / `work_signals` (see `KEYWORD_CHIPS` in `scripts/process-media-narratives.mjs`). An article can match multiple chips. Monthly keyword column = articles in that month matching the chip.

### Narrative frames

Priority-ordered rules on title + signals (first match wins):

1. **Job Loss / Displacement** — layoffs, job cuts, lays off  
2. **Hiring / Recruiting** — hiring, talent, recruit  
3. **Skills / Reskilling** — skills, reskill, training  
4. **Productivity / Efficiency** — productivity, efficiency, automation  
5. **Policy / Regulation** — regulation, policy, legislation  
6. **AI Industry** — OpenAI, Anthropic, NVIDIA, Microsoft, etc.  
7. **Future of Work** — workforce, workplace, jobs, workers  
8. **Other** — remainder  

### Language pairs

For each article, pair each `ai_signals` term with each `work_signals` term (up to 8 terms each side). Count pairs per frame; `share_of_frame` = pair count / articles in frame.

## Limitations

- Source `frame` and `topic` columns are empty; frames are rule-based approximations, not manual coding.
- Corpus is 2,884 retained headlines, not the full 7,000-row scrape.
- May 2026 may reflect partial collection or recent clustering.
- No job-sector field in this dataset — sector filters are not shown.
- “Future of Work” captures broad workforce headlines and can overlap semantically with other frames.
