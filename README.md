# College Major ROI Dashboard

An interactive dashboard built from the supplied college-major ROI CSV (30,000 graduate records and 18 source fields).

## Live site

https://connors05.github.io/College-Major-ROI-dashboard/

## Main files

- `index.html` — dashboard layout and six interactive tabs.
- `app.js` — independent chart-rendering and interaction logic, including all 13 charts and metric selectors.
- `data.json` — aggregate metrics freshly calculated from the original CSV. Includes all seven major categories, STEM and Business majors, institution tiers, regions, graduation groups, and internship groups.
- `.github/workflows/deploy-pages.yml` — deploys the site automatically with GitHub Pages when `main` changes.

## Dashboard sections

1. Overview: study-area ROI and earnings, with Business vs. STEM KPIs.
2. STEM ROI: major comparisons and selectable ROI, earnings, cost, debt, and ROI percentage metrics.
3. Business ROI: major comparisons and the same selectable metrics.
4. Affordability: selectable institution-tier chart, interactive cost-vs-ROI scatter plot, and tier detail table.
5. Graduation & internships: graduation split, internship outcome, GPA by internship, ROI/outcome by graduation timing, with outcome selectors.
6. Location & tier: region and institution-tier charts with independent metric selectors and regional table.

## Deployment

The repository uses GitHub Actions as its Pages publishing source. Check **Settings → Pages** and confirm the source is **GitHub Actions**. A successful run appears under **Actions → Deploy College Major ROI Dashboard**.

Live URL: https://connors05.github.io/College-Major-ROI-dashboard/

## Data notes

- Values are descriptive averages and rates from the supplied dataset, using its precomputed ROI, cost, debt, and earnings fields.
- Internships and graduation are associations in observational data, not proof of causation.
- The dataset contains broad regions but no state/city coordinates, so the Location tab compares regions rather than drawing a map.
- Institution results are grouped by tier; no individual institution names are supplied.
- Accounting is not present as a major in the source dataset and is not ranked.
