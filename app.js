(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const charts = {};
  const PALETTE = ['#66a6ff', '#4dd4bd', '#f5c66a', '#f07c83', '#a78bfa', '#63d7a3', '#f59eaf'];
  const LABELS = {
    avg_net_roi: 'Average net ROI', avg_net_cost: 'Average net cost', avg_debt: 'Average debt',
    avg_earnings_10yr: '10-year earnings', avg_added_earnings_10yr: 'Added 10-year earnings',
    avg_roi_pct: 'ROI percentage', on_time_rate: 'On-time graduation rate', internship_rate: 'Internship participation',
    avg_gpa: 'Average GPA'
  };
  let DATA = null;

  const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(value) || 0);
  const percent = (value) => `${(100 * (Number(value) || 0)).toFixed(1)}%`;
  const number = (value, decimals = 2) => Number(value).toFixed(decimals);
  const title = (value) => String(value).replaceAll('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const fmt = (key, value) => key === 'avg_roi_pct' ? `${number(value, 1)}%` : (key === 'on_time_rate' || key === 'internship_rate') ? percent(value) : key === 'avg_gpa' ? number(value, 2) : money(value);
  const records = (value) => Number(value || 0).toLocaleString('en-US');

  function setStatus(message, error = false) {
    const el = $('loadStatus');
    if (el) {
      el.textContent = message;
      el.style.color = error ? '#ffb8bf' : '#a2b2c8';
    }
  }

  function showError(message) {
    setStatus(message, true);
    const target = $('overviewInsight');
    if (target) {
      target.className = 'error';
      target.textContent = message;
    }
  }

  function loadChartJs() {
    if (window.Chart) return Promise.resolve();
    const sources = [
      'https://cdn.jsdelivr.net/npm/chart.js@4.4.8/dist/chart.umd.min.js',
      'https://unpkg.com/chart.js@4.4.8/dist/chart.umd.js'
    ];
    return new Promise((resolve, reject) => {
      let index = 0;
      const attempt = () => {
        if (window.Chart) return resolve();
        if (index >= sources.length) return reject(new Error('Chart.js could not be loaded from either chart library host.'));
        const script = document.createElement('script');
        script.src = sources[index++];
        script.onload = () => window.Chart ? resolve() : attempt();
        script.onerror = attempt;
        document.head.appendChild(script);
      };
      attempt();
    });
  }

  function chartOptions(extra = {}) {
    const base = {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 250 },
      interaction: { mode: 'nearest', intersect: true },
      plugins: {
        legend: { labels: { color: '#c8d6e8', boxWidth: 12, usePointStyle: true } },
        tooltip: { enabled: true, backgroundColor: '#07111f', titleColor: '#fff', bodyColor: '#dce8f7', borderColor: '#47617f', borderWidth: 1, padding: 11 }
      },
      scales: {
        x: { ticks: { color: '#a2b2c8' }, grid: { color: 'rgba(116,145,180,.14)' }, border: { color: '#344960' } },
        y: { ticks: { color: '#a2b2c8' }, grid: { color: 'rgba(116,145,180,.14)' }, border: { color: '#344960' } }
      }
    };
    return { ...base, ...extra, plugins: { ...base.plugins, ...(extra.plugins || {}) }, scales: { ...base.scales, ...(extra.scales || {}) } };
  }

  function draw(id, type, labels, datasets, options = {}) {
    const canvas = $(id);
    if (!canvas) throw new Error(`Missing chart canvas: ${id}`);
    if (charts[id]) charts[id].destroy();
    charts[id] = new window.Chart(canvas.getContext('2d'), {
      type,
      data: { labels, datasets },
      options: chartOptions(options)
    });
  }

  function drawBars(id, rows, metric, opts = {}) {
    const sorted = rows.slice().sort((a, b) => Number(b[metric]) - Number(a[metric]));
    const labels = sorted.map((row) => title(row.name || row.major || row.region || row.institution_tier));
    const values = sorted.map((row) => Number(row[metric]) || 0);
    const horizontal = opts.horizontal !== false;
    const label = opts.label || LABELS[metric] || title(metric);
    const colors = sorted.map((_, index) => PALETTE[index % PALETTE.length]);
    draw(id, 'bar', labels, [{ label, data: values, backgroundColor: colors, borderRadius: 6, maxBarThickness: 34 }], {
      indexAxis: horizontal ? 'y' : 'x',
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (context) => `${label}: ${fmt(metric, context.raw)}` } }
      },
      scales: {
        x: { ticks: { color: '#a2b2c8', callback: horizontal ? (value) => axisTick(metric, value) : undefined }, grid: { color: 'rgba(116,145,180,.14)' } },
        y: { ticks: { color: '#c8d6e8' }, grid: { display: !horizontal, color: 'rgba(116,145,180,.14)' } }
      }
    });
  }

  function axisTick(metric, value) {
    if (metric === 'avg_roi_pct') return `${Number(value).toFixed(0)}%`;
    if (metric === 'on_time_rate' || metric === 'internship_rate') return percent(value);
    if (metric === 'avg_gpa') return Number(value).toFixed(1);
    const n = Number(value) || 0;
    return n >= 1000000 ? `$${(n / 1000000).toFixed(1)}m` : n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`;
  }

  function renderKpis(id, items) {
    $(id).innerHTML = items.map(([label, value, sub]) => `<div class="kpi"><div class="label">${label}</div><strong>${value}</strong><small>${sub}</small></div>`).join('');
  }

  function renderTable(id, rows, columns) {
    const head = columns.map(([label]) => `<th>${label}</th>`).join('');
    const body = rows.map((row) => `<tr>${columns.map(([, accessor]) => `<td>${accessor(row)}</td>`).join('')}</tr>`).join('');
    $(id).innerHTML = `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  function renderOverview() {
    const stem = DATA.categories.find((row) => row.major_category === 'STEM');
    const business = DATA.categories.find((row) => row.major_category === 'business');
    const total = DATA.metadata.records;
    const onTime = DATA.graduation.find((row) => Number(row.completed_on_time) === 1);
    renderKpis('overviewKpis', [
      ['Graduate records', records(total), 'Source dataset'],
      ['STEM average net ROI', money(stem.avg_net_roi), `${records(stem.records)} STEM records`],
      ['Business average net ROI', money(business.avg_net_roi), `${records(business.records)} Business records`],
      ['On-time graduation', percent(onTime.records / total), 'All records']
    ]);

    drawBars('catRoi', DATA.categories.map((row) => ({ ...row, name: row.major_category })), 'avg_net_roi', { label: 'Average net ROI' });
    drawBars('catEarn', DATA.categories.map((row) => ({ ...row, name: row.major_category })), 'avg_earnings_10yr', { label: 'Average 10-year earnings' });
    draw('catCompare', 'bar', ['Net ROI', 'Net cost', 'Debt', '10-year earnings', 'On-time graduation'], [
      { label: 'STEM', data: [stem.avg_net_roi, stem.avg_net_cost, stem.avg_debt, stem.avg_earnings_10yr, stem.on_time_rate * 100], backgroundColor: '#66a6ff', borderRadius: 5 },
      { label: 'Business', data: [business.avg_net_roi, business.avg_net_cost, business.avg_debt, business.avg_earnings_10yr, business.on_time_rate * 100], backgroundColor: '#4dd4bd', borderRadius: 5 }
    ], {
      plugins: { tooltip: { callbacks: { label: (ctx) => ctx.dataIndex === 4 ? `${ctx.dataset.label}: ${ctx.raw.toFixed(1)}%` : `${ctx.dataset.label}: ${money(ctx.raw)}` } } },
      scales: { x: { ticks: { color: '#c8d6e8' }, grid: { display: false } }, y: { ticks: { color: '#a2b2c8', callback: (v) => `$${Math.round(v / 1000)}k` }, grid: { color: 'rgba(116,145,180,.14)' } } }
    });
    $('overviewInsight').className = 'insight';
    $('overviewInsight').textContent = `STEM average net ROI is ${money(stem.avg_net_roi - business.avg_net_roi)} higher than Business in this dataset. Their average net costs are close: ${money(stem.avg_net_cost)} for STEM and ${money(business.avg_net_cost)} for Business. The dataset also contains other study areas, displayed above for broader context.`;
  }

  function renderMajorSection(group) {
    const isStem = group === 'STEM';
    const metric = $(`${isStem ? 'stem' : 'business'}Metric`).value;
    const rows = DATA.majors.filter((row) => row.major_category === group);
    const category = DATA.categories.find((row) => row.major_category === group);
    const bestRoi = rows.slice().sort((a, b) => b.avg_net_roi - a.avg_net_roi)[0];
    const bestEarnings = rows.slice().sort((a, b) => b.avg_earnings_10yr - a.avg_earnings_10yr)[0];
    const prefix = isStem ? 'stem' : 'business';
    renderKpis(`${prefix}Kpis`, [
      [`${group} records`, records(category.records), 'In dataset'],
      ['Category average net ROI', money(category.avg_net_roi), 'Net ROI'],
      ['Highest ROI major', title(bestRoi.major), money(bestRoi.avg_net_roi)],
      ['Highest 10-year earnings', title(bestEarnings.major), money(bestEarnings.avg_earnings_10yr)]
    ]);
    drawBars(`${prefix}Chart`, rows.map((row) => ({ ...row, name: row.major })), metric, { label: LABELS[metric] || title(metric) });
    renderTable(`${prefix}Table`, rows.slice().sort((a, b) => b.avg_net_roi - a.avg_net_roi), [
      ['Major', (row) => title(row.major)], ['Records', (row) => records(row.records)], ['Net ROI', (row) => money(row.avg_net_roi)],
      ['10-year earnings', (row) => money(row.avg_earnings_10yr)], ['Net cost', (row) => money(row.avg_net_cost)],
      ['Debt', (row) => money(row.avg_debt)], ['ROI %', (row) => `${number(row.avg_roi_pct, 1)}%`]
    ]);
  }

  function renderAffordability() {
    const metric = $('affordMetric').value;
    const tiers = DATA.tiers;
    const lowCost = tiers.reduce((a, b) => a.avg_net_cost < b.avg_net_cost ? a : b);
    const lowDebt = tiers.reduce((a, b) => a.avg_debt < b.avg_debt ? a : b);
    const highRoi = tiers.reduce((a, b) => a.avg_net_roi > b.avg_net_roi ? a : b);
    renderKpis('affordKpis', [
      ['Lowest average net cost', money(lowCost.avg_net_cost), title(lowCost.institution_tier)],
      ['Lowest average debt', money(lowDebt.avg_debt), title(lowDebt.institution_tier)],
      ['Highest average net ROI', money(highRoi.avg_net_roi), title(highRoi.institution_tier)],
      ['Top Public average ROI', money(tiers.find((row) => row.institution_tier === 'top_public').avg_net_roi), 'Institution tier']
    ]);
    drawBars('tierMetric', tiers.map((row) => ({ ...row, name: row.institution_tier })), metric, { label: LABELS[metric] || title(metric) });

    // Scatter charts use points objects, with no category labels array.
    draw('tierScatter', 'scatter', [], [{
      label: 'Institution tiers',
      data: tiers.map((row) => ({ x: Number(row.avg_net_cost), y: Number(row.avg_net_roi), tier: title(row.institution_tier), n: row.records })),
      backgroundColor: '#4dd4bd', borderColor: '#e8fffa', borderWidth: 1, pointRadius: 8, pointHoverRadius: 11
    }], {
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => `${ctx.raw.tier} (${records(ctx.raw.n)} records) · Cost: ${money(ctx.raw.x)} · Net ROI: ${money(ctx.raw.y)}` } }
      },
      scales: {
        x: { title: { display: true, text: 'Average net cost (USD)', color: '#c8d6e8' }, ticks: { color: '#a2b2c8', callback: (v) => axisTick('avg_net_cost', v) }, grid: { color: 'rgba(116,145,180,.14)' } },
        y: { title: { display: true, text: 'Average net ROI (USD)', color: '#c8d6e8' }, ticks: { color: '#a2b2c8', callback: (v) => axisTick('avg_net_roi', v) }, grid: { color: 'rgba(116,145,180,.14)' } }
      }
    });
    renderTable('tierTable', tiers.slice().sort((a, b) => b.avg_net_roi - a.avg_net_roi), [
      ['Institution tier', (row) => title(row.institution_tier)], ['Records', (row) => records(row.records)], ['Avg. net ROI', (row) => money(row.avg_net_roi)],
      ['Avg. net cost', (row) => money(row.avg_net_cost)], ['Avg. debt', (row) => money(row.avg_debt)], ['On-time rate', (row) => percent(row.on_time_rate)]
    ]);
  }

  function renderSuccess() {
    const onTime = DATA.graduation.find((row) => Number(row.completed_on_time) === 1);
    const delayed = DATA.graduation.find((row) => Number(row.completed_on_time) === 0);
    const internship = DATA.internships.find((row) => Number(row.had_internship) === 1);
    const noInternship = DATA.internships.find((row) => Number(row.had_internship) === 0);
    const total = DATA.metadata.records;
    const internshipMetric = $('internMetric').value;
    const graduationMetric = $('gradMetric').value;
    renderKpis('successKpis', [
      ['On-time graduates', records(onTime.records), percent(onTime.records / total)],
      ['Internship participation', records(internship.records), percent(internship.records / total)],
      ['ROI with internship', money(internship.avg_net_roi), 'Internship group average'],
      ['ROI without internship', money(noInternship.avg_net_roi), 'No-internship group average']
    ]);

    draw('gradChart', 'doughnut', ['Graduated on time', 'Did not graduate on time'], [{
      data: [onTime.records, delayed.records], backgroundColor: ['#4dd4bd', '#f07c83'], borderColor: '#142238', borderWidth: 3, hoverOffset: 7
    }], { plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${records(ctx.raw)} (${percent(ctx.raw / total)})` } } } });

    const internMetricLabel = LABELS[internshipMetric] || title(internshipMetric);
    draw('internChart', 'bar', ['With internship', 'Without internship'], [
      { label: internMetricLabel, data: [internship[internshipMetric], noInternship[internshipMetric]], backgroundColor: ['#4dd4bd', '#66a6ff'], borderRadius: 6 }
    ], { plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => `${internMetricLabel}: ${fmt(internshipMetric, ctx.raw)}` } } }, scales: { y: { ticks: { color: '#a2b2c8', callback: (v) => axisTick(internshipMetric, v) } } } });

    draw('gpaChart', 'bar', ['With internship', 'Without internship'], [{
      label: 'Average GPA', data: [internship.avg_gpa, noInternship.avg_gpa], backgroundColor: ['#f5c66a', '#a78bfa'], borderRadius: 6
    }], { plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => `Average GPA: ${number(ctx.raw, 2)}` } } }, scales: { y: { min: 0, max: 4, ticks: { color: '#a2b2c8' } } } });

    const gradMetricLabel = LABELS[graduationMetric] || title(graduationMetric);
    draw('gradRoiChart', 'bar', ['Graduated on time', 'Did not graduate on time'], [{
      label: gradMetricLabel, data: [onTime[graduationMetric], delayed[graduationMetric]], backgroundColor: ['#4dd4bd', '#f07c83'], borderRadius: 6
    }], { plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => `${gradMetricLabel}: ${fmt(graduationMetric, ctx.raw)}` } } }, scales: { y: { ticks: { color: '#a2b2c8', callback: (v) => axisTick(graduationMetric, v) } } } });
  }

  function renderLocation() {
    const regionMetric = $('regionMetric').value;
    const tierMetric = $('tierLocationMetric').value;
    const regions = DATA.regions;
    const tiers = DATA.tiers;
    const topRegion = regions.reduce((a, b) => a.avg_net_roi > b.avg_net_roi ? a : b);
    const tierMax = tiers.reduce((a, b) => a.avg_net_roi > b.avg_net_roi ? a : b);
    const tierMinCost = tiers.reduce((a, b) => a.avg_net_cost < b.avg_net_cost ? a : b);
    const roiRange = Math.max(...regions.map((row) => row.avg_net_roi)) - Math.min(...regions.map((row) => row.avg_net_roi));
    renderKpis('locationKpis', [
      ['Highest regional net ROI', money(topRegion.avg_net_roi), title(topRegion.region)],
      ['Regional ROI range', money(roiRange), 'Highest minus lowest'],
      ['Highest tier ROI', money(tierMax.avg_net_roi), title(tierMax.institution_tier)],
      ['Lowest tier cost', money(tierMinCost.avg_net_cost), title(tierMinCost.institution_tier)]
    ]);
    drawBars('regionChart', regions.map((row) => ({ ...row, name: row.region })), regionMetric, { label: LABELS[regionMetric] || title(regionMetric) });
    drawBars('tierRoiChart', tiers.map((row) => ({ ...row, name: row.institution_tier })), tierMetric, { label: LABELS[tierMetric] || title(tierMetric) });
    renderTable('regionTable', regions.slice().sort((a, b) => b.avg_net_roi - a.avg_net_roi), [
      ['Region', (row) => title(row.region)], ['Records', (row) => records(row.records)], ['Avg. net ROI', (row) => money(row.avg_net_roi)],
      ['Avg. net cost', (row) => money(row.avg_net_cost)], ['Avg. debt', (row) => money(row.avg_debt)],
      ['On-time rate', (row) => percent(row.on_time_rate)], ['Internship rate', (row) => percent(row.internship_rate)]
    ]);
  }

  function showPage(pageId) {
    document.querySelectorAll('.tabs button[data-page]').forEach((button) => button.classList.toggle('active', button.dataset.page === pageId));
    document.querySelectorAll('.page').forEach((section) => { section.hidden = section.id !== pageId; });
    requestAnimationFrame(() => Object.values(charts).forEach((chart) => chart.resize()));
  }

  function attachEvents() {
    $('tabs').addEventListener('click', (event) => {
      const button = event.target.closest('button[data-page]');
      if (button) showPage(button.dataset.page);
    });
    $('stemMetric').addEventListener('change', () => renderMajorSection('STEM'));
    $('businessMetric').addEventListener('change', () => renderMajorSection('business'));
    $('affordMetric').addEventListener('change', renderAffordability);
    $('internMetric').addEventListener('change', renderSuccess);
    $('gradMetric').addEventListener('change', renderSuccess);
    $('regionMetric').addEventListener('change', renderLocation);
    $('tierLocationMetric').addEventListener('change', renderLocation);
  }

  function init() {
    if (!window.Chart) throw new Error('Chart.js was not available after loading. Check your browser network access and refresh.');
    if (!DATA || !DATA.categories || !DATA.majors || !DATA.tiers || !DATA.regions || !DATA.internships || !DATA.graduation) {
      throw new Error('The dashboard data file is missing required sections or could not be parsed.');
    }
    attachEvents();
    renderOverview();
    renderMajorSection('STEM');
    renderMajorSection('business');
    renderAffordability();
    renderSuccess();
    renderLocation();
    setStatus(`Interactive charts ready · ${records(DATA.metadata.records)} graduate records loaded`);
    showPage('overview');
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      setStatus('Loading dataset…');
      const response = await fetch('./data.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`Could not load data.json (HTTP ${response.status}).`);
      DATA = await response.json();
      setStatus('Loading chart library…');
      await loadChartJs();
      init();
    } catch (error) {
      console.error('College ROI dashboard error:', error);
      showError(`Dashboard error: ${error.message}`);
    }
  });
})();