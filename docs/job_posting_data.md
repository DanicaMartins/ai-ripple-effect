# Job posting data pipeline

## Source

- **File:** `Indeed Postings/job_postings_by_sector_US.csv`
- **Filters:** `jobcountry === "US"`, `variable === "total postings"`
- **Index column:** `indeed_job_postings_index` (Indeed’s sector index; 100 ≈ early 2020 baseline)

## Occupation → category mapping

Defined in [`data/occupation_categories.json`](../data/occupation_categories.json). Three editorial categories:

- Knowledge work
- Care & service
- Tech & Engineering

The processing script exits with an error if any occupation in the CSV is unmapped.

## Aggregation

1. **Daily → monthly:** For each occupation, mean of daily index values per `YYYY-MM`.
2. **Heatmap rows:** `month`, `category`, `occupation`, `posting_index`
3. **Category trend:** Mean of occupation-month indices for all occupations in that category (equal weight).

## Outputs

| File | Description |
|------|-------------|
| `data/processed/job_posting_trends.csv` | Category-level monthly index |
| `data/processed/job_posting_heatmap.csv` | Occupation-level monthly index |
| `public/data/*.csv` | Copies for static serving |

## Regenerate

```bash
npm run process:jobs
```

## Insight constants (frontend)

- Baseline month: `2020-03`
- AI acceleration month: `2022-11` (ChatGPT public launch)

## Occupation drill-down metadata

- **Typical job titles:** `Indeed Postings/sector-job-title-examples.csv`, with aliases in `data/occupation_job_title_aliases.json` for sector name mismatches.
- **Automation risk score / job zone:** not present in the repository; the detail card shows “Not available”.
