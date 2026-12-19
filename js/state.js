import { loadDemoData, saveDemoData, resetDemoData as resetSeed, loadPrefs, savePrefs } from './services/storage.js';
import { setApiBaseUrl, setDemoMode, getConnectionState } from './services/api.js';
import { setLang } from './i18n/index.js';

const listeners = new Set();

const prefs = loadPrefs();
let data = loadDemoData();

// Apply saved prefs immediately
setApiBaseUrl(prefs.apiBaseUrl);
setLang(prefs.lang);
if (prefs.lowBandwidth) {
  document.documentElement.setAttribute('data-low-bandwidth', 'true');
}

export const state = {
  get data() {
    return data;
  },
  get prefs() {
    return prefs;
  },
  get role() {
    return prefs.role;
  },
  get siteId() {
    return prefs.siteId;
  },
  get isLive() {
    return getConnectionState().isLive;
  },
};

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function emit(reason = 'change') {
  listeners.forEach((fn) => {
    try {
      fn(reason);
    } catch (err) {
      console.error('Meal Mitra subscriber error:', err);
    }
  });
}

export function mutate(updater, reason = 'data') {
  updater(data);
  saveDemoData(data);
  emit(reason);
}

export function updatePrefs(patch, reason = 'prefs') {
  Object.assign(prefs, patch);
  savePrefs(prefs);
  if ('lang' in patch) {
    setLang(prefs.lang);
  }
  if ('lowBandwidth' in patch) {
    document.documentElement.setAttribute('data-low-bandwidth', prefs.lowBandwidth ? 'true' : 'false');
  }
  if ('apiBaseUrl' in patch) {
    setApiBaseUrl(prefs.apiBaseUrl);
  }
  if (patch.forceDemoMode) {
    setDemoMode();
  }
  emit(reason);
}

export function resetAllDemoData() {
  data = resetSeed();
  emit('reset');
}

/* ==========================================================================
   Derived Selectors & Domain Logic (Honest, Transparent, Rule-Based)
   ========================================================================== */

export function filterBySite(list, siteId = prefs.siteId) {
  if (!Array.isArray(list)) return [];
  if (!siteId || siteId === 'all') return list;
  return list.filter((item) => item.siteId === siteId);
}

export function getSiteName(siteId) {
  const site = data.sites.find((s) => s.id === siteId);
  return site ? site.name : 'Unknown site';
}

export function getPartnerName(partnerId) {
  const p = data.partners.find((x) => x.id === partnerId);
  return p ? p.name : 'Unassigned';
}

export function getVolunteerName(volId) {
  const v = data.volunteers.find((x) => x.id === volId);
  return v ? v.name : 'Unassigned';
}

/**
 * Calculates expiry classification from YYYY-MM-DD date string.
 * Reminder: Expiry alert is NOT a food-safety certification.
 */
export function getExpiryStatus(expiryDateStr) {
  if (!expiryDateStr) {
    return { code: 'unknown', label: 'No date', badgeClass: 'badge-neutral', daysDiff: null };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(`${expiryDateStr}T00:00:00`);
  if (Number.isNaN(exp.getTime())) {
    return { code: 'unknown', label: 'Invalid date', badgeClass: 'badge-neutral', daysDiff: null };
  }
  const diffDays = Math.round((exp - today) / 86400000);
  if (diffDays < 0) {
    return { code: 'expired', label: 'Expired', badgeClass: 'badge-red', daysDiff: diffDays };
  }
  if (diffDays === 0) {
    return { code: 'today', label: 'Expires today', badgeClass: 'badge-red', daysDiff: 0 };
  }
  if (diffDays <= 3) {
    return { code: 'soon', label: `Expires soon (${diffDays}d)`, badgeClass: 'badge-amber', daysDiff: diffDays };
  }
  return { code: 'inDate', label: `In date (${diffDays}d)`, badgeClass: 'badge-ok', daysDiff: diffDays };
}

/**
 * Feature #5: Food Safety & Rescue Window Engine
 * Evaluates metadata completeness & elapsed preparation time and flags
 * items for HUMAN REVIEW. Never certifies food as safe or auto-approves.
 */
export function evaluateBatchFlags(batch) {
  const flags = [];
  if (!batch.preparedAt) {
    flags.push({ level: 'red', text: 'Missing preparation timestamp — required for human review.' });
  } else {
    const prepTime = new Date(batch.preparedAt).getTime();
    const ageHours = (Date.now() - prepTime) / 3600000;
    if (ageHours > 4) {
      flags.push({
        level: 'amber',
        text: `Preparation was ~${ageHours.toFixed(1)}h ago — person must review rescue window eligibility.`,
      });
    }
    if (ageHours > 6) {
      flags.push({
        level: 'red',
        text: `Extended holding window (~${ageHours.toFixed(1)}h) — escalate for human safety review before any handover.`,
      });
    }
  }
  if (!batch.storageDetails || !batch.storageDetails.trim()) {
    flags.push({ level: 'red', text: 'Missing storage & holding condition details.' });
  }
  if (!batch.allergens || !batch.allergens.trim()) {
    flags.push({ level: 'amber', text: 'Allergen note not recorded — verify before distribution.' });
  }
  const c = batch.checklist || {};
  if (!c.cleanContainers) flags.push({ level: 'amber', text: 'Checklist incomplete: clean food-grade containers.' });
  if (!c.coveredSealed) flags.push({ level: 'amber', text: 'Checklist incomplete: covered / sealed during holding.' });
  if (!c.visualCheckByHuman) flags.push({ level: 'amber', text: 'Human visual/sensory check not yet recorded.' });

  const openIncidents = data.incidents.filter(
    (inc) => inc.batchId === batch.id && inc.status !== 'Resolved'
  );
  if (openIncidents.length > 0) {
    flags.push({
      level: 'red',
      text: `${openIncidents.length} open incident(s) linked to this batch — human resolution required.`,
    });
  }

  return {
    batchId: batch.id,
    flagCount: flags.length,
    hasRed: flags.some((f) => f.level === 'red'),
    flags,
    reviewState: flags.length === 0 ? 'Metadata complete — human approval still required' : 'Flagged for human review',
  };
}

/**
 * Feature #1: Rule-based recurring pattern analysis from saved waste logs.
 * Explicitly labelled as DEMO INSIGHTS (not AI output).
 */
export function computeWasteDetectiveInsights(wasteLogs) {
  const insights = [];
  if (!wasteLogs.length) return insights;

  const byDish = new Map();
  const byReason = new Map();
  const byCategory = new Map();

  wasteLogs.forEach((w) => {
    const qty = Number(w.quantity) || 0;
    const dishKey = w.dish || 'Unnamed dish';
    const d = byDish.get(dishKey) || { count: 0, total: 0, overPrep: 0, plateLeftover: 0, unit: w.unit || 'kg' };
    d.count += 1;
    d.total += qty;
    if (w.reason === 'Over-preparation') d.overPrep += 1;
    if (w.reason === 'Plate leftover') d.plateLeftover += 1;
    byDish.set(dishKey, d);

    const r = byReason.get(w.reason) || { count: 0, total: 0 };
    r.count += 1;
    r.total += qty;
    byReason.set(w.reason, r);

    const c = byCategory.get(w.category) || { count: 0, total: 0 };
    c.count += 1;
    c.total += qty;
    byCategory.set(w.category, c);
  });

  // Top recurring dish
  const sortedDishes = [...byDish.entries()].sort((a, b) => b[1].total - a[1].total);
  if (sortedDishes.length) {
    const [dish, stats] = sortedDishes[0];
    insights.push({
      id: 'ins-dish',
      severity: stats.count >= 2 ? 'high' : 'medium',
      title: `Highest logged volume: ${dish}`,
      evidence: `${stats.total.toFixed(1)} ${stats.unit} across ${stats.count} saved log(s).`,
      suggestion:
        stats.overPrep >= 1
          ? 'Rule-based check: repeated "Over-preparation" reason detected. Consider testing a smaller late batch (see AI Food Waste Experiment Lab).'
          : 'Rule-based check: inspect portion sizes and attendance variance for this dish.',
    });
  }

  // Top reason
  const sortedReasons = [...byReason.entries()].sort((a, b) => b[1].total - a[1].total);
  if (sortedReasons.length) {
    const [reason, stats] = sortedReasons[0];
    insights.push({
      id: 'ins-reason',
      severity: 'medium',
      title: `Most frequent logged driver: ${reason}`,
      evidence: `${stats.total.toFixed(1)} units across ${stats.count} entry(ies).`,
      suggestion: 'Review this pattern with kitchen staff during the next shift briefing before changing prep targets.',
    });
  }

  // Expired in storage check
  const expLoss = byReason.get('Expired in storage');
  if (expLoss && expLoss.count > 0) {
    insights.push({
      id: 'ins-expiry',
      severity: 'high',
      title: 'Storage expiry loss recorded',
      evidence: `${expLoss.total.toFixed(1)} units logged as "Expired in storage" (${expLoss.count} entry/ies).`,
      suggestion: 'Cross-check Smart Inventory & Expiry Tracker FIFO ordering and Ingredient Purchase Planner.',
    });
  }

  // Category concentration
  const sortedCats = [...byCategory.entries()].sort((a, b) => b[1].total - a[1].total);
  if (sortedCats.length) {
    const [cat, stats] = sortedCats[0];
    insights.push({
      id: 'ins-cat',
      severity: 'low',
      title: `Top category by logged waste: ${cat}`,
      evidence: `${stats.total.toFixed(1)} units across ${stats.count} entry(ies).`,
      suggestion: 'Track whether this reflects normal menu share or avoidable surplus.',
    });
  }

  return insights;
}

/**
 * Feature #6: Transparent NGO Demand Matching
 * Returns explainable scoring based on category, declared capacity, and area.
 * Always requires human confirmation before allocation.
 */
export function suggestPartnerMatches(request) {
  if (!request) return [];
  const site = data.sites.find((s) => s.id === request.siteId);
  const qty = Number(request.quantity) || 0;

  return data.partners
    .map((partner) => {
      const reasons = [];
      let score = 0;

      const catMatch = (partner.categories || []).includes(request.category);
      if (catMatch) {
        score += 45;
        reasons.push(`Accepts "${request.category}"`);
      } else {
        reasons.push(`Does not list "${request.category}" (manual check needed)`);
      }

      const cap = Number(partner.capacityKg) || 0;
      if (cap >= qty && qty > 0) {
        score += 30;
        reasons.push(`Declared capacity (${cap} kg) covers ${qty} ${request.unit || 'kg'}`);
      } else if (cap > 0) {
        score += 10;
        reasons.push(`Partial capacity (${cap} kg vs ${qty} ${request.unit || 'kg'})`);
      }

      if (site && partner.area && site.area && partner.area.toLowerCase().includes(site.area.split(',')[0].toLowerCase())) {
        score += 20;
        reasons.push(`Same neighbourhood (${partner.area})`);
      } else {
        score += 5;
        reasons.push(`Different neighbourhood (${partner.area || 'unspecified'})`);
      }

      if (partner.reviewStatus === 'Profile reviewed') {
        score += 5;
        reasons.push('Profile reviewed (not a food-safety certification)');
      } else {
        reasons.push(`Profile status: ${partner.reviewStatus}`);
      }

      return { partner, score: Math.min(100, score), reasons, catMatch };
    })
    .sort((a, b) => b.score - a.score);
}

export function getUnreadNotificationsCount() {
  const scoped = filterBySite(data.notifications);
  return scoped.filter((n) => !n.read).length;
}

export function pushNotification({ siteId, severity = 'amber', title, message, link = '#/rescue-hub' }) {
  data.notifications.unshift({
    id: `ntf-${Date.now().toString(36)}`,
    siteId: siteId || (data.sites[0]?.id ?? 'site-kor'),
    severity,
    title,
    message,
    link,
    read: false,
    createdAt: new Date().toISOString(),
  });
  saveDemoData(data);
  emit('notifications');
}
