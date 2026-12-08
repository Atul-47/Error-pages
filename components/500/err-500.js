import { BaseError } from '../base-error.js';

class Err500 extends BaseError {
  render() {
    const { title, message, accent, homeHref, ctaText } = this.getProps({
      title: 'Something Broke on Our End',
      message: 'One of our backend nodes encountered an unexpected fault. Try refreshing or head back home.',
      accent: '#1f2937',
      ctaText: 'Home'
    });
    
    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #111827;
          color: #f9fafb;
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
        }
        .wrapper { max-width: 460px; text-align: center; }
        .server-rack {
          width: 120px;
          margin: 0 auto 28px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .blade {
          height: 26px;
          background: #1f2937;
          border: 1px solid #374151;
          border-radius: 6px;
          display: flex;
          align-items: center;
          padding: 0 10px;
          gap: 6px;
        }
        .blade.fault {
          border-color: #ef4444;
          animation: shake 0.45s ease-in-out infinite;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-3px); }
          75% { transform: translateX(3px); }
        }
        .led { width: 6px; height: 6px; border-radius: 50%; background: #10b981; }
        .led.red {
          background: #ef4444;
          box-shadow: 0 0 8px #ef4444;
          animation: blink 0.6s infinite alternate;
        }
        @keyframes blink { from { opacity: 0.3; } to { opacity: 1; } }
        .code { font-family: monospace; color: #f87171; font-size: 14px; margin-bottom: 8px; }
        h1 { font-size: 30px; margin: 0 0 12px; }
        p { color: #9ca3af; font-size: 15px; line-height: 1.6; margin: 0 0 28px; }
        .actions { display: flex; gap: 12px; justify-content: center; }
        button, a {
          padding: 11px 22px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          border: none;
        }
        .retry { background: #ef4444; color: #fff; }
        .retry:hover { background: #dc2626; }
        .home { background: ${accent}; color: #f9fafb; border: 1px solid #374151; }
      </style>

      <div class="wrapper">
        <div class="server-rack">
          <div class="blade"><span class="led"></span><span class="led"></span></div>
          <div class="blade fault"><span class="led red"></span><span class="led red"></span></div>
          <div class="blade"><span class="led"></span><span class="led"></span></div>
        </div>
        <div class="code">500 // INTERNAL SERVER ERROR</div>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="actions">
          <button class="retry" id="retryBtn">Retry Request</button>
          <a href="${homeHref}" class="home">${ctaText}</a>
        </div>
      </div>
    `;

    shadow.getElementById('retryBtn').addEventListener('click', () => {
      // Dispatches a custom event so React/Vue can intercept it, or reloads by default
      const event = new CustomEvent('retry', { bubbles: true, composed: true });
      if (this.dispatchEvent(event)) {
        window.location.reload();
      }
    });

    this.bindNavigation(shadow);
  }
}
customElements.define('err-500', Err500);
