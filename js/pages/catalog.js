import { featureHref } from '../router.js';
import { esc, pageHeader, badge } from '../components/ui.js';
import { icon } from '../components/icons.js';

/**
 * Authoritative registry of all 23 Meal Mitra features (exact numbers & names).
 */
export const FEATURES = [
  // Prevent and manage food
  {
    num: 1,
    group: 'Prevent and manage food',
    name: 'AI Food Waste Detective',
    workspace: 'Prep & Menu',
    summary: 'Recurring patterns from saved waste entries. Uses transparent rule-based demo insights until the backend is live.',
    modeLabel: 'Rule-based demo insights',
    modeVariant: 'amber',
  },
  {
    num: 2,
    group: 'Prevent and manage food',
    name: 'Predictive Food Preparation Optimiser',
    workspace: 'Prep & Menu',
    summary: 'Input service date, menu item, expected attendance, and historical context to review illustrative prep estimates.',
    modeLabel: 'Illustrative demo estimate',
    modeVariant: 'amber',
  },
  {
    num: 3,
    group: 'Prevent and manage food',
    name: 'AI Food Waste Experiment Lab',
    workspace: 'Prep & Menu',
    summary: 'Compare baseline and post-intervention periods using waste per meal served while tracking demand changes.',
    modeLabel: 'Measured comparison tool',
    modeVariant: 'info',
  },
  {
    num: 12,
    group: 'Prevent and manage food',
    name: 'Food Waste Digital Twin & Scenario Simulator',
    workspace: 'Prep & Menu',
    summary: 'Compare preparation scenarios (e.g., 100 vs 90 portions) and attendance swings. Labelled as a scenario estimate.',
    modeLabel: 'Scenario estimate',
    modeVariant: 'amber',
  },
  {
    num: 13,
    group: 'Prevent and manage food',
    name: 'Smart Inventory & Expiry Tracker',
    workspace: 'Waste & Inventory',
    summary: 'CRUD inventory records with automatic expired, expires today, expires soon, and in-date reminders and filters.',
    modeLabel: 'Local CRUD + alerts',
    modeVariant: 'ok',
  },
  {
    num: 14,
    group: 'Prevent and manage food',
    name: 'Quick Waste Logging Assistant',
    workspace: 'Waste & Inventory',
    summary: 'Validated form to log, edit, filter, and export food waste records by dish, quantity, reason, date, and site.',
    modeLabel: 'Local CRUD + CSV',
    modeVariant: 'ok',
  },
  {
    num: 15,
    group: 'Prevent and manage food',
    name: 'Ingredient Purchase Planner',
    workspace: 'Prep & Menu',
    summary: 'Review current stock, forecast needs, buffer, and editable proposed purchase amounts before ordering.',
    modeLabel: 'Illustrative calculation',
    modeVariant: 'amber',
  },
  {
    num: 16,
    group: 'Prevent and manage food',
    name: 'Menu & Portion Insights',
    workspace: 'Prep & Menu',
    summary: 'Review dishes, portions, and waste patterns from saved records; add notes or flag items for investigation.',
    modeLabel: 'Derived from saved logs',
    modeVariant: 'info',
  },
  {
    num: 17,
    group: 'Prevent and manage food',
    name: 'Event Pre-Planning',
    workspace: 'Prep & Menu',
    summary: 'Plan community events with expected attendance, menu notes, pickup planning, and one-click rescue request draft.',
    modeLabel: 'Local CRUD',
    modeVariant: 'ok',
  },

  // Rescue and community coordination
  {
    num: 6,
    group: 'Rescue and community coordination',
    name: 'NGO Demand Prediction & Matching',
    workspace: 'Rescue Hub',
    summary: 'Transparent match suggestions explaining category, capacity, and neighbourhood fit. Human confirmation required.',
    modeLabel: 'Transparent demo match',
    modeVariant: 'amber',
  },
  {
    num: 7,
    group: 'Rescue and community coordination',
    name: 'Intelligent Rescue Logistics Coordinator',
    workspace: 'Rescue Hub',
    summary: 'Plan pickup timing, volunteer assignment, and simulated route estimates (no live map service connected).',
    modeLabel: 'Simulated route',
    modeVariant: 'amber',
  },
  {
    num: 8,
    group: 'Rescue and community coordination',
    name: 'Smart Ingredient Exchange Network',
    workspace: 'Rescue Hub',
    summary: 'Create, browse, and manage surplus ingredient listings between kitchens with quality-check and eligibility notes.',
    modeLabel: 'Human confirmation req.',
    modeVariant: 'info',
  },
  {
    num: 9,
    group: 'Rescue and community coordination',
    name: 'Emergency Food Rescue Mode',
    workspace: 'Rescue Hub',
    summary: 'Fast-path urgent surplus submission for events or sudden excess, routed straight to Needs Human Review.',
    modeLabel: 'Urgent workflow',
    modeVariant: 'red',
  },
  {
    num: 18,
    group: 'Rescue and community coordination',
    name: 'Rescue Task Board & Notifications',
    workspace: 'Rescue Hub',
    summary: 'Searchable board and list across all 9 stages with human confirmation for consequential transitions.',
    modeLabel: 'Simulated status flow',
    modeVariant: 'info',
  },
  {
    num: 19,
    group: 'Rescue and community coordination',
    name: 'Volunteer & Driver Management',
    workspace: 'Rescue Hub',
    summary: 'Manage volunteer/driver profiles, availability, and declared pickup capacity; associate with demo pickups.',
    modeLabel: 'No live SMS/dispatch',
    modeVariant: 'amber',
  },
  {
    num: 20,
    group: 'Rescue and community coordination',
    name: 'Verified Partner Profiles',
    workspace: 'Partners & Admin',
    summary: 'Partner directory distinguishing Profile entered, Review pending, and Profile reviewed (not safety certification).',
    modeLabel: 'Human review workflow',
    modeVariant: 'info',
  },

  // Food-safety records and impact
  {
    num: 4,
    group: 'Food-safety records and impact',
    name: 'Digital Food Passport with QR Traceability',
    workspace: 'Food Safety & QR',
    summary: 'Batch records with donor, storage, checklist, and handover status. Uses Python QR endpoint only when live.',
    modeLabel: 'QR needs backend',
    modeVariant: 'amber',
  },
  {
    num: 5,
    group: 'Food-safety records and impact',
    name: 'Food Safety & Rescue Window Engine',
    workspace: 'Food Safety & QR',
    summary: 'Flags missing or concerning batch metadata for human review. Never certifies food as safe automatically.',
    modeLabel: 'Human review flags',
    modeVariant: 'red',
  },
  {
    num: 21,
    group: 'Food-safety records and impact',
    name: 'Incident & Batch Alert Manager',
    workspace: 'Food Safety & QR',
    summary: 'Create incidents linked to batch IDs, track human-review status, and push alerts into the Task Centre.',
    modeLabel: 'Local CRUD + alerts',
    modeVariant: 'ok',
  },
  {
    num: 10,
    group: 'Food-safety records and impact',
    name: 'Zero-Waste Pathway Selector',
    workspace: 'Waste & Inventory',
    summary: 'Record proposed alternatives (authorised animal feed, composting, biogas, regulated disposal) with compliance checks.',
    modeLabel: 'Person checks rules',
    modeVariant: 'info',
  },
  {
    num: 11,
    group: 'Food-safety records and impact',
    name: 'Verified Sustainability Impact Ledger',
    workspace: 'Impact & Reports',
    summary: 'Strictly separates Predicted, Measured, Donated, Collected, Recipient-confirmed, and Estimated environmental impact.',
    modeLabel: 'Separated ledger + CSV',
    modeVariant: 'ok',
  },
  {
    num: 23,
    group: 'Food-safety records and impact',
    name: 'Multi-Site Admin Dashboard',
    workspace: 'Partners & Admin',
    summary: 'Compare sites side-by-side using saved records. Backend RBAC enforces actual site-level permissions.',
    modeLabel: 'Multi-site summary',
    modeVariant: 'info',
  },
  {
    num: 22,
    group: 'Food-safety records and impact',
    name: 'Multilingual & Low-Bandwidth Interface',
    workspace: 'Settings',
    summary: 'Switch English / ಕನ್ನಡ with document language updates and toggle low-bandwidth SVG/flat-UI mode.',
    modeLabel: 'Active in UI',
    modeVariant: 'ok',
  },
];

export const FEATURE_GROUPS = [
  'Prevent and manage food',
  'Rescue and community coordination',
  'Food-safety records and impact',
];

export function renderCatalogPage(container) {
  container.innerHTML = `
    ${pageHeader({
      breadcrumb: 'Meal Mitra / Feature Directory',
      title: 'Features',
      subtitle: 'Select any of the 23 Meal Mitra features below to open its screen. Items relying on FastAPI or AI are clearly labelled.',
    })}

    <div class="toolbar">
      <input type="search" id="feat-search" placeholder="Filter by feature name or workspace..." aria-label="Filter features">
      <select id="feat-group-filter" aria-label="Filter by group">
        <option value="all">All groups (23)</option>
        ${FEATURE_GROUPS.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join('')}
      </select>
      <span class="spacer"></span>
      <span class="cell-sub" id="feat-count">Showing 23 of 23 features</span>
    </div>

    <div id="feat-grid-host" class="stack"></div>
  `;

  const searchInput = container.querySelector('#feat-search');
  const groupSelect = container.querySelector('#feat-group-filter');
  const host = container.querySelector('#feat-grid-host');
  const countEl = container.querySelector('#feat-count');

  function draw() {
    const q = searchInput.value.trim().toLowerCase();
    const grp = groupSelect.value;

    const filtered = FEATURES.filter((f) => {
      if (grp !== 'all' && f.group !== grp) return false;
      if (!q) return true;
      return `${f.num} ${f.name} ${f.workspace} ${f.summary} ${f.group}`.toLowerCase().includes(q);
    });

    countEl.textContent = `Showing ${filtered.length} of ${FEATURES.length} features`;

    if (!filtered.length) {
      host.innerHTML = `<div class="card"><div class="empty-state"><p>No features match "${esc(q)}".</p></div></div>`;
      return;
    }

    const groupsToShow = FEATURE_GROUPS.filter((g) => filtered.some((f) => f.group === g));
    host.innerHTML = groupsToShow
      .map((group) => {
        const items = filtered.filter((f) => f.group === group).sort((a, b) => a.num - b.num);
        return `
          <section class="stack" style="gap:12px;">
            <div class="row-wrap" style="border-bottom:1px solid var(--border);padding-bottom:6px;">
              <h2 style="font-size:1.08rem;color:var(--forest-950);">${esc(group)}</h2>
              <span class="badge badge-neutral">${items.length}</span>
            </div>
            <div class="grid grid-3">
              ${items
                .map(
                  (f) => `
                <article class="feature-card">
                  <div class="feature-card-head">
                    ${badge(f.modeLabel, f.modeVariant, f.modeVariant === 'ok' ? 'checkCircle' : f.modeVariant === 'red' ? 'alert' : 'info')}
                  </div>
                  <h3>${esc(f.name)}</h3>
                  <p>${esc(f.summary)}</p>
                  <div class="feature-card-foot">
                    <span class="cell-sub" style="margin:0;">${esc(f.workspace)}</span>
                    <a href="${featureHref(f.num)}" class="btn btn-secondary btn-sm">Open ${icon('arrowRight', 13)}</a>
                  </div>
                </article>`
                )
                .join('')}
            </div>
          </section>
        `;
      })
      .join('');
  }

  searchInput.addEventListener('input', draw);
  groupSelect.addEventListener('change', draw);
  draw();
}
