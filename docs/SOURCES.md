# Sources / المصادر

Sources checked 25 December 2026. Dates are processor introduction or announcement years, not manufacturing dates. Figures are for the named reference part, not all parts sold under a family name. We flag vendor figures in millions/billions as approximate at their published precision.

| Processor | Year | Reported transistors | Source and scope |
|---|---:|---:|---|
| Intel 4004 | 1971 | 2,300 | [Intel Chips timeline](https://www.intel.com/content/dam/www/public/us/en/documents/corporate-information/history-intel-chips-timeline-poster.pdf), entry 1. Single die. |
| Intel 8086 | 1978 | 29,000 | [Intel Chips timeline](https://www.intel.com/content/dam/www/public/us/en/documents/corporate-information/history-intel-chips-timeline-poster.pdf), entry 4. Single die. |
| Intel386 | 1985 | 275,000 | [Intel Chips timeline](https://www.intel.com/content/dam/www/public/us/en/documents/corporate-information/history-intel-chips-timeline-poster.pdf), entry 6. Single die. |
| Intel Pentium (66 MHz) | 1993 | ≈3,100,000 | [Intel Chips timeline](https://www.intel.com/content/dam/www/public/us/en/documents/corporate-information/history-intel-chips-timeline-poster.pdf), entry 8. Single die. |
| Intel Core 2 Duo (65 nm) | 2006 | ≈291,000,000 | [Intel Chips timeline](https://www.intel.com/content/dam/www/public/us/en/documents/corporate-information/history-intel-chips-timeline-poster.pdf), entry 16. Do not confuse with the later 45 nm entry. |
| Apple M1 | 2020 | ≈16,000,000,000 | [Apple Newsroom, M1 announcement](https://www.apple.com/newsroom/2020/11/apple-unleashes-m1/). Base SoC. |
| Apple M2 | 2022 | ≈20,000,000,000 | [Apple Newsroom, M2 announcement](https://www.apple.com/newsroom/2022/06/apple-unveils-m2-with-breakthrough-performance-and-capabilities/). Base SoC. |
| Apple M3 | 2023 | ≈25,000,000,000 | [Apple Newsroom, M3-family announcement](https://www.apple.com/newsroom/2023/10/apple-unveils-m3-m3-pro-and-m3-max-the-most-advanced-chips-for-a-personal-computer/). Base M3, not Pro or Max. |
| Apple M2 Ultra | 2023 | ≈134,000,000,000 | [Apple Newsroom, M2 Ultra announcement](https://www.apple.com/newsroom/2023/06/apple-introduces-m2-ultra/). Two M2 Max dies joined through a silicon interposer, not a single die and not this lab's example of 3D stacking. |
| Apple M4 | 2024 | ≈28,000,000,000 | [Apple Newsroom, M4 announcement](https://www.apple.com/newsroom/2024/05/apple-introduces-m4-chip/). Base M4. |

[Apple's main M5 announcement](https://www.apple.com/newsroom/2025/10/apple-unleashes-m5-the-next-big-leap-in-ai-performance-for-apple-silicon/) was checked and did not supply a total transistor count. We omit it rather than estimate. An empty year means no verified sample was selected for this lab, not that the industry had no releases.

## History and engineering / التاريخ والهندسة

- [IEEE Spectrum, The Multiple Lives of Moore’s Law](https://spectrum.ieee.org/the-multiple-lives-of-moores-law), 2015: Moore's 1965 forecast and 1975 revision; the minimum-cost component count; early-2000s Dennard scaling limits and the growing costs of lithography.
- [IEEE Spectrum, The Status of Moore’s Law: It’s Complicated](https://spectrum.ieee.org/the-status-of-moores-law-its-complicated), 2013: trade-offs among node names, dimensions, density, lithography and manufacturability. It does not give one universal year when density scaling stopped.
- [IEEE Technology Navigator, Moore’s Law](https://technav.ieee.org/topic/moores-law/): rule-of-thumb, tunnelling, and other modern limits.
- [Intel, Intel Has Double Vision](https://www.intel.com/pressroom/archive/releases/2005/20050207corp.htm), February 2005: reported initial production of desktop dual-core processors and plans for systems that year. Parallelizable workloads can use more cores; no twice-as-fast guarantee.
- [Intel Foundry, Foveros Direct 3D technical brief](https://www.intel.com/content/dam/www/central-libraries/us/en/documents/2025-11/foveros-direct-3d-tech-brief.pdf): explains vertical integration and die-to-die links. The Apple M2 Ultra source instead describes an interposer linking dies.

## Curriculum / ارتباط المحتوى بالمنهج

Aligned to the independent Egyptian Baccalaureate ICT material for Term 1, Unit 1, *Information Technology and Society*, Lesson 1-1, *Development of Information Technology and Social Transformation*. Reviewed `L1-1_Slides.pdf` (slides 14–20 and 42–45), `L1-1_Narration_Script.pdf` (Arabic transistor count, tunnelling, leakage and packaging terms) and `L1-1_Lab_Doubling_and_Latency.ipynb` (count data, log₂, straight-line behavior). The private teaching materials are not redistributed here. This lab covers the doubling portion, not the notebook's latency budget.

المعمل يتبع شرح الدرس 1-1 من الوحدة الأولى: العدد يتضاعف تقريبًا كل سنتين، وليس معنى ذلك تضاعف السرعة. كل تضاعف يضيف 1 إلى لوغاريتم العدد لأساس 2. المصطلحات مأخوذة من سكربت الدرس: الترانزستورات، النفق الكمي، تيار التسرب، التغليف والتكديس.

## Derived values / القيم المحسوبة

- The timeline guide is `2,300 × 2^((year − 1971) / 2)` using the first reported data point as a starting condition; it is not a fitted line or a current chip estimate.
- The comparison between M1 and M4 uses the reported 16B and 28B. Starting from 16B and doubling twice gives a **model projection** of about 64B after four years. This is a product-line example, not a proxy for industry-wide transistor density.
- Both chart axes show the same series, years, and upper count. The logarithmic axis starts at `2^10`; zero has no logarithm. Its labels show powers of two. The linear axis starts at zero. No blank year is interpolated as a historical data point.
- Calculator and arithmetic exercises use `N(t) = N₀ × 2^((t−t₀)/d)` and its rearrangements. All scenario inputs not drawn from a cited processor are teaching assumptions, not history.
- The era cards fit a slope by ordinary least squares in `log₂(reported count)` versus release year. Doubling period = `1 / slope` in years. Intervals are 1971–1993, 1993–2020, and 2020–2024, inclusive and overlapping at the endpoints. The default excludes M2 Ultra; the checkbox includes it without changing the underlying counts or timeline. These are small product samples, with imprecise counts, not an industry-wide series.
