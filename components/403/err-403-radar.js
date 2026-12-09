import { BaseError } from '../base-error.js';

class Err403Radar extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Restricted Perimeter',
      message: 'Unauthorized presence detected in a classified sector. Clearance level insufficient to proceed.',
      ctaText: 'Evacuate to Safe Zone'
    });

    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #050a09; /* Deep tactical radar black */
          color: #ecfdf5; /* Primary phosphor white-green text */
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          padding: 24px;
          box-sizing: border-box;
        }

        .terminal {
          max-width: 740px;
          width: 100%;
          display: grid;
          grid-template-columns: 1fr;
          gap: 36px;
          align-items: center;
          background: #091311; /* Tactical console panel surface */
          border: 1px solid #134e4a; /* Console outer border */
          border-radius: 16px;
          padding: clamp(24px, 5vw, 44px);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.7);
        }

        @media (min-width: 660px) {
          .terminal {
            grid-template-columns: 240px 1fr;
          }
        }

        .radar-box {
          position: relative;
          width: 240px;
          height: 240px;
          margin: 0 auto;
          border-radius: 50%;
          background: radial-gradient(circle, #0d2622 0%, #061210 75%); /* Sonar screen gradient */
          border: 2px solid #14b8a6; /* Outer radar bezel ring */
          box-shadow: 0 0 30px rgba(20, 184, 166, 0.18), inset 0 0 24px rgba(0, 0, 0, 0.8);
          overflow: hidden;
        }

        /* Concentric range rings & crosshairs */
        .ring {
          position: absolute;
          border-radius: 50%;
          border: 1px solid rgba(45, 212, 191, 0.22); /* Sonar range ring stroke */
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
        }
        .r1 { width: 76px; height: 76px; }
        .r2 { width: 152px; height: 152px; }

        .cross-h, .cross-v {
          position: absolute;
          background: rgba(45, 212, 191, 0.2); /* Crosshair axis lines */
          pointer-events: none;
        }
        .cross-h { top: 50%; left: 0; right: 0; height: 1px; }
        .cross-v { left: 50%; top: 0; bottom: 0; width: 1px; }

        /* Sweeping conic sonar beam */
        .sweep {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: conic-gradient(
            from 0deg,
            rgba(20, 184, 166, 0.45) 0deg, /* Leading sweep beam edge */
            rgba(20, 184, 166, 0.08) 55deg, /* Trailing phosphor fade */
            transparent 95deg
          );
          animation: radarSpin 3.2s linear infinite;
        }

        /* Intruder target blips */
        .blip {
          position: absolute;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #f43f5e; /* Intruder alert blip dot */
          box-shadow: 0 0 12px #f43f5e;
          animation: blipPing 3.2s ease-out infinite;
        }
        .b1 { top: 56px; right: 64px; animation-delay: 0.4s; }
        .b2 { bottom: 68px; left: 58px; animation-delay: 2.1s; }

        .center-dot {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 8px;
          height: 8px;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          background: #2dd4bf; /* Center emitter dot */
        }

        @keyframes radarSpin {
          to { transform: rotate(360deg); }
        }

        @keyframes blipPing {
          0%, 15% { transform: scale(1.4); opacity: 1; }
          65%, 100% { transform: scale(0.7); opacity: 0.2; }
        }

        .alert-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #fb7185; /* Alert badge text */
          background: rgba(244, 63, 94, 0.12); /* Alert badge tint */
          border: 1px solid rgba(244, 63, 94, 0.4); /* Alert badge border */
          padding: 5px 12px;
          border-radius: 6px;
          margin-bottom: 14px;
        }

        h1 {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: clamp(1.85rem, 4vw, 2.5rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          margin: 0 0 12px 0;
          color: #ffffff; /* Main headline */
        }

        p {
          font-size: 14px;
          line-height: 1.65;
          color: #99f6e4; /* Muted teal description text */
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
          border-radius: 8px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .primary {
          background: #14b8a6; /* Primary CTA button fill */
          color: #042f2e; /* Primary CTA button text */
          border: 1px solid #14b8a6;
        }
        .primary:hover {
          background: #2dd4bf; /* Primary CTA hover fill */
          border-color: #2dd4bf;
        }

        .secondary {
          background: transparent;
          color: #ccfbf1; /* Secondary button text */
          border: 1px solid #115e59; /* Secondary button border */
        }
        .secondary:hover {
          border-color: #2dd4bf;
          background: rgba(20, 184, 166, 0.12);
        }
      </style>

      <div class="terminal">
        <div class="radar-box">
          <div class="ring r1"></div>
          <div class="ring r2"></div>
          <div class="cross-h"></div>
          <div class="cross-v"></div>
          <div class="sweep"></div>
          <div class="blip b1"></div>
          <div class="blip b2"></div>
          <div class="center-dot"></div>
        </div>

        <div>
          <div class="alert-badge">HTTP 403 // SECTOR LOCKDOWN</div>
          <h1>${title}</h1>
          <p>${message}</p>
          <div class="actions">
            <a href="${homeHref}" class="primary">${ctaText}</a>
            <button type="button" class="secondary" id="backBtn">Retreat</button>
          </div>
        </div>
      </div>
    `;

    shadow.getElementById('backBtn').addEventListener('click', () => history.back());
    this.bindNavigation(shadow);
  }
}

customElements.define('err-403-radar', Err403Radar);
