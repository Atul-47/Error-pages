import { BaseError } from '../base-error.js';

class Err404 extends BaseError {
  render() {
    const { title, message, accent, homeHref, ctaText } = this.getProps({
      title: 'Lost in Deep Space',
      message: 'The page you are looking for drifted out of orbit or never existed in this coordinate.',
      accent: '#60a5fa',
      ctaText: 'Beam Me Home'
    });
    
    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #050816;
          color: #f8fafc;
          font-family: system-ui, -apple-system, sans-serif;
          overflow: hidden;
          position: relative;
          padding: 24px;
        }
        .stars {
          position: absolute;
          inset: 0;
          background-image:
            radial-gradient(2px 2px at 20% 30%, #ffffff, transparent),
            radial-gradient(1.5px 1.5px at 70% 20%, #93c5fd, transparent),
            radial-gradient(2px 2px at 40% 80%, #e2e8f0, transparent),
            radial-gradient(1.5px 1.5px at 85% 65%, #c4b5fd, transparent),
            radial-gradient(1px 1px at 15% 75%, #ffffff, transparent);
          opacity: 0.7;
        }
        .content {
          position: relative;
          z-index: 2;
          text-align: center;
          max-width: 480px;
        }
        .astronaut {
          width: 140px;
          height: 140px;
          margin: 0 auto 16px;
          animation: float 5s ease-in-out infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(-4deg); }
          50% { transform: translateY(-18px) rotate(6deg); }
        }
        .big-code {
          font-size: clamp(4.5rem, 12vw, 7rem);
          font-weight: 900;
          line-height: 1;
          background: linear-gradient(135deg, ${accent}, #a78bfa);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 8px;
        }
        h1 { font-size: 24px; margin: 0 0 12px; }
        p { color: #94a3b8; font-size: 15px; line-height: 1.6; margin: 0 0 28px; }
        a {
          display: inline-block;
          background: #6366f1;
          color: #fff;
          text-decoration: none;
          font-weight: 600;
          padding: 12px 28px;
          border-radius: 999px;
          box-shadow: 0 0 25px rgba(99, 102, 241, 0.45);
          transition: transform 0.2s, background 0.2s;
        }
        a:hover { background: #4f46e5; transform: translateY(-2px); }
      </style>

      <div class="stars"></div>
      <div class="content">
        <svg class="astronaut" viewBox="0 0 120 120" fill="none">
          <!-- Backpack -->
          <rect x="34" y="42" width="52" height="44" rx="10" fill="#475569" />
          <!-- Suit Body -->
          <rect x="40" y="46" width="40" height="44" rx="14" fill="#f8fafc" />
          <!-- Helmet -->
          <circle cx="60" cy="34" r="22" fill="#f8fafc" />
          <!-- Visor -->
          <rect x="45" y="24" width="30" height="18" rx="9" fill="#0f172a" />
          <path d="M50 28 Q58 26 66 29" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" />
          <!-- Arms -->
          <path d="M40 54 L22 44" stroke="#f8fafc" stroke-width="10" stroke-linecap="round" />
          <path d="M80 54 L98 64" stroke="#f8fafc" stroke-width="10" stroke-linecap="round" />
          <!-- Legs -->
          <path d="M49 88 L43 108" stroke="#f8fafc" stroke-width="10" stroke-linecap="round" />
          <path d="M71 88 L79 106" stroke="#f8fafc" stroke-width="10" stroke-linecap="round" />
          <!-- Chest Control Box -->
          <rect x="52" y="56" width="16" height="12" rx="3" fill="#cbd5e1" />
          <circle cx="56" cy="62" r="2" fill="#ef4444" />
          <circle cx="64" cy="62" r="2" fill="#22c55e" />
        </svg>

        <div class="big-code">404</div>
        <h1>${title}</h1>
        <p>${message}</p>
        <a href="${homeHref}">${ctaText}</a>
      </div>
    `;

    this.bindNavigation(shadow);
  }
}
customElements.define('err-404', Err404);
