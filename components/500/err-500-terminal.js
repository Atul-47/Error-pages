import { BaseError } from '../base-error.js';

class Err500Terminal extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Unhandled Server Exception',
      message: 'An unexpected runtime fault interrupted your request. Our telemetry pipeline has logged the trace.',
      ctaText: 'Return to Dashboard'
    });

    const incidentId = `ERR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #090d16; /* Deep midnight terminal backdrop */
          color: #e2e8f0; /* Primary light text */
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
          box-sizing: border-box;
        }

        .window {
          max-width: 680px;
          width: 100%;
          background: #0f172a; /* Console panel fill */
          border: 1px solid #1e293b; /* Console panel border */
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 28px 60px rgba(0, 0, 0, 0.65);
        }

        .titlebar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 18px;
          background: #1e293b; /* Window header bar fill */
          border-bottom: 1px solid #334155; /* Header divider line */
        }

        .dots {
          display: flex;
          gap: 7px;
        }

        .dot {
          width: 11px;
          height: 11px;
          border-radius: 50%;
        }
        .d-red { background: #ef4444; /* Close window dot */ }
        .d-yel { background: #f59e0b; /* Minimize window dot */ }
        .d-grn { background: #10b981; /* Maximize window dot */ }

        .proc-name {
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          color: #94a3b8; /* Process title text */
        }

        .body {
          padding: clamp(22px, 5vw, 36px);
        }

        .status-tag {
          display: inline-block;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #fda4af; /* Crimson status text */
          background: rgba(244, 63, 94, 0.14); /* Crimson status tint */
          border: 1px solid rgba(244, 63, 94, 0.35); /* Crimson status border */
          padding: 5px 12px;
          border-radius: 6px;
          margin-bottom: 14px;
        }

        h1 {
          font-size: clamp(1.7rem, 4vw, 2.3rem);
          font-weight: 800;
          letter-spacing: -0.025em;
          margin: 0 0 10px 0;
          color: #ffffff; /* Headline color */
        }

        p {
          font-size: 15px;
          line-height: 1.6;
          color: #94a3b8; /* Muted body copy */
          margin: 0 0 22px 0;
        }

        .trace-box {
          background: #020617; /* Stack-trace code well background */
          border: 1px solid #1e293b; /* Code well border */
          border-radius: 10px;
          padding: 16px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 12.5px;
          line-height: 1.65;
          overflow-x: auto;
          margin-bottom: 24px;
        }

        .err-line { color: #f87171; font-weight: 700; /* Exception headline in trace */ }
        .stack-line { color: #64748b; /* Stack frame path text */ }
        .stack-fn { color: #38bdf8; /* Function symbol highlight */ }

        .actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        a, button {
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          padding: 11px 20px;
          border-radius: 8px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .primary {
          background: #f43f5e; /* Primary CTA button fill */
          color: #ffffff; /* Primary CTA button text */
          border: 1px solid #f43f5e;
        }
        .primary:hover {
          background: #e11d48; /* Primary CTA hover fill */
          border-color: #e11d48;
        }

        .secondary {
          background: #1e293b; /* Secondary button fill */
          color: #e2e8f0; /* Secondary button text */
          border: 1px solid #334155; /* Secondary button border */
        }
        .secondary:hover {
          border-color: #64748b;
          background: #273549;
        }
      </style>

      <div class="window">
        <div class="titlebar">
          <div class="dots">
            <span class="dot d-red"></span>
            <span class="dot d-yel"></span>
            <span class="dot d-grn"></span>
          </div>
          <span class="proc-name">worker-node-01 — stderr</span>
          <span class="proc-name">${incidentId}</span>
        </div>

        <div class="body">
          <span class="status-tag">HTTP 500 // INTERNAL SERVER ERROR</span>
          <h1>${title}</h1>
          <p>${message}</p>

          <div class="trace-box">
            <div class="err-line">FatalException: Upstream worker terminated unexpectedly (500)</div>
            <div class="stack-line">&nbsp;&nbsp;at <span class="stack-fn">Router.dispatch</span> (/srv/gateway/router.js:142:19)</div>
            <div class="stack-line">&nbsp;&nbsp;at <span class="stack-fn">async Pool.execute</span> (/srv/cluster/worker.js:88:11)</div>
            <div class="stack-line">&nbsp;&nbsp;at <span class="stack-fn">IncidentLogger.capture</span> (id: ${incidentId})</div>
          </div>

          <div class="actions">
            <a href="${homeHref}" class="primary">${ctaText}</a>
            <button type="button" class="secondary" id="copyIdBtn">Copy Trace ID</button>
          </div>
        </div>
      </div>
    `;

    const copyBtn = shadow.getElementById('copyIdBtn');
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(incidentId);
        copyBtn.textContent = `Copied (${incidentId})`;
        setTimeout(() => { copyBtn.textContent = 'Copy Trace ID'; }, 1800);
      } catch {
        copyBtn.textContent = incidentId;
      }
    });

    this.bindNavigation(shadow);
  }
}

customElements.define('err-500-terminal', Err500Terminal);
