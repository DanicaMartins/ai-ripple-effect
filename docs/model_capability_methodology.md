# Model Capability Methodology

## Dataset scope
- Source: `OpenAI_Anthropic_Models.csv`
- Rows: 148
- Columns: 57
- Unique models: 148
- OpenAI models (strict): 119 | with collaborations: 125
- Anthropic models (strict): 23 | with collaborations: 23
- Publication date range: 2014-12-22 to 2026-04-23

## Feasibility decision
- Outcome: **C — Partially, using proxy variables**.
- Reason: the dataset does not include structured benchmark score columns (e.g., MMLU, GSM, SWE-bench numeric values), so a direct capability score is not defensible. A transparent proxy index is feasible using scale, breadth, and frontier flags.

## Capability signals reviewed
| Signal | What it measures | Completeness | Include in score? |
| --- | --- | --- | --- |
| Training compute (FLOP) | Approximate total training compute used; proxy for scale. | 33.78% | Yes, in scale component when present. |
| Parameters | Model parameter count; proxy for model capacity. | 35.81% | Yes, in scale component when present. |
| Training dataset size (total) | Training data volume; proxy for potential capability breadth. | 25.68% | Yes, in scale component when present. |
| Task | Number of declared tasks per model; proxy for practical capability breadth. | 97.97% | Yes, in breadth component. |
| Domain | Domain/modality coverage (language/vision/multimodal/etc.). | 98.65% | Yes, breadth + multimodal indicator. |
| Frontier model | Binary frontier designation; indicator of top-tier status. | 13.51% | Yes, in frontier component (sparse, used cautiously). |
| Possibly over 1e23 FLOP | Binary high-compute threshold flag. | 45.27% | Yes, in frontier component as weaker proxy. |
| Notability criteria / notes / Abstract | Mostly unstructured text with inconsistent claims. | varies | No direct numeric inclusion (qualitative only). |
| Model accessibility / Open model weights? | Availability/openness metadata, not intrinsic capability. | 89.19% | Excluded from score. |
| Training time/hardware/batch/utilization/cost | Highly sparse and inconsistent across records. | mostly <11% present | Excluded from primary score. |

## Scoring formula (0-100)
1. **Scale component (45%)**: mean of robust-normalized `log10(Training compute (FLOP))`, `log10(Parameters)`, `log10(Training dataset size (total))`.
2. **Breadth component (30%)**: mean of normalized task count, normalized domain count, and multimodal flag from `Domain`.
3. **Frontier component (25%)**: mean of `Frontier model` and `Possibly over 1e23 FLOP` flags.
4. **Availability-aware weighting**: if a component is missing, weights are re-normalized over available components for that model.
5. **Final normalization**: min-max normalized to a 0-100 score.

`raw_score = (0.45*scale + 0.30*breadth + 0.25*frontier) / sum(included_weights)`

`capability_score = 100 * (raw_score - min(raw_score)) / (max(raw_score) - min(raw_score))`

## Validation snapshot
- Mean/median/std: 38.25 / 31.62 / 26.81
- p10/p25/p50/p75/p90: 2.27 / 19.60 / 31.62 / 55.30 / 75.00

### Top 20 models
| Model | Organization | Publication date | capability_score | capability_rank |
| --- | --- | --- | --- | --- |
| GPT-4o | OpenAI | 2024-05-13 0:00:00 | 100.0 | 1 |
| GPT-4o (Mar 2025) | OpenAI | 2025-03-27 0:00:00 | 100.0 | 1 |
| GPT-4o (Jan 2025) | OpenAI | 2025-01-29 0:00:00 | 100.0 | 1 |
| GPT-4o (Nov 2024) | OpenAI | 2024-11-20 0:00:00 | 100.0 | 1 |
| GPT-4o (Aug 2024) | OpenAI | 2024-08-06 0:00:00 | 100.0 | 1 |
| GPT-4 Turbo (Nov 2023) | OpenAI | 2023-11-06 0:00:00 | 95.4545 | 6 |
| GPT-4 Turbo (Apr 2024) | OpenAI | 2024-04-09 0:00:00 | 95.4545 | 6 |
| GPT-4.5 | OpenAI | 2025-02-27 0:00:00 | 94.1667 | 8 |
| Claude 3.5 Sonnet | Anthropic | 2024-06-20 0:00:00 | 90.0646 | 9 |
| GPT-4 (Mar 2023) | OpenAI | 2023-03-15 0:00:00 | 89.9832 | 10 |
| GPT-4 (Jun 2023) | OpenAI | 2023-03-15 0:00:00 | 89.9832 | 10 |
| Claude 3 Opus | Anthropic | 2024-03-04 0:00:00 | 82.5758 | 12 |
| Claude 3.7 Sonnet | Anthropic | 2025-02-24 0:00:00 | 81.6667 | 13 |
| GPT-4.1 | OpenAI | 2025-04-14 0:00:00 | 75.0 | 14 |
| GPT-4.1 mini | OpenAI | 2025-04-14 0:00:00 | 75.0 | 14 |
| GPT-4.1 nano | OpenAI | 2025-04-14 0:00:00 | 75.0 | 14 |
| Claude Opus 4.6 | Anthropic | 2026-02-05 0:00:00 | 71.2121 | 17 |
| o4-mini | OpenAI | 2025-04-16 0:00:00 | 71.2121 | 17 |
| Claude Opus 4.5 | Anthropic | 2025-11-24 0:00:00 | 71.2121 | 17 |
| Claude Sonnet 4.6 | Anthropic | 2026-02-17 0:00:00 | 71.2121 | 17 |

### Bottom 20 models
| Model | Organization | Publication date | capability_score | capability_rank |
| --- | --- | --- | --- | --- |
| SearchGPT | OpenAI | 2024-07-25 0:00:00 | 0.0 | 139 |
| GPT-5.1-Codex-Max | OpenAI | 2025-11-19 0:00:00 | 0.0 | 139 |
| o3-pro | OpenAI | 2025-06-10 0:00:00 | 0.0 | 139 |
| codex-1 | OpenAI | 2025-05-16 0:00:00 | 0.0 | 139 |
| codex-mini | OpenAI | 2025-05-16 0:00:00 | 0.0 | 139 |
| CriticGPT | OpenAI | 2024-06-27 0:00:00 | 0.0 | 139 |
| text-embedding-3-small | OpenAI | 2024-01-25 0:00:00 | 0.0 | 139 |
| text-embedding-3-large | OpenAI | 2024-01-25 0:00:00 | 0.0 | 139 |
| babbage-002 | OpenAI | 2024-01-04 0:00:00 | 0.0 | 139 |
| text-embedding-ada-002 | OpenAI | 2022-12-15 0:00:00 | 0.0 | 139 |
| tts-1 | OpenAI | 2023-11-09 0:00:00 | 2.2727 | 133 |
| GPT-5.4 Nano | OpenAI | 2026-03-17 0:00:00 | 2.2727 | 133 |
| Claude Gov | Anthropic | 2025-06-05 0:00:00 | 2.2727 | 133 |
| GPT‑5-Codex | OpenAI | 2025-09-15 0:00:00 | 2.2727 | 133 |
| tts-1-hd | OpenAI | 2023-11-09 0:00:00 | 2.2727 | 133 |
| GPT-5.4 Mini | OpenAI | 2026-03-17 0:00:00 | 2.2727 | 133 |
| Sparse Transformer (Enwik8) | OpenAI | 2019-04-23 0:00:00 | 3.6027 | 132 |
| GPT-4b micro | OpenAI,Retro Biosciences | 2025-01-17 0:00:00 | 4.5455 | 131 |
| Dexterous In-Hand Manipulation [control policy] | OpenAI | 2018-08-01 0:00:00 | 4.9096 | 130 |
| Claude Haiku 4.5 | Anthropic | 2025-10-15 0:00:00 | 6.8182 | 129 |

### Average score by year
| release_year | avg_capability_score |
| --- | --- |
| 2014.0 | 10.0 |
| 2016.0 | 18.18 |
| 2017.0 | 20.58 |
| 2018.0 | 11.3 |
| 2019.0 | 20.41 |
| 2020.0 | 31.39 |
| 2021.0 | 32.43 |
| 2022.0 | 32.25 |
| 2023.0 | 45.17 |
| 2024.0 | 49.55 |
| 2025.0 | 42.84 |
| 2026.0 | 39.46 |

### Average score by company
| company_bucket | model_count | avg_capability_score |
| --- | --- | --- |
| Anthropic | 23 | 49.66 |
| OpenAI | 125 | 36.15 |

## Caveats
- This is a proxy index and should not be interpreted as benchmark-equivalent capability.
- Sparse scale/frontier fields mean some scores rely heavily on breadth metadata.
- Best upgrade path: add comparable benchmark metrics and pricing/latency-performance curves.