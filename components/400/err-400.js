import { BaseError } from '../base-error.js';

class Err400 extends BaseError {
  render() {
    const { title, message, accent, homeHref, ctaText } = this.getProps({
      title: 'Malformed syntax.',
      message: 'The server could not understand the request due to invalid parameters or corrupted payload data.',
      accent: '#ea580c',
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
          background: #fafaf9;
          color: #1c1917;
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
        }
        .card {
          max-width: 540px;
          width: 100%;
          border-top: 4px solid #1c1917;
          padding-top: 32px;
        }
        .badge {
          display: inline-block;
          font-family: monospace;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: ${accent};
          margin-bottom: 12px;
        }
        h1 {
          font-size: clamp(3.5rem, 8vw, 5.5rem);
          font-weight: 800;
          line-height: 0.95;
          letter-spacing: -0.04em;
          margin: 0 0 20px 0;
        }
        p {
          font-size: 17px;
          line-height: 1.6;
          color: #57534e;
          margin: 0 0 32px 0;
        }
        .actions { display: flex; gap: 12px; flex-wrap: wrap; }
        a, button {
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          padding: 12px 24px;
          border-radius: 6px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s;
        }
        .primary { background: #1c1917; color: #fafaf9; border: 1px solid #1c1917; }
        .primary:hover { background: #44403c; }
        .secondary { background: transparent; color: #1c1917; border: 1px solid #d6d3d1; }
        .secondary:hover { border-color: #1c1917; }
      </style>

      <div class="card">
        <span class="badge">HTTP 400 // Bad Request</span>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="actions">
          <a href="${homeHref}" class="primary">${ctaText}</a>
          <button class="secondary" id="backBtn">Go Back</button>
        </div>
      </div>
    `;

    shadow.getElementById('backBtn').addEventListener('click', () => history.back());
    this.bindNavigation(shadow);
  }
}
customElements.define('err-400', Err400);
