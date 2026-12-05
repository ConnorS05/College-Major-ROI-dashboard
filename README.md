# College Major ROI Dashboard

An interactive GitHub Pages dashboard based on the supplied college-major ROI dataset (30,000 graduate records; 18 original fields).

## Dashboard

- `index.html` — six-tab interactive dashboard: Overview, STEM ROI, Business ROI, Affordability, Graduation Success, and Location & Institution Tier.
- `data.json` — compact pre-aggregated metrics from the source dataset. The dashboard charts update when you switch tabs and change the STEM/Business chart metric between net ROI and 10-year earnings.

## Enable GitHub Pages

1. Open this repository's **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)`, then save.
4. The dashboard URL should be:
   https://connors05.github.io/College-Major-ROI-dashboard/

The repository is private at present. GitHub Pages publishing from a private repository depends on the GitHub plan and Pages permissions. Make the repository public or enable a supported private Pages configuration if GitHub does not allow deployment.

## Metrics and caveats

- Net ROI, net cost, debt, and 10-year earnings use the dataset's corresponding precomputed fields and are presented as averages.
- STEM and Business comparisons are limited to the majors represented in the source data.
- Internship and graduation comparisons are descriptive; the observational dataset does not establish causation.
- The source includes broad region labels but no city, state, or coordinates, so the region view is a comparison chart rather than a geographic map.
- Institution analysis is by institution tier; no individual college names are provided.
- Accounting is not listed as a major in the source dataset and is therefore not ranked.
- The updated 16-slide PowerPoint is delivered separately in this conversation; this text-file publishing integration cannot upload the binary `.pptx` file directly.
