import { BaseError } from '../base-error.js';

class Err400Blueprint extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Structural Syntax Error',
      message: 'The incoming request failed blueprint validation. Check your payload schema and query parameters.',
      ctaText: 'Return to Base'
    });

    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background-color: #0b192c; /* Deep blueprint navy background */
          background-image:
            linear-gradient(rgba(56, 189, 248, 0.12) 1px, transparent 1px), /* Major grid lines */
            linear-gradient(90deg, rgba(56, 189, 248, 0.12) 1px, transparent 1px),
            linear-gradient(rgba(56, 189, 248, 0.05) 1px, transparent 1px), /* Minor sub-grid lines */
            linear-gradient(90deg, rgba(56, 189, 248, 0.05) 1px, transparent 1px);
          background-size: 80px 80px, 80px 80px, 16px 16px, 16px 16px;
          color: #e0f2fe; /* Primary blueprint ink text */
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          padding: 24px;
          box-sizing: border-box;
        }

        .sheet {
          position: relative;
          max-width: 760px;
          width: 100%;
          border: 1.5px solid #38bdf8; /* Outer CAD border */
          background: rgba(11, 25, 44, 0.85); /* Translucent blueprint sheet */
          padding: clamp(24px, 5vw, 48px);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
        }

        /* Corner registration crosshairs */
        .corner {
          position: absolute;
          width: 14px;
          height: 14px;
          border: 2px solid #7dd3fc; /* Corner tick marks */
        }
        .tl { top: -7px; left: -7px; border-right: none; border-bottom: none; }
        .tr { top: -7px; right: -7px; border-left: none; border-bottom: none; }
        .bl { bottom: -7px; left: -7px; border-right: none; border-top: none; }
        .br { bottom: -7px; right: -7px; border-left: none; border-top: none; }

        .meta-bar {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px;
          font-size: 12px;
          color: #7dd3fc; /* Technical metadata label */
          border-bottom: 1px dashed rgba(56, 189, 248, 0.4); /* Divider line */
          padding-bottom: 12px;
          margin-bottom: 28px;
        }

        .layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 32px;
          align-items: center;
        }

        @media (min-width: 640px) {
          .layout {
            grid-template-columns: 220px 1fr;
          }
        }

        .schematic {
          width: 100%;
          max-width: 220px;
          margin: 0 auto;
        }

        .draw-line {
          stroke-dasharray: 420;
          stroke-dashoffset: 420;
          animation: drawStroke 1.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .draw-delay {
          stroke-dasharray: 300;
          stroke-dashoffset: 300;
          animation: drawStroke 1.4s cubic-bezier(0.22, 1, 0.36, 1) 0.45s forwards;
        }

        .fault-pulse {
          animation: pulseFault 2s ease-in-out infinite;
        }

        @keyframes drawStroke {
          to { stroke-dashoffset: 0; }
        }

        @keyframes pulseFault {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.35; }
        }

        .code-tag {
          display: inline-block;
          font-size: 13px;
          font-weight: 700;
          color: #fbbf24; /* Warning amber code tag */
          border: 1px solid rgba(251, 191, 36, 0.5);
          background: rgba(251, 191, 36, 0.1);
          padding: 4px 10px;
          margin-bottom: 14px;
        }

        h1 {
          font-size: clamp(1.75rem, 4vw, 2.5rem);
          font-weight: 700;
          line-height: 1.15;
          margin: 0 0 14px 0;
          color: #ffffff; /* Main headline */
        }

        p {
          font-size: 14px;
          line-height: 1.65;
          color: #bae6fd; /* Body description text */
          margin: 0 0 28px 0;
        }

        .actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        a, button {
          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 12px 20px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .primary {
          background: #38bdf8; /* Primary CTA button fill */
          color: #0b192c; /* Primary CTA button text */
          border: 1px solid #38bdf8;
        }
        .primary:hover {
          background: #7dd3fc; /* Primary CTA hover fill */
          border-color: #7dd3fc;
        }

        .secondary {
          background: transparent;
          color: #e0f2fe; /* Secondary button text */
          border: 1px solid rgba(56, 189, 248, 0.5); /* Secondary button border */
        }
        .secondary:hover {
          border-color: #38bdf8;
          background: rgba(56, 189, 248, 0.1);
        }
      </style>

      <div class="sheet">
        <span class="corner tl"></span>
        <span class="corner tr"></span>
        <span class="corner bl"></span>
        <span class="corner br"></span>

        <div class="meta-bar">
          <span>DWG NO: HTTP-400-REV.B</span>
          <span>SCALE: 1:1 // MALFORMED_PACKET</span>
        </div>

        <div class="layout">
          <svg class="schematic" viewBox="0 0 200 200" fill="none">
            <!-- Outer wireframe cube -->
            <rect class="draw-line" x="24" y="24" width="152" height="152" stroke="#38bdf8" stroke-width="1.5" />
            <circle class="draw-line" cx="100" cy="100" r="56" stroke="#38bdf8" stroke-width="1" stroke-dasharray="4 4" />
            <!-- Dimension lines -->
            <line class="draw-delay" x1="24" y1="12" x2="176" y2="12" stroke="#7dd3fc" stroke-width="1" />
            <line class="draw-delay" x1="24" y1="8" x2="24" y2="16" stroke="#7dd3fc" stroke-width="1" />
            <line class="draw-delay" x1="176" y1="8" x2="176" y2="16" stroke="#7dd3fc" stroke-width="1" />
            <!-- Misaligned broken wire inside -->
            <polyline class="draw-delay" points="42,100 78,100 90,76" stroke="#e0f2fe" stroke-width="2.5" stroke-linecap="round" />
            <polyline class="draw-delay" points="112,124 124,100 158,100" stroke="#e0f2fe" stroke-width="2.5" stroke-linecap="round" />
            <!-- Fault X marker -->
            <g class="fault-pulse" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round">
              <line x1="93" y1="93" x2="107" y2="107" />
              <line x1="107" y1="93" x2="93" y2="107" />
            </g>
            <text x="100" y="191" fill="#7dd3fc" font-size="9" text-anchor="middle" letter-spacing="1.5">SYNTAX MISMATCH [400]</text>
          </svg>

          <div>
            <span class="code-tag">ERR 400 // BAD REQUEST</span>
            <h1>${title}</h1>
            <p>${message}</p>
            <div class="actions">
              <a href="${homeHref}" class="primary">${ctaText}</a>
              <button type="button" class="secondary" id="redrawBtn">Redraw Grid</button>
            </div>
          </div>
        </div>
      </div>
    `;

    shadow.getElementById('redrawBtn').addEventListener('click', () => {
      shadow.querySelectorAll('.draw-line, .draw-delay').forEach((el) => {
        el.style.animation = 'none';
        el.offsetHeight; // Trigger reflow to restart SVG draw animation
        el.style.animation = '';
      });
    });

    this.bindNavigation(shadow);
  }
}

customElements.define('err-400-blueprint', Err400Blueprint);
