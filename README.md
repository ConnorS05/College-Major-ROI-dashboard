# College Major ROI Dashboard

An interactive GitHub Pages dashboard based on the supplied college-major ROI dataset (30,000 graduate records; 18 original fields).

## Live dashboard

https://connors05.github.io/College-Major-ROI-dashboard/

## Dashboard files

- `index.html` — six-tab interactive dashboard: Overview, STEM ROI, Business ROI, Affordability, Graduation Success, and Location & Institution Tier.
- `data.json` — compact pre-aggregated metrics from the supplied source dataset.
- `.github/workflows/deploy-pages.yml` — automatically configures and deploys the site to GitHub Pages whenever `main` is updated.

## Deployment setup

The repository is public and the GitHub Actions workflow has been added. The first deployment completed successfully.

To check or manage publishing:

1. Open **Settings → Pages**.
2. Under **Build and deployment**, confirm the source is **GitHub Actions**. Do not choose **Deploy from a branch**; this repository uses the workflow.
3. Open the **Actions** tab and select **Deploy College Major ROI Dashboard** to see the latest deployment run. A green check means the workflow completed successfully.
4. Open the live dashboard at https://connors05.github.io/College-Major-ROI-dashboard/. If you just enabled Pages or pushed a new update, allow GitHub Pages a short time to propagate, then hard-refresh the page.

## Metrics and caveats

- Net ROI, net cost, debt, and 10-year earnings use the dataset's corresponding precomputed fields and are presented as averages.
- STEM and Business comparisons are limited to the majors represented in the source data.
- Internship and graduation comparisons are descriptive; the observational dataset does not establish causation.
- The source includes broad region labels but no city, state, or coordinates, so the region view is a comparison chart rather than a geographic map.
- Institution analysis is by institution tier; no individual college names are provided.
- Accounting is not listed as a major in the source dataset and is therefore not ranked.
- The 16-slide revised PowerPoint is available as a separate download in the ChatGPT conversation; this GitHub text-file transfer workflow cannot upload the binary `.pptx` file directly.
