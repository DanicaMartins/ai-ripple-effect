# Model Release Visualization Dataset Summary

## Output
- Dataset: `/Users/1902007/Desktop/ai-ripple-effect/data/processed/model_release_visualization.csv`
- Rows: 141
- Columns: 8

## Data preparation notes
- Dates standardized to `YYYY-MM-DD` and `release_year` derived from parsed `release_date`.
- `tasks` converted to JSON array strings (for reliable CSV serialization).
- Duplicate handling: exact duplicate rows removed; alias de-dup applied only when canonicalized names match within same organization and release date.

## Score distribution
- Count: 141
- Mean: 38.69
- Std: 26.77
- Min/Max: 0.0 / 100.0
- p10/p25/p50/p75/p90: 2.27 / 20.45 / 32.58 / 55.3 / 75.0

## Top 20 models by capability_score
| model_name | organization | release_date | capability_score | capability_rank | frontier_model |
| --- | --- | --- | ---: | ---: | ---: |
| GPT-4o (Jan 2025) | OpenAI | 2025-01-29 | 100.0000 | 1 | 1 |
| GPT-4o | OpenAI | 2024-05-13 | 100.0000 | 1 | 1 |
| GPT-4o (Aug 2024) | OpenAI | 2024-08-06 | 100.0000 | 1 | 1 |
| GPT-4o (Mar 2025) | OpenAI | 2025-03-27 | 100.0000 | 1 | 1 |
| GPT-4o (Nov 2024) | OpenAI | 2024-11-20 | 100.0000 | 1 | 1 |
| GPT-4 Turbo (Nov 2023) | OpenAI | 2023-11-06 | 95.4545 | 6 | 1 |
| GPT-4 Turbo (Apr 2024) | OpenAI | 2024-04-09 | 95.4545 | 6 | 1 |
| GPT-4.5 | OpenAI | 2025-02-27 | 94.1667 | 8 | 1 |
| Claude 3.5 Sonnet | Anthropic | 2024-06-20 | 90.0646 | 9 | 1 |
| GPT-4 (Mar 2023) | OpenAI | 2023-03-15 | 89.9832 | 10 | 1 |
| Claude 3 Opus | Anthropic | 2024-03-04 | 82.5758 | 12 | 1 |
| Claude 3.7 Sonnet | Anthropic | 2025-02-24 | 81.6667 | 13 | 0 |
| GPT-4.1 nano | OpenAI | 2025-04-14 | 75.0000 | 14 | 0 |
| GPT-4.1 | OpenAI | 2025-04-14 | 75.0000 | 14 | 0 |
| GPT-4.1 mini | OpenAI | 2025-04-14 | 75.0000 | 14 | 0 |
| Claude Sonnet 4.6 | Anthropic | 2026-02-17 | 71.2121 | 17 | 0 |
| Claude Opus 4.6 | Anthropic | 2026-02-05 | 71.2121 | 17 | 0 |
| Claude Opus 4.5 | Anthropic | 2025-11-24 | 71.2121 | 17 | 0 |
| o4-mini | OpenAI | 2025-04-16 | 71.2121 | 17 | 0 |
| o3 Operator | OpenAI | 2025-05-23 | 71.2121 | 17 | 0 |

## Release frequency by year
| release_year | models_released |
| ---: | ---: |
| 2014 | 1 |
| 2016 | 1 |
| 2017 | 3 |
| 2018 | 3 |
| 2019 | 7 |
| 2020 | 12 |
| 2021 | 7 |
| 2022 | 12 |
| 2023 | 19 |
| 2024 | 22 |
| 2025 | 43 |
| 2026 | 11 |