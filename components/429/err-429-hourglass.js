import { BaseError } from '../base-error.js';

class Err429Hourglass extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Slow Down a Moment',
      message: 'Our servers need a brief breather before accepting more requests from your session.',
      ctaText: 'Back to Home'
    });

    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #13111c; /* Deep twilight plum background */
          color: #f8fafc; /* Primary light text */
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
          box-sizing: border-box;
        }

        .card {
          max-width: 460px;
          width: 100%;
          text-align: center;
        }

        .glass-wrap {
          width: 140px;
          height: 180px;
          margin: 0 auto 20px auto;
          transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .glass-wrap.flipped {
          transform: rotate(180deg);
        }

        @keyframes grainFall {
          0% { stroke-dashoffset: 24; }
          100% { stroke-dashoffset: 0; }
        }

        .sand-stream {
          stroke-dasharray: 4 4;
          animation: grainFall 0.45s linear infinite;
        }

        .badge {
          display: inline-block;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #fcd34d; /* Warm gold badge text */
          background: rgba(245, 158, 11, 0.14); /* Warm gold badge tint */
          border: 1px solid rgba(251, 191, 36, 0.35); /* Warm gold badge border */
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
          color: #a1a1aa; /* Muted description text */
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
          color: #13111c; /* Primary CTA button text */
          border: 1px solid #f59e0b;
        }
        .primary:hover {
          background: #fbbf24; /* Primary CTA hover fill */
          border-color: #fbbf24;
        }

        .secondary {
          background: #1f1c2c; /* Secondary button fill */
          color: #e4e4e7; /* Secondary button text */
          border: 1px solid #35304a; /* Secondary button border */
        }
        .secondary:hover {
          border-color: #f59e0b;
          color: #ffffff;
        }
      </style>

      <div class="card">
        <div class="glass-wrap" id="glassWrap">
          <svg viewBox="0 0 140 180" width="140" height="180" fill="none">
            <defs>
              <clipPath id="topBulbClip">
                <path d="M32 22 H108 C108 58 76 78 72 90 H68 C64 78 32 58 32 22 Z" />
              </clipPath>
              <clipPath id="botBulbClip">
                <path d="M68 90 H72 C76 102 108 122 108 158 H32 C32 122 64 102 68 90 Z" />
              </clipPath>
            </defs>

            <!-- Top sand reservoir -->
            <rect id="topSand" x="28" y="34" width="84" height="56" fill="#f59e0b" clip-path="url(#topBulbClip)" />
            <!-- Bottom sand mound -->
            <rect id="botSand" x="28" y="146" width="84" height="56" fill="#fbbf24" clip-path="url(#botBulbClip)" />
            <!-- Falling sand stream -->
            <line id="sandStream" class="sand-stream" x1="70" y1="90" x2="70" y2="156" stroke="#fde68a" stroke-width="2.5" stroke-linecap="round" />

            <!-- Glass bulb outline -->
            <path d="M32 22 H108 C108 58 76 78 72 90 C76 102 108 122 108 158 H32 C32 122 64 102 68 90 C64 78 32 58 32 22 Z"
                  stroke="#94a3b8" stroke-width="3" fill="rgba(255,255,255,0.04)" />
            <!-- Wooden/brass end caps -->
            <rect x="22" y="14" width="96" height="8" rx="4" fill="#d97706" />
            <rect x="22" y="158" width="96" height="8" rx="4" fill="#d97706" />
          </svg>
        </div>

        <span class="badge" id="badgeText">HTTP 429 // COOLDOWN: 15s</span>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="actions">
          <a href="${homeHref}" class="primary">${ctaText}</a>
          <button type="button" class="secondary" id="flipBtn">Flip Hourglass</button>
        </div>
      </div>
    `;

    if (this._timer) clearInterval(this._timer);

    const total = 15;
    let remaining = total;
    const topSand = shadow.getElementById('topSand');
    const botSand = shadow.getElementById('botSand');
    const sandStream = shadow.getElementById('sandStream');
    const badgeText = shadow.getElementById('badgeText');
    const glassWrap = shadow.getElementById('glassWrap');
    const flipBtn = shadow.getElementById('flipBtn');

    const syncSand = () => {
      const progress = 1 - remaining / total; // 0 -> 1
      topSand.setAttribute('y', String(34 + progress * 56));
      botSand.setAttribute('y', String(156 - progress * 46));
      sandStream.style.opacity = remaining > 0 ? '1' : '0';
      badgeText.textContent = remaining > 0
        ? `HTTP 429 // COOLDOWN: ${remaining}s`
        : '200 READY // QUOTA RESTORED';
    };

    syncSand();
    this._timer = setInterval(() => {
      if (remaining > 0) {
        remaining--;
        syncSand();
      }
    }, 1000);

    let flipped = false;
    flipBtn.addEventListener('click', () => {
      flipped = !flipped;
      glassWrap.classList.toggle('flipped', flipped);
      remaining = total;
      syncSand();
    });

    this.bindNavigation(shadow);
  }

  disconnectedCallback() {
    if (this._timer) clearInterval(this._timer);
  }
}

customElements.define('err-429-hourglass', Err429Hourglass);
