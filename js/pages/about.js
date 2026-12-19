import { CONFIG } from '../config.js';
import { esc, pageHeader, notice, badge } from '../components/ui.js';
import { icon } from '../components/icons.js';

export function renderAboutPage(container) {
  container.innerHTML = `
    ${pageHeader({
      breadcrumb: 'Meal Mitra / About / Team',
      title: 'About Meal Mitra',
      subtitle: 'Project identity, team members, trust & safety principles, and frontend architecture.',
    })}

    <section class="hero-band">
      <div>
        <span class="badge" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.28);margin-bottom:10px;">
          ${esc(CONFIG.projectType)}
        </span>
        <h2>${esc(CONFIG.appName)}</h2>
        <p><strong style="color:#fff;">Topic:</strong> ${esc(CONFIG.topic)}</p>
        <p>A practical, honest, community-focused web workspace helping kitchens reduce avoidable waste, track expiry dates, coordinate surplus food rescue, and keep safety checks and impact measurements transparent.</p>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <a href="#/features" class="btn btn-lime">Explore All 23 Features ${icon('arrowRight', 14)}</a>
      </div>
    </section>

    <section class="stack" style="margin-top:22px;">
      <h2 style="font-size:1.25rem;color:var(--forest-950);">Project Team</h2>
      <div class="grid grid-4">
        ${CONFIG.team
          .map(
            (m) => `
          <div class="team-card">
            <div class="team-avatar" aria-hidden="true">${esc(m.initials)}</div>
            <div>
              <strong style="font-size:0.96rem;display:block;color:var(--ink-900);">${esc(m.name)}</strong>
              <span class="cell-sub" style="margin-top:2px;">${esc(m.role)}</span>
            </div>
          </div>`
          )
          .join('')}
      </div>
    </section>

    <div class="grid grid-2" style="margin-top:22px;">
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Safety &amp; Trust Principles</h2>
        </div>
        <div class="card-body">
          <ul class="check-list">
            <li>${icon('shield', 16)}<span><strong>AI is advisory:</strong> Rule-based insights and forecasts never make autonomous safety or allocation decisions.</span></li>
            <li>${icon('alert', 16)}<span><strong>Humans decide:</strong> Food safety checks, partner matches, consequential status changes, and disposal pathways require human confirmation.</span></li>
            <li>${icon('qr', 16)}<span><strong>QR ≠ proof of safety:</strong> Batch passports track metadata only; no fake QR codes are drawn when the backend is offline.</span></li>
            <li>${icon('clock', 16)}<span><strong>Expiry alerts ≠ certification:</strong> Date-based warnings help scheduling and FIFO stock rotation only.</span></li>
            <li>${icon('chart', 16)}<span><strong>Honest measurement:</strong> Predicted, Measured, Donated, Collected, Recipient-confirmed, and Estimated environmental impact are kept strictly separate.</span></li>
            <li>${icon('mapPin', 16)}<span><strong>Simulated items labelled:</strong> Demo roles, simulated routes, and offline storage are clearly identified throughout the app.</span></li>
          </ul>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Frontend Architecture &amp; Stack</h2>
        </div>
        <div class="card-body stack" style="gap:12px;">
          <div class="row-wrap" style="gap:6px;">
            ${badge('HTML5', 'forest', 'check')}
            ${badge('CSS3 (No Framework)', 'forest', 'check')}
            ${badge('Vanilla JavaScript (ES Modules)', 'forest', 'check')}
            ${badge('Chart.js + SVG Fallback', 'info', 'chart')}
            ${badge('Zero Build Step', 'ok', 'checkCircle')}
          </div>
          <p style="font-size:0.86rem;color:var(--ink-700);">
            Designed to stay lightweight, readable, and easy for a student team to maintain. Ready to connect to the project's <strong>Python / FastAPI</strong> backend and <strong>Firebase Firestore</strong> without placing Gemini API keys or service credentials in browser code.
          </p>
          ${notice('Role preview disclaimer', 'Client-side role switching is a demo preview only. Production permissions must always be enforced server-side in FastAPI.', 'info')}
        </div>
      </section>
    </div>
  `;
}
