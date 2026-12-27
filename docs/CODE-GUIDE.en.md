# Code guide: Moore’s Law Lab

Read this guide in order or alongside `Moore-Law-Lab.html`. The standalone HTML is generated. Make changes under `src/`, then run `python build.py` from the project folder rather than editing both copies.

## 1. `src/shell.html`: the page structure

1. The document opens in Arabic with `lang="ar"` and `dir="rtl"`. The `data-i` attributes connect visible strings to the dictionary. `data-a` does the same for accessible labels.
2. The introduction says roughly two years per transistor-count doubling. This is a historical rule of thumb, not a physical law or a promise of twice the speed.
3. `explore` holds the year slider, chip selector, published and projected readouts, and the two charts. The processor list provides a textual alternative to the charts and links each sample to its source.
4. `calc` presents the formulas and three calculation modes. The unused input is hidden for each mode. `aria-live` announces updated results and errors without moving keyboard focus.
5. `learn` holds the fits and engineering lessons. `practice` receives exercise cards from JavaScript. The setting at the bottom controls the default language for the next launch.

## 2. `src/style.css`: appearance and reading direction

The `:root` variables share colors across the page. Dark green is used for reported samples and amber for projections. Marker shapes and line styles carry the same distinction without relying on color. `grid` puts the chart panels beside each other at desktop widths; `@media` stacks them on phones. `padding-inline` and other logical properties adapt to the language, while sliders, formulas, and chart time axes stay left-to-right. CSS does not choose counts or map them to coordinates.

## 3. `src/copy.js`: copy, data and sources

- `words`: each string pair is `[English, Arabic]`. Add a key here and reuse it as `data-i` to add a translated fixed label.
- `refs`: names and URLs for checked references. The [source ledger](SOURCES.md) documents the claim supported by each reference. Opening the app fetches no data from those URLs.
- `chips`: `year` is the introduction or announcement year, `count` is the reported transistor count, and `ref` points to its source. The Intel 4004 entry is 2,300 in 1971, from Intel's timeline poster. The Apple M1 entry is about 16 billion in 2020, from Apple's announcement. `approx` flags figures rounded at the source's published precision. Blank years have no sample, not an estimated historical count.
- `pkg: true` marks M2 Ultra. About 134 billion is a total for two M2 Max dies connected with a silicon interposer. The number is neither a single-die count nor an example of vertical stacking. Vertical 3D stacking places dies above one another and can save space or shorten some connections.
- `lessons`: explanations and source keys. Electrons can tunnel through a very thin insulating barrier, contributing to leakage. Higher power and heat make it harder to raise clock speeds. More cores help when work can be split across them; the gains do not apply to every task.
- `questions`: each exercise has a prompt `q`, hint `h`, worked answer `a` and numeric answer `n`. `math` marks rule-based exercises rather than chart-reading questions. These model scenarios are not hardware measurements.

## 4. `src/app.js`: state and helpers

`TODAY` follows the device's current year but never cuts off a recorded sample just because the system clock is behind. `DEFAULT_YEAR = 2006` starts on an example easily distinguished on the two scales. `uniqueYears` deduplicates years to keep previous/next navigation simple. `year`, `chosen`, and `model` keep the current year, chip and projection visibility. `practiceState` keeps input and disclosures during the session, including after a language change. Only the default language is saved to `localStorage` if the browser permits it.

`t` and `phrase` read translations. `bdi` isolates left-to-right strings and values in Arabic text. `parseNumber` normalizes Arabic and Persian digits and separators, validates the shape, and only then converts to a number. It accepts `٦٤٬٠٠٠` and `8e6`, but not words such as `8 million`.

## 5. Model and chart: `estimate`, `renderCharts`, `pick`

- The rule is `N(t) = N₀ × 2^((t − t₀) / d)`. Dividing elapsed time by `d` gives the number of doublings. For the dashed line, the anchor is Intel 4004, 2,300 in 1971, with `d = 2` years. The dashed line is not a fit and is independent of the calculator's inputs.
- Both charts get the same horizontal mapping: `x = L + (W − L − R) × (year − START)/(TODAY − START)`. `W` is the SVG viewbox width, `L` and `R` are margins.
- On the linear scale the height fraction is `count / max`. Equal vertical steps add the same count. Early observations lie close to zero because late values are much larger.
- On the log scale the fraction is `(log₂(count) − 10)/(maxLog − 10)`. `maxLog` is the exponent in the common upper count `2^maxLog`. The lower log bound is `2^10 = 1,024`, below the smallest sample; zero cannot be used because its logarithm is undefined. Each doubling adds 1 to the exponent. Tick labels skip five exponents to stay legible. Since SVG increases `y` downward, subtract the scaled height from the bottom coordinate `B`.
- `renderCharts` places a circle for each single-die sample and a diamond for the two-die package. Halos highlight the chosen year. Real samples are not joined with a line. The projected line is dashed to avoid implying a measured series.
- `pick` is the common handler for year changes. It reads all observed chips for that year or reports the absence of a sample, then updates both charts and the model readout.

## 6. Calculator: `runCalc`

1. **Count in a given year:** `N(t) = N₀ × 2^((t − t₀)/d)`. Starting with 16 billion in 2020, a two-year period doubles twice by 2024 and projects about 64 billion. This is not M4's reported count.
2. **Year a count is reached:** `t = t₀ + d × [log₂(X) − log₂(N₀)]`. The difference of logarithms avoids dividing extremely different values. If the threshold is already reached at the start, the calculator states that. Otherwise it shows the decimal year and the first whole-year sample at or above the threshold.
3. **Starting count:** `N₀ = X × 2^((t₀ − t)/d)`. The exponent is negative when the target comes later, undoing the growth.

Counts and doubling periods must be positive, years must be in 1–9999, and the two modes with an input target year reject years before the starting year. None of these modes edits the historical dataset.

## 7. Era comparison: `eraFit` and `renderEras`

1. Start with `x = year` and `y = log₂(count)` for each sample in one interval. Compute both means, then the centered sums `Sxx = Σ(x−x̄)²` and `Sxy = Σ[(x−x̄)(y−ȳ)]`.
2. The ordinary least squares slope is `Sxy / Sxx` in doublings per year. Its reciprocal `Sxx / Sxy` is the doubling period in years. Fewer than two points, identical years, or a nonpositive slope do not give a valid growth period.
3. The three teaching intervals are 1971 to 1993, 1993 to 2020, and 2020 to 2024, inclusive. By default the fit excludes multi-die packages because a larger package count does not tell us about increased density on one die. Including M2 Ultra changes the late sample size and slope but does not change the chart. These are small-sample fits, not industry-wide rates.
4. The bars use a shared scale in years per doubling. The two-year marker is a reference, not part of the fit.

## 8. Rendering, practice and events

`renderLessons` builds the explanations and keeps each disclosure's state. `renderPractice` builds one form per exercise and grades the numeric value when submitted. `gradeText` translates the stored status. No grade or answer leaves the browser. `renderLanguage` updates both the language and direction, then redraws while keeping the current year and exercise input. The event listeners at the end of the file connect controls once and start the lab.

## 9. Build and browser checks

`build.py` reads UTF-8, inserts CSS into the template, and puts `copy.js` before `app.js` so definitions exist before use. The output is a single HTML file with no dependency or connection needed. The optional `tests/browser_test.py` uses Chrome with the `websocket-client` Python package to check offline operation, interaction, fit changes, calculations, practice feedback, language persistence and mobile widths.
