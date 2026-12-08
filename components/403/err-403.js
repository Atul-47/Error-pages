import { BaseError } from '../base-error.js';

class Err403 extends BaseError {
  render() {
    const { title, message, accent, homeHref, ctaText } = this.getProps({
      title: 'Clearance Level Insufficient',
      message: 'You are authenticated, but your account does not have permission to access this sector.',
      accent: '#f59e0b',
      ctaText: 'Return to Safe Zone'
    });
    
    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: radial-gradient(circle at top, #1e1b2e 0%, #0d0b14 100%);
          color: #f8fafc;
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
        }
        .vault {
          max-width: 460px;
          text-align: center;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(244, 63, 94, 0.25);
          border-radius: 20px;
          padding: 40px 32px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
        }
        .shield {
          width: 72px;
          height: 72px;
          margin: 0 auto 24px;
          border-radius: 50%;
          background: rgba(244, 63, 94, 0.12);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
          cursor: pointer;
        }
        .shield:hover { transform: scale(1.12) rotate(-6deg); }
        .tag {
          display: inline-block;
          background: rgba(244, 63, 94, 0.15);
          color: #fb7185;
          font-family: monospace;
          font-size: 12px;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: 999px;
          margin-bottom: 16px;
        }
        h1 { font-size: 30px; margin: 0 0 12px; letter-spacing: -0.02em; }
        p { color: #94a3b8; font-size: 15px; line-height: 1.6; margin: 0 0 28px; }
        .btn {
          display: inline-block;
          background: #f43f5e;
          color: #fff;
          text-decoration: none;
          font-weight: 600;
          font-size: 14px;
          padding: 12px 28px;
          border-radius: 10px;
          transition: background 0.2s;
        }
        .btn:hover { background: #e11d48; }
      </style>

      <div class="vault">
        <div class="shield" title="Access Denied">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fb7185" stroke-width="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            <line x1="9" y1="9" x2="15" y2="15"></line>
            <line x1="15" y1="9" x2="9" y2="15"></line>
          </svg>
        </div>
        <div class="tag">403 FORBIDDEN</div>
        <h1>${title}</h1>
        <p>${message}</p>
        <a href="${homeHref}" class="btn">${ctaText}</a>
      </div>
    `;

    this.bindNavigation(shadow);
  }
}
customElements.define('err-403', Err403);
