import { BaseError } from '../base-error.js';

class Err503Gears extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Tuning the Engine',
      message: 'Our background workers are currently undergoing scheduled maintenance. Check back in a few minutes.',
      ctaText: 'Return Home'
    });

    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #121417; /* Industrial gunmetal background */
          color: #f4f4f5; /* Primary light text */
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
          box-sizing: border-box;
        }

        .card {
          max-width: 520px;
          width: 100%;
          text-align: center;
        }

        .gear-stage {
          width: 240px;
          height: 170px;
          margin: 0 auto 20px auto;
        }

        @keyframes spinCW {
          to { transform: rotate(360deg); }
        }
        @keyframes spinCCW {
          to { transform: rotate(-360deg); }
        }

        .gear-main {
          transform-origin: 92px 92px;
          animation: spinCW 9s linear infinite;
        }
        .gear-right {
          transform-origin: 166px 66px;
          animation: spinCCW 6s linear infinite;
        }
        .gear-bottom {
          transform-origin: 152px 132px;
          animation: spinCCW 4.5s linear infinite;
        }

        :host(.overdrive) .gear-main { animation-duration: 1.8s; }
        :host(.overdrive) .gear-right { animation-duration: 1.2s; }
        :host(.overdrive) .gear-bottom { animation-duration: 0.9s; }

        .badge {
          display: inline-block;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #fbbf24; /* Amber status text */
          background: rgba(245, 158, 11, 0.14); /* Amber status tint */
          border: 1px solid rgba(251, 191, 36, 0.35); /* Amber status border */
          padding: 6px 14px;
          border-radius: 999px;
          margin-bottom: 14px;
        }

        h1 {
          font-size: clamp(1.85rem, 4.5vw, 2.5rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          margin: 0 0 12px 0;
          color: #ffffff; /* Headline color */
        }

        p {
          font-size: 15px;
          line-height: 1.6;
          color: #a1a1aa; /* Muted body description */
          margin: 0 0 28px 0;
        }

        .actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        a, button {
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          padding: 12px 24px;
          border-radius: 10px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .primary {
          background: #f59e0b; /* Primary CTA button fill */
          color: #121417; /* Primary CTA button text */
          border: 1px solid #f59e0b;
        }
        .primary:hover {
          background: #fbbf24; /* Primary CTA hover fill */
          border-color: #fbbf24;
        }

        .secondary {
          background: #1e2229; /* Secondary button fill */
          color: #e4e4e7; /* Secondary button text */
          border: 1px solid #323844; /* Secondary button border */
        }
        .secondary:hover {
          border-color: #f59e0b;
          color: #ffffff;
        }
      </style>

      <div class="card">
        <div class="gear-stage">
          <svg viewBox="0 0 240 170" width="240" height="170" fill="none" id="gearSvg"></svg>
        </div>

        <span class="badge">HTTP 503 // MAINTENANCE IN PROGRESS</span>
        <h1>${title}</h1>
        <p>${message}</p>

        <div class="actions">
          <a href="${homeHref}" class="primary">${ctaText}</a>
          <button type="button" class="secondary" id="turboBtn">Overdrive Speed</button>
        </div>
      </div>
    `;

    // Helper to procedurally generate crisp mechanical gear paths
    const buildGearPath = (cx, cy, outerR, innerR, teeth) => {
      let d = '';
      const step = (Math.PI * 2) / teeth;
      for (let i = 0; i < teeth; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.22;
        const a2 = a0 + step * 0.5;
        const a3 = a0 + step * 0.72;
        const pts = [
          [cx + Math.cos(a0) * innerR, cy + Math.sin(a0) * innerR],
          [cx + Math.cos(a1) * outerR, cy + Math.sin(a1) * outerR],
          [cx + Math.cos(a2) * outerR, cy + Math.sin(a2) * outerR],
          [cx + Math.cos(a3) * innerR, cy + Math.sin(a3) * innerR]
        ];
        d += (i === 0 ? `M ${pts[0][0]} ${pts[0][1]} ` : `L ${pts[0][0]} ${pts[0][1]} `) +
             `L ${pts[1][0]} ${pts[1][1]} L ${pts[2][0]} ${pts[2][1]} L ${pts[3][0]} ${pts[3][1]} `;
      }
      return d + 'Z';
    };

    const svg = shadow.getElementById('gearSvg');
    const gears = [
      { cls: 'gear-main',   cx: 92,  cy: 92,  rOut: 52, rIn: 42, teeth: 12, fill: '#f59e0b' /* Primary amber cog */ },
      { cls: 'gear-right',  cx: 166, cy: 66,  rOut: 36, rIn: 28, teeth: 8,  fill: '#38bdf8' /* Secondary cyan cog */ },
      { cls: 'gear-bottom', cx: 152, cy: 132, rOut: 28, rIn: 21, teeth: 6,  fill: '#94a3b8' /* Tertiary steel cog */ }
    ];

    svg.innerHTML = gears.map((g) => `
      <g class="${g.cls}">
        <path d="${buildGearPath(g.cx, g.cy, g.rOut, g.rIn, g.teeth)}" fill="${g.fill}" />
        <circle cx="${g.cx}" cy="${g.cy}" r="${g.rIn * 0.45}" fill="#121417" />
        <circle cx="${g.cx}" cy="${g.cy}" r="${g.rIn * 0.22}" fill="${g.fill}" />
      </g>
    `).join('');

    const turboBtn = shadow.getElementById('turboBtn');
    turboBtn.addEventListener('click', () => {
      const active = this.classList.toggle('overdrive');
      turboBtn.textContent = active ? 'Normal Speed' : 'Overdrive Speed';
    });

    this.bindNavigation(shadow);
  }
}

customElements.define('err-503-gears', Err503Gears);
