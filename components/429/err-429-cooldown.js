import { BaseError } from '../base-error.js';

class Err429Cooldown extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Rate Limit Overheating',
      message: 'Request velocity spiked past safe thresholds. Rapidly click "Vent Heat" to cool the server core.',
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
          background: #111318; /* Dark industrial slate background */
          color: #f8fafc; /* Primary light text */
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
          box-sizing: border-box;
          user-select: none;
        }

        .panel {
          max-width: 480px;
          width: 100%;
          background: #1a1d24; /* Reactor panel surface */
          border: 1px solid #2d323e; /* Panel border */
          border-radius: 20px;
          padding: clamp(24px, 5vw, 38px);
          text-align: center;
          box-shadow: 0 24px 50px rgba(0, 0, 0, 0.55);
        }

        .status-chip {
          display: inline-block;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          padding: 5px 14px;
          border-radius: 999px;
          background: rgba(239, 68, 68, 0.15); /* Overheat chip tint */
          color: #f87171; /* Overheat chip text */
          border: 1px solid rgba(239, 68, 68, 0.4); /* Overheat chip border */
          margin-bottom: 18px;
          transition: all 0.25s ease;
        }

        .status-chip.cool {
          background: rgba(16, 185, 129, 0.15); /* Cooled chip tint */
          color: #34d399; /* Cooled chip text */
          border-color: rgba(16, 185, 129, 0.4); /* Cooled chip border */
        }

        .gauge-box {
          background: #111318; /* Meter recess background */
          border: 1px solid #2d323e; /* Meter recess border */
          border-radius: 14px;
          padding: 18px;
          margin-bottom: 24px;
          cursor: pointer;
        }

        .gauge-header {
          display: flex;
          justify-content: space-between;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 10px;
          color: #94a3b8; /* Gauge label text */
        }

        .track {
          height: 22px;
          background: #1e222b; /* Empty meter track */
          border-radius: 999px;
          overflow: hidden;
          padding: 3px;
        }

        .fill {
          height: 100%;
          width: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, #f59e0b 0%, #ef4444 100%); /* Hot thermal bar gradient */
          transition: width 0.15s ease-out, background 0.3s ease;
        }

        .fill.cool {
          background: linear-gradient(90deg, #06b6d4 0%, #10b981 100%); /* Cooled cyan-emerald gradient */
        }

        h1 {
          font-size: clamp(1.75rem, 4vw, 2.3rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          margin: 0 0 10px 0;
          color: #ffffff; /* Headline color */
        }

        p {
          font-size: 15px;
          line-height: 1.6;
          color: #94a3b8; /* Muted body copy */
          margin: 0 0 26px 0;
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
          font-weight: 700;
          padding: 12px 22px;
          border-radius: 10px;
          text-decoration: none;
          cursor: pointer;
          transition: transform 0.1s ease, background 0.2s ease;
        }

        button:active {
          transform: scale(0.96);
        }

        .vent-btn {
          background: #38bdf8; /* Primary Vent Heat button fill */
          color: #090d16; /* Primary Vent Heat button text */
          border: 1px solid #38bdf8;
        }
        .vent-btn:hover {
          background: #7dd3fc; /* Vent Heat hover fill */
        }

        .home-btn {
          background: #252932; /* Secondary Home link fill */
          color: #e2e8f0; /* Secondary Home link text */
          border: 1px solid #383e4c; /* Secondary Home link border */
        }
        .home-btn:hover {
          border-color: #64748b;
          color: #ffffff;
        }
      </style>

      <div class="panel">
        <div class="status-chip" id="chip">HTTP 429 // THERMAL THROTTLE</div>

        <div class="gauge-box" id="gaugeBox" title="Click to vent heat">
          <div class="gauge-header">
            <span>CORE LOAD</span>
            <span id="tempReadout">100% CRITICAL</span>
          </div>
          <div class="track">
            <div class="fill" id="barFill"></div>
          </div>
        </div>

        <h1>${title}</h1>
        <p>${message}</p>

        <div class="actions">
          <button type="button" class="vent-btn" id="ventBtn">Vent Heat (-15%)</button>
          <a href="${homeHref}" class="home-btn">${ctaText}</a>
        </div>
      </div>
    `;

    if (this._loop) clearInterval(this._loop);

    let heat = 100;
    const barFill = shadow.getElementById('barFill');
    const tempReadout = shadow.getElementById('tempReadout');
    const chip = shadow.getElementById('chip');
    const ventBtn = shadow.getElementById('ventBtn');
    const gaugeBox = shadow.getElementById('gaugeBox');

        const renderHeat = () => {
      const clamped = Math.max(0, Math.min(100, Math.round(heat)));
      barFill.style.width = `${clamped}%`;

      if (clamped <= 25) {
        barFill.classList.add('cool');
        chip.classList.add('cool');
        chip.textContent = '200 OK // SYSTEM COOLED';
        tempReadout.textContent = `${clamped}% NOMINAL`;
      } else {
        barFill.classList.remove('cool');
        chip.classList.remove('cool');
        chip.textContent = 'HTTP 429 // THERMAL THROTTLE';
        tempReadout.textContent = clamped > 75 ? `${clamped}% CRITICAL` : `${clamped}% WARM`;
      }

      ventBtn.textContent = clamped === 0 ? 'Overload Core (+100%)' : 'Vent Heat (-15%)';
    };

    const vent = () => {
      heat = heat === 0 ? 100 : Math.max(0, heat - 16);
      renderHeat();
    };


    ventBtn.addEventListener('click', vent);
    gaugeBox.addEventListener('click', vent);

    // Passive cooling + slight ambient heat creep if still hot
    this._loop = setInterval(() => {
      if (heat > 25) {
        heat = Math.max(25, heat - 1.5);
        renderHeat();
      }
    }, 400);

    renderHeat();
    this.bindNavigation(shadow);
  }

  disconnectedCallback() {
    if (this._loop) clearInterval(this._loop);
  }
}

customElements.define('err-429-cooldown', Err429Cooldown);
