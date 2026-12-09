import { BaseError } from '../base-error.js';

class Err404Typographic extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Page Not Found',
      message: 'The address you followed points to an empty archive. It may have been moved, renamed, or retired.',
      ctaText: 'Return to Index'
    });

    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #f4f1ea; /* Warm archival paper background */
          color: #141413; /* Primary editorial ink */
          font-family: system-ui, -apple-system, sans-serif;
          padding: clamp(20px, 5vw, 48px);
          box-sizing: border-box;
        }

        .folio {
          max-width: 820px;
          width: 100%;
          border-top: 3px solid #141413; /* Heavy top rule */
          border-bottom: 3px solid #141413; /* Heavy bottom rule */
          padding: 24px 0 32px 0;
        }

        .header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #57534e; /* Editorial metadata label */
          padding-bottom: 20px;
          border-bottom: 1px solid #141413; /* Thin section divider */
        }

        .hero-numeral {
          font-family: Georgia, 'Times New Roman', Times, serif;
          font-size: clamp(6.5rem, 22vw, 14rem);
          font-weight: 400;
          font-style: italic;
          line-height: 0.88;
          letter-spacing: -0.05em;
          color: #141413; /* Giant serif 404 numeral */
          margin: 28px 0;
          user-select: none;
        }

        .hero-numeral span {
          color: #c2410c; /* Burnt vermilion middle zero accent */
          font-style: normal;
        }

        .footer-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
          padding-top: 24px;
          border-top: 1px solid #141413; /* Lower hairline rule */
        }

        @media (min-width: 660px) {
          .footer-grid {
            grid-template-columns: 1.3fr 1fr;
            align-items: end;
          }
        }

        h1 {
          font-family: Georgia, 'Times New Roman', Times, serif;
          font-size: clamp(1.75rem, 3.5vw, 2.35rem);
          font-weight: 400;
          line-height: 1.15;
          margin: 0 0 10px 0;
          color: #141413; /* Editorial headline */
        }

        p {
          font-size: 15px;
          line-height: 1.6;
          color: #44403c; /* Body copy ink */
          margin: 0;
        }

        .actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        @media (min-width: 660px) {
          .actions {
            justify-content: flex-end;
          }
        }

        a, button {
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          padding: 14px 22px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.18s ease;
        }

        .primary {
          background: #141413; /* Primary CTA button fill */
          color: #f4f1ea; /* Primary CTA button text */
          border: 1.5px solid #141413;
        }
        .primary:hover {
          background: #c2410c; /* Primary CTA hover fill */
          border-color: #c2410c;
          color: #ffffff;
        }

        .secondary {
          background: transparent;
          color: #141413; /* Secondary button text */
          border: 1.5px solid #141413; /* Secondary button border */
        }
        .secondary:hover {
          background: #e7e2d5; /* Secondary button hover fill */
        }
      </style>

      <article class="folio">
        <div class="header-row">
          <span>ERR // 404</span>
          <span>MISSING RECORD</span>
        </div>

        <div class="hero-numeral" aria-hidden="true">4<span>0</span>4</div>

        <div class="footer-grid">
          <div>
            <h1>${title}</h1>
            <p>${message}</p>
          </div>
          <div class="actions">
            <a href="${homeHref}" class="primary">${ctaText}</a>
            <button type="button" class="secondary" id="backBtn">Previous Page</button>
          </div>
        </div>
      </article>
    `;

    shadow.getElementById('backBtn').addEventListener('click', () => history.back());
    this.bindNavigation(shadow);
  }
}

customElements.define('err-404-typographic', Err404Typographic);
