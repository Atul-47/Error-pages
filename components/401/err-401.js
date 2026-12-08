import { BaseError } from '../base-error.js';

class Err401 extends BaseError {
  render() {
    const { title, message, accent, homeHref, ctaText } = this.getProps({
      title: 'Authentication Required.',
      message: 'Your session token is missing or has expired. Please sign in to verify your credentials.',
      accent: '#38bdf8',
      ctaText: 'Sign In'
    });
    
    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const loginHref = this.getAttribute('login-href') || '/';

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #09090b;
          color: #fafafa;
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
        }
        .container {
          text-align: center;
          max-width: 440px;
        }
        .scanner-box {
          position: relative;
          width: 110px;
          height: 130px;
          margin: 0 auto 28px;
          border: 2px solid #27272a;
          border-radius: 16px;
          background: #18181b;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          box-shadow: 0 0 40px rgba(245, 158, 11, 0.12);
        }
        .laser {
          position: absolute;
          left: 0;
          width: 100%;
          height: 2px;
          background: #f59e0b;
          box-shadow: 0 0 12px #f59e0b, 0 0 24px #f59e0b;
          animation: scan 2.4s ease-in-out infinite;
        }
        @keyframes scan {
          0%, 100% { top: 10%; }
          50% { top: 88%; }
        }
        .code {
          font-family: monospace;
          color: #f59e0b;
          font-size: 14px;
          letter-spacing: 0.15em;
          margin-bottom: 8px;
        }
        h1 { font-size: 32px; font-weight: 700; margin: 0 0 12px; }
        p { color: #a1a1aa; font-size: 15px; line-height: 1.6; margin: 0 0 28px; }
        .actions { display: flex; gap: 12px; justify-content: center; }
        a {
          padding: 11px 22px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          transition: transform 0.15s, opacity 0.2s;
        }
        a:hover { transform: translateY(-1px); }
        .btn-auth { background: #f59e0b; color: #09090b; }
        .btn-home { background: #27272a; color: #fafafa; }
      </style>

      <div class="container">
        <div class="scanner-box">
          <div class="laser"></div>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="1.75">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
        </div>
        <div class="code">ERROR 401 // UNAUTHORIZED</div>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="actions">
          <a href="${loginHref}" class="btn-auth">${ctaText}</a>
          <a href="${homeHref}" class="btn-home">Home</a>
        </div>
      </div>
    `;
    this.bindNavigation(shadow);
  }
}
customElements.define('err-401', Err401);
