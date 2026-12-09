import { BaseError } from '../base-error.js';

class Err401Minimal extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Session Expired',
      message: 'Please sign in with valid credentials to view this protected workspace.',
      ctaText: 'Sign In'
    });

    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #09090b; /* Deep obsidian backdrop */
          color: #fafafa; /* Primary text */
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
          box-sizing: border-box;
          overflow: hidden;
        }

        /* Ambient background orbs */
        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(90px);
          opacity: 0.45;
          pointer-events: none;
        }
        .orb-1 {
          width: 340px;
          height: 340px;
          background: #3b82f6; /* Top-left royal blue glow */
          top: 12%;
          left: 22%;
        }
        .orb-2 {
          width: 300px;
          height: 300px;
          background: #8b5cf6; /* Bottom-right violet glow */
          bottom: 12%;
          right: 22%;
        }

        .glass-card {
          position: relative;
          z-index: 1;
          max-width: 440px;
          width: 100%;
          padding: 40px 36px;
          border-radius: 24px;
          background: rgba(24, 24, 27, 0.65); /* Frosted glass surface */
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.12); /* Subtle glass rim highlight */
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.65);
          text-align: center;
        }

        .icon-ring {
          width: 56px;
          height: 56px;
          margin: 0 auto 24px auto;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.06); /* Icon container fill */
          border: 1px solid rgba(255, 255, 255, 0.12); /* Icon container border */
          display: flex;
          align-items: center;
          justify-content: center;
          color: #60a5fa; /* Padlock icon stroke */
        }

        .code-label {
          display: inline-block;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #93c5fd; /* Status code text */
          margin-bottom: 10px;
        }

        h1 {
          font-size: 28px;
          font-weight: 700;
          letter-spacing: -0.025em;
          margin: 0 0 12px 0;
          color: #ffffff; /* Card headline */
        }

        p {
          font-size: 15px;
          line-height: 1.6;
          color: #a1a1aa; /* Muted body copy */
          margin: 0 0 32px 0;
        }

        .actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        a, button {
          width: 100%;
          box-sizing: border-box;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          padding: 13px 20px;
          border-radius: 12px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .primary {
          background: #ffffff; /* Primary CTA button fill */
          color: #09090b; /* Primary CTA button text */
          border: 1px solid #ffffff;
        }
        .primary:hover {
          background: #e4e4e7; /* Primary CTA hover fill */
          border-color: #e4e4e7;
        }

        .secondary {
          background: rgba(255, 255, 255, 0.05); /* Secondary button fill */
          color: #d4d4d8; /* Secondary button text */
          border: 1px solid rgba(255, 255, 255, 0.1); /* Secondary button border */
        }
        .secondary:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #ffffff;
        }
      </style>

      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>

      <div class="glass-card">
        <div class="icon-ring">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
        </div>
        <span class="code-label">401 Unauthorized</span>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="actions">
          <a href="${homeHref}" class="primary">${ctaText}</a>
          <button type="button" class="secondary" id="backBtn">Go Back</button>
        </div>
      </div>
    `;

    shadow.getElementById('backBtn').addEventListener('click', () => history.back());
    this.bindNavigation(shadow);
  }
}

customElements.define('err-401-minimal', Err401Minimal);
