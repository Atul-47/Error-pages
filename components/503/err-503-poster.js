import { BaseError } from '../base-error.js';

class Err503Poster extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Scheduled System Upgrade.',
      message: 'We are currently deploying infrastructure improvements. All services will resume shortly.',
      ctaText: 'Check Status Page'
    });

    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #f5f5f0; /* Warm Swiss gallery off-white */
          color: #111111; /* Bold Helvetica ink black */
          font-family: 'Helvetica Neue', Helvetica, Arial, system-ui, sans-serif;
          padding: clamp(20px, 5vw, 48px);
          box-sizing: border-box;
        }

        .poster {
          max-width: 780px;
          width: 100%;
          background: #ffffff; /* Pure poster sheet white */
          border: 3px solid #111111; /* Heavy modernist frame */
          box-shadow: 12px 12px 0 #111111; /* Hard offset brutalist shadow */
          overflow: hidden;
        }

        .banner-strip {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          height: 22px;
          border-bottom: 3px solid #111111;
        }
        .strip-1 { background: #eab308; /* Construction yellow block */ }
        .strip-2 { background: #111111; /* Bauhaus black block */ }
        .strip-3 { background: #dc2626; /* Signal vermilion block */ }

        .grid-body {
          padding: clamp(24px, 5vw, 44px);
        }

        .top-meta {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 12px;
          border-bottom: 2px solid #111111;
          padding-bottom: 16px;
          margin-bottom: 28px;
        }

        .code-num {
          font-size: clamp(3.5rem, 9vw, 5.5rem);
          font-weight: 900;
          line-height: 0.85;
          letter-spacing: -0.05em;
          color: #111111; /* Oversized 503 numeral */
        }

        .window-tag {
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          background: #eab308; /* Maintenance badge fill */
          color: #111111; /* Maintenance badge text */
          padding: 6px 12px;
          border: 2px solid #111111;
        }

        h1 {
          font-size: clamp(2rem, 5vw, 3.1rem);
          font-weight: 800;
          line-height: 1.05;
          letter-spacing: -0.03em;
          margin: 0 0 16px 0;
          color: #111111; /* Main headline */
        }

        p {
          font-size: 16px;
          line-height: 1.6;
          color: #404040; /* Secondary dark gray copy */
          max-width: 560px;
          margin: 0 0 28px 0;
        }

        .schedule-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
          border-top: 2px solid #111111;
          border-bottom: 2px solid #111111;
          margin-bottom: 28px;
        }

        .cell {
          padding: 14px 0;
        }
        .cell .k {
          display: block;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          color: #737373; /* Schedule key label */
          margin-bottom: 4px;
        }
        .cell .v {
          font-size: 15px;
          font-weight: 700;
          color: #111111; /* Schedule value text */
        }

        .actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        a, button {
          font-family: inherit;
          font-size: 14px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          padding: 14px 24px;
          text-decoration: none;
          cursor: pointer;
          transition: transform 0.12s ease, background 0.18s ease;
        }

        .primary {
          background: #111111; /* Primary CTA button fill */
          color: #ffffff; /* Primary CTA button text */
          border: 2px solid #111111;
        }
        .primary:hover {
          background: #dc2626; /* Primary CTA hover fill */
          border-color: #dc2626;
        }

        .secondary {
          background: #ffffff; /* Secondary button fill */
          color: #111111; /* Secondary button text */
          border: 2px solid #111111; /* Secondary button border */
        }
        .secondary:hover {
          background: #fef08a; /* Secondary button hover yellow */
        }
      </style>

      <div class="poster">
        <div class="banner-strip">
          <div class="strip-1"></div>
          <div class="strip-2"></div>
          <div class="strip-3"></div>
        </div>

        <div class="grid-body">
          <div class="top-meta">
            <div class="code-num">503</div>
            <span class="window-tag">SERVICE UNAVAILABLE // MAINTENANCE</span>
          </div>

          <h1>${title}</h1>
          <p>${message}</p>

          <div class="schedule-grid">
            <div class="cell"><span class="k">Status</span><span class="v">Database Migration</span></div>
            <div class="cell"><span class="k">Est. Duration</span><span class="v">~15 Minutes</span></div>
            <div class="cell"><span class="k">Data Integrity</span><span class="v">100% Preserved</span></div>
          </div>

          <div class="actions">
            <a href="${homeHref}" class="primary">${ctaText}</a>
            <button type="button" class="secondary" id="refreshBtn">Refresh Page</button>
          </div>
        </div>
      </div>
    `;

    shadow.getElementById('refreshBtn').addEventListener('click', () => window.location.reload());
    this.bindNavigation(shadow);
  }
}

customElements.define('err-503-poster', Err503Poster);
