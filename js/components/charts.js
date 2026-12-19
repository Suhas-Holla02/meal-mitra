import { state } from '../state.js';
import { esc } from './ui.js';

/**
 * Meal Mitra — Chart Renderer
 * Uses Chart.js when loaded and NOT in Low-Bandwidth Mode.
 * Falls back automatically to crisp, accessible, labeled inline SVG charts
 * when Chart.js is unreachable (offline) or Low-Bandwidth Mode is active.
 */

const activeCharts = new Map();

export function destroyAllCharts() {
  activeCharts.forEach((instance) => {
    try {
      instance.destroy();
    } catch {
      // ignore
    }
  });
  activeCharts.clear();
}

export const CHART_COLORS = [
  '#123B2F', // deep evergreen
  '#48A987', // fresh teal
  '#F4AD45', // mango orange
  '#E66F5D', // soft coral
  '#9EC93B', // accessible citrus lime accent
  '#718078', // muted green-grey
  '#1E654E', // mid evergreen-teal
  '#C97F28', // deep mango
];

function shouldUseChartJs() {
  return typeof window.Chart === 'function' && !state.prefs.lowBandwidth;
}

/**
 * Render a chart into a container element ID or element.
 * config: { type: 'bar' | 'line' | 'doughnut', labels: [], datasets: [{ label, data, color }], unit: '' }
 */
export function renderChart(containerOrId, config) {
  const container = typeof containerOrId === 'string' ? document.getElementById(containerOrId) : containerOrId;
  if (!container) return;

  const id = container.id || `chart-${Math.random().toString(36).slice(2, 7)}`;
  if (activeCharts.has(id)) {
    try {
      activeCharts.get(id).destroy();
    } catch {
      // ignore
    }
    activeCharts.delete(id);
  }

  const labels = config.labels || [];
  const datasets = (config.datasets || []).map((ds, i) => ({
    ...ds,
    color: ds.color || CHART_COLORS[i % CHART_COLORS.length],
  }));

  const hasData = labels.length > 0 && datasets.some((ds) => ds.data.some((v) => Number(v) > 0));
  if (!hasData) {
    container.innerHTML = `<div class="empty-state" style="padding:28px 12px;"><p>No data available yet for this chart.</p></div>`;
    return;
  }

  if (shouldUseChartJs()) {
    container.innerHTML = `<canvas class="chart-canvas" role="img" aria-label="${esc(config.ariaLabel || config.title || 'Chart')}"></canvas>`;
    const canvas = container.querySelector('canvas');
    const isPie = config.type === 'doughnut';

    const chart = new window.Chart(canvas.getContext('2d'), {
      type: config.type === 'horizontalBar' ? 'bar' : config.type,
      data: {
        labels,
        datasets: datasets.map((ds) => ({
          label: ds.label,
          data: ds.data,
          backgroundColor: isPie
            ? labels.map((_, idx) => ds.colors?.[idx] || CHART_COLORS[idx % CHART_COLORS.length])
            : ds.color,
          borderColor: isPie ? '#ffffff' : ds.color,
          borderWidth: config.type === 'line' ? 2.5 : isPie ? 2 : 1,
          borderRadius: config.type === 'bar' || config.type === 'horizontalBar' ? 5 : 0,
          tension: 0.25,
          fill: false,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: config.type === 'horizontalBar' ? 'y' : 'x',
        plugins: {
          legend: {
            display: isPie || datasets.length > 1,
            position: isPie ? 'bottom' : 'top',
            labels: { boxWidth: 12, font: { size: 12 } },
          },
          tooltip: {
            callbacks: {
              label(ctx) {
                const v = ctx.parsed?.y ?? ctx.parsed?.x ?? ctx.parsed;
                return `${ctx.dataset.label ? ctx.dataset.label + ': ' : ''}${v}${config.unit ? ' ' + config.unit : ''}`;
              },
            },
          },
        },
        scales: isPie
          ? {}
          : {
              x: {
                grid: { display: false },
                ticks: { font: { size: 11 } },
              },
              y: {
                beginAtZero: true,
                grid: { color: '#E6F0E8' },
                ticks: {
                  font: { size: 11 },
                  callback(v) {
                    return config.type === 'horizontalBar' ? this.getLabelForValue(v) : `${v}`;
                  },
                },
              },
            },
      },
    });
    activeCharts.set(id, chart);
  } else {
    renderSvgFallback(container, { ...config, labels, datasets });
  }
}

function renderSvgFallback(container, config) {
  const { type, labels, datasets, unit = '' } = config;
  const modeLabel = state.prefs.lowBandwidth ? 'Lightweight SVG chart (low-bandwidth mode)' : 'Built-in SVG chart (Chart.js offline fallback)';

  if (type === 'doughnut') {
    const vals = (datasets[0]?.data || []).map((v) => Math.max(0, Number(v) || 0));
    const total = vals.reduce((a, b) => a + b, 0) || 1;
    const colors = datasets[0]?.colors || CHART_COLORS;
    const r = 56;
    const cx = 74;
    const cy = 74;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    const slices = vals
      .map((v, i) => {
        if (v <= 0) return '';
        const frac = v / total;
        const dash = frac * circ;
        const slice = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${colors[i % colors.length]}" stroke-width="24" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"><title>${esc(labels[i])}: ${v}${unit ? ' ' + esc(unit) : ''}</title></circle>`;
        offset += dash;
        return slice;
      })
      .join('');

    container.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;gap:18px;flex-wrap:wrap;height:100%;padding:8px 0;">
        <svg width="148" height="148" viewBox="0 0 148 148" role="img" aria-label="${esc(config.ariaLabel || config.title || 'Doughnut chart')}">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#E6F0E8" stroke-width="24"/>
          ${slices}
          <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="14" font-weight="800" fill="#26352E">${total % 1 === 0 ? total : total.toFixed(1)}</text>
        </svg>
        <div class="chart-legend" style="flex-direction:column;gap:6px;margin-top:0;">
          ${labels
            .map(
              (lbl, i) => `
            <span class="chart-legend-item">
              <span class="chart-legend-swatch" style="background:${colors[i % colors.length]}"></span>
              <span>${esc(lbl)}: <strong class="tabular">${vals[i]}${unit ? ' ' + esc(unit) : ''}</strong></span>
            </span>`
            )
            .join('')}
        </div>
      </div>
      <div style="font-size:0.68rem;color:var(--ink-500);text-align:right;margin-top:-16px;">${esc(modeLabel)}</div>
    `;
    return;
  }

  // Bar / horizontalBar / Line SVG fallback
  const W = 520;
  const H = 220;
  const padL = 44;
  const padR = 14;
  const padT = 18;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const allVals = datasets.flatMap((ds) => ds.data.map((v) => Math.max(0, Number(v) || 0)));
  const maxVal = Math.max(1, ...allVals) * 1.12;

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((t) => {
      const y = padT + plotH - t * plotH;
      const val = (t * maxVal).toFixed(maxVal >= 10 ? 0 : 1);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#E6F0E8" stroke-width="1"/>
              <text x="${padL - 7}" y="${y + 4}" text-anchor="end" font-size="10" fill="#576860">${val}</text>`;
    })
    .join('');

  const slotW = plotW / Math.max(1, labels.length);
  let seriesSvg = '';

  if (type === 'line') {
    seriesSvg = datasets
      .map((ds) => {
        const pts = ds.data
          .map((v, i) => {
            const x = padL + i * slotW + slotW / 2;
            const y = padT + plotH - (Math.max(0, Number(v) || 0) / maxVal) * plotH;
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          })
          .join(' ');
        const dots = ds.data
          .map((v, i) => {
            const x = padL + i * slotW + slotW / 2;
            const y = padT + plotH - (Math.max(0, Number(v) || 0) / maxVal) * plotH;
            return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${ds.color}" stroke="#fff" stroke-width="1.5"><title>${esc(labels[i])} · ${esc(ds.label)}: ${v}${unit ? ' ' + esc(unit) : ''}</title></circle>`;
          })
          .join('');
        return `<polyline fill="none" stroke="${ds.color}" stroke-width="2.5" points="${pts}"/>${dots}`;
      })
      .join('');
  } else {
    const barCount = datasets.length;
    const barW = Math.max(6, Math.min(34, (slotW * 0.72) / barCount));
    const groupW = barW * barCount + (barCount - 1) * 3;
    seriesSvg = datasets
      .map((ds, dIdx) =>
        ds.data
          .map((v, i) => {
            const num = Math.max(0, Number(v) || 0);
            const h = (num / maxVal) * plotH;
            const x = padL + i * slotW + (slotW - groupW) / 2 + dIdx * (barW + 3);
            const y = padT + plotH - h;
            return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="3" fill="${ds.color}"><title>${esc(labels[i])} · ${esc(ds.label)}: ${num}${unit ? ' ' + esc(unit) : ''}</title></rect>`;
          })
          .join('')
      )
      .join('');
  }

  const xLabels = labels
    .map((lbl, i) => {
      const x = padL + i * slotW + slotW / 2;
      const short = String(lbl).length > 14 ? String(lbl).slice(0, 12) + '…' : String(lbl);
      return `<text x="${x.toFixed(1)}" y="${H - padB + 16}" text-anchor="middle" font-size="10" fill="#4F6058">${esc(short)}</text>`;
    })
    .join('');

  const legend =
    datasets.length > 1
      ? `<div class="chart-legend">${datasets
          .map(
            (ds) =>
              `<span class="chart-legend-item"><span class="chart-legend-swatch" style="background:${ds.color}"></span><span>${esc(ds.label)}</span></span>`
          )
          .join('')}</div>`
      : '';

  container.innerHTML = `
    <div style="display:flex;flex-direction:column;height:100%;">
      <svg class="chart-fallback-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(config.ariaLabel || config.title || 'Chart')}">
        ${gridLines}
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#C9C0AF" stroke-width="1"/>
        ${seriesSvg}
        ${xLabels}
      </svg>
      ${legend}
      <div style="font-size:0.68rem;color:var(--ink-500);text-align:right;margin-top:4px;">${esc(modeLabel)}</div>
    </div>
  `;
}
