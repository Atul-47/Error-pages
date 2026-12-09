import { BaseError } from '../base-error.js';

class Err429Receipt extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Quota Exceeded',
      message: 'You have sent too many requests in a short window. Please wait for your rate-limit bucket to refill.',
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
          background: #e7e5e4; /* Concrete desk surface background */
          color: #1c1917; /* Thermal ink black */
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          padding: 24px;
          box-sizing: border-box;
        }

        .ticket-wrap {
          max-width: 390px;
          width: 100%;
          filter: drop-shadow(0 20px 32px rgba(28, 25, 23, 0.16));
        }

        .serrated-top, .serrated-bottom {
          height: 10px;
          background-size: 16px 10px;
        }

        .serrated-top {
          background-image: linear-gradient(135deg, transparent 50%, #fffbeb 50%),
                            linear-gradient(225deg, transparent 50%, #fffbeb 50%);
        }

        .serrated-bottom {
          background-image: linear-gradient(45deg, transparent 50%, #fffbeb 50%),
                            linear-gradient(315deg, transparent 50%, #fffbeb 50%);
        }

        .receipt {
          background: #fffbeb; /* Warm thermal paper fill */
          padding: 28px 26px;
        }

        .store-head {
          text-align: center;
          border-bottom: 1.5px dashed #a8a29e; /* Perforated divider line */
          padding-bottom: 16px;
          margin-bottom: 18px;
        }

        .store-head .brand {
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 0.12em;
          color: #1c1917; /* Header brand text */
        }

        .store-head .sub {
          font-size: 11px;
          color: #78716c; /* Muted receipt timestamp */
          margin-top: 4px;
        }

        .stamp {
          display: inline-block;
          margin: 12px 0 4px 0;
          padding: 4px 12px;
          border: 2px solid #dc2626; /* Red ink stamp border */
          color: #dc2626; /* Red ink stamp text */
          font-weight: 800;
          font-size: 13px;
          letter-spacing: 0.08em;
          transform: rotate(-2deg);
        }

        h1 {
          font-size: 22px;
          font-weight: 800;
          text-align: center;
          margin: 14px 0 8px 0;
          letter-spacing: -0.02em;
          color: #1c1917; /* Ticket headline */
        }

        p {
          font-size: 12.5px;
          line-height: 1.55;
          text-align: center;
          color: #57534e; /* Ticket description copy */
          margin: 0 0 20px 0;
        }

        .ledger {
          border-top: 1.5px dashed #a8a29e;
          border-bottom: 1.5px dashed #a8a29e;
          padding: 14px 0;
          margin-bottom: 20px;
          font-size: 12px;
        }

        .row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 7px;
        }
        .row:last-child { margin-bottom: 0; }
        .row .lbl { color: #78716c; }
        .row .val { font-weight: 700; color: #1c1917; }
        .row .val.hot { color: #dc2626; /* Over-limit red value */ }

        .barcode {
          height: 36px;
          margin: 0 auto 8px auto;
          background: repeating-linear-gradient(
            90deg,
            #1c1917 0px, #1c1917 2px,
            transparent 2px, transparent 5px,
            #1c1917 5px, #1c1917 9px,
            transparent 9px, transparent 11px
          );
          opacity: 0.85;
        }

        .serial {
          text-align: center;
          font-size: 10px;
          letter-spacing: 0.2em;
          color: #78716c;
          margin-bottom: 22px;
        }

        .actions {
          display: flex;
          gap: 10px;
        }

        a, button {
          flex: 1;
          text-align: center;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          padding: 11px 14px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.18s ease;
        }

        .primary {
          background: #1c1917; /* Primary CTA button fill */
          color: #fffbeb; /* Primary CTA button text */
          border: 1.5px solid #1c1917;
        }
        .primary:hover {
          background: #44403c; /* Primary CTA hover fill */
        }

        .secondary {
          background: transparent;
          color: #1c1917; /* Secondary button text */
          border: 1.5px solid #1c1917; /* Secondary button border */
        }
        .secondary:hover {
          background: #fef3c7; /* Secondary button hover tint */
        }
      </style>

      <div class="ticket-wrap">
        <div class="serrated-top"></div>
        <div class="receipt">
          <div class="store-head">
            <div class="brand">API GATEWAY // RATE LIMITER</div>
            <div class="sub">NODE: EDGE-04 • STATUS 429</div>
            <div class="stamp">429 THROTTLED</div>
          </div>

          <h1>${title}</h1>
          <p>${message}</p>

          <div class="ledger">
            <div class="row"><span class="lbl">WINDOW LIMIT</span><span class="val">100 REQ / MIN</span></div>
            <div class="row"><span class="lbl">RECEIVED</span><span class="val hot">142 REQ (OVER)</span></div>
            <div class="row"><span class="lbl">RETRY-AFTER</span><span class="val" id="timerVal">00:30s</span></div>
          </div>

          <div class="barcode"></div>
          <div class="serial">ERR-429-BUCKET-EMPTY</div>

          <div class="actions">
            <a href="${homeHref}" class="primary">${ctaText}</a>
            <button type="button" class="secondary" id="retryBtn" disabled>Wait 30s</button>
          </div>
        </div>
        <div class="serrated-bottom"></div>
      </div>
    `;

    if (this._interval) clearInterval(this._interval);
    let secs = 30;
    const timerVal = shadow.getElementById('timerVal');
    const retryBtn = shadow.getElementById('retryBtn');

    this._interval = setInterval(() => {
      secs--;
      if (secs > 0) {
        timerVal.textContent = `00:${String(secs).padStart(2, '0')}s`;
        retryBtn.textContent = `Wait ${secs}s`;
      } else {
        clearInterval(this._interval);
        timerVal.textContent = 'READY';
        retryBtn.textContent = 'Retry Now';
        retryBtn.disabled = false;
      }
    }, 1000);

    retryBtn.addEventListener('click', () => window.location.reload());
    this.bindNavigation(shadow);
  }

  disconnectedCallback() {
    if (this._interval) clearInterval(this._interval);
  }
}

customElements.define('err-429-receipt', Err429Receipt);
