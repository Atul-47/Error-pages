import { BaseError } from '../base-error.js';

class Err403Bouncer extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Access Denied by Firewall',
      message: 'This resource is protected by an active permission barrier. Your current role cannot cross.',
      ctaText: 'Back to Safety'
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
          background: #0c0a09; /* Deep carbon background */
          color: #fafaf9; /* Primary text */
          font-family: system-ui, -apple-system, sans-serif;
          overflow: hidden;
          padding: 24px;
          box-sizing: border-box;
        }

        canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          z-index: 0;
        }

        .content {
          position: relative;
          z-index: 2;
          max-width: 480px;
          width: 100%;
          text-align: center;
          pointer-events: none; /* Let cursor interact with canvas behind text */
        }

        .badge {
          display: inline-block;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #fbbf24; /* Warning amber badge text */
          background: rgba(245, 158, 11, 0.14); /* Warning amber badge tint */
          border: 1px solid rgba(245, 158, 11, 0.4); /* Warning amber badge border */
          padding: 6px 14px;
          border-radius: 999px;
          margin-bottom: 16px;
        }

        .code-hero {
          font-size: clamp(4.5rem, 12vw, 7rem);
          font-weight: 900;
          line-height: 0.95;
          letter-spacing: -0.05em;
          color: #ffffff; /* Oversized 403 numeral */
          text-shadow: 0 0 40px rgba(245, 158, 11, 0.35);
          margin: 0 0 12px 0;
        }

        h1 {
          font-size: clamp(1.5rem, 3.5vw, 2rem);
          font-weight: 700;
          margin: 0 0 12px 0;
          color: #f5f5f4; /* Sub-headline text */
        }

        p {
          font-size: 15px;
          line-height: 1.6;
          color: #a8a29e; /* Muted stone description */
          margin: 0 0 28px 0;
        }

        .actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          pointer-events: auto; /* Re-enable clicks on buttons */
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
          color: #0c0a09; /* Primary CTA button text */
          border: 1px solid #f59e0b;
        }
        .primary:hover {
          background: #fbbf24; /* Primary CTA hover fill */
          border-color: #fbbf24;
        }

        .secondary {
          background: rgba(28, 25, 23, 0.85); /* Secondary button fill */
          color: #e7e5e4; /* Secondary button text */
          border: 1px solid #44403c; /* Secondary button border */
        }
        .secondary:hover {
          border-color: #78716c;
          background: #292524;
        }
      </style>

      <canvas id="shieldCanvas"></canvas>

      <div class="content">
        <span class="badge">HTTP 403 // FORCEFIELD ACTIVE</span>
        <div class="code-hero">403</div>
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
    this.initForcefield(shadow);
  }

  initForcefield(shadow) {
    if (this._cleanup) this._cleanup();

    const canvas = shadow.getElementById('shieldCanvas');
    const ctx = canvas.getContext('2d');

    let width = (canvas.width = this.clientWidth || window.innerWidth);
    let height = (canvas.height = this.clientHeight || window.innerHeight);

    const nodeCount = 36;
    const nodes = [];
    const sparks = [];
    const mouse = { x: -9999, y: -9999, active: false };

    const buildRing = () => {
      nodes.length = 0;
      const radius = Math.min(width, height) * 0.34;
      for (let i = 0; i < nodeCount; i++) {
        const theta = (i / nodeCount) * Math.PI * 2;
        const bx = width / 2 + Math.cos(theta) * radius;
        const by = height / 2 + Math.sin(theta) * radius;
        nodes.push({ baseX: bx, baseY: by, x: bx, y: by, vx: 0, vy: 0 });
      }
    };

    buildRing();

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches.clientX : e.clientX;
      const clientY = e.touches ? e.touches.clientY : e.clientY;
      mouse.x = clientX - rect.left;
      mouse.y = clientY - rect.top;
      mouse.active = true;
    };

    const onLeave = () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const onResize = () => {
      width = canvas.width = this.clientWidth || window.innerWidth;
      height = canvas.height = this.clientHeight || window.innerHeight;
      buildRing();
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', onResize);

    const step = () => {
      ctx.clearRect(0, 0, width, height);

      // Update spring-loaded forcefield nodes
      for (const n of nodes) {
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        const repelRadius = 135;

        if (dist < repelRadius && dist > 0) {
          const force = ((repelRadius - dist) / repelRadius) * 6.5;
          n.vx += (dx / dist) * force;
          n.vy += (dy / dist) * force;

          // Emit deflection spark occasionally
          if (Math.random() < 0.22) {
            sparks.push({
              x: n.x,
              y: n.y,
              vx: (dx / dist) * (2 + Math.random() * 4) + (Math.random() - 0.5) * 3,
              vy: (dy / dist) * (2 + Math.random() * 4) + (Math.random() - 0.5) * 3,
              life: 1
            });
          }
        }

        // Spring back to home ring position
        n.vx += (n.baseX - n.x) * 0.08;
        n.vy += (n.baseY - n.y) * 0.08;
        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += n.vx;
        n.y += n.vy;
      }

      // Draw glowing barrier polygon
      ctx.save();
      ctx.beginPath();
      nodes.forEach((n, i) => {
        if (i === 0) ctx.moveTo(n.x, n.y);
        else ctx.lineTo(n.x, n.y);
      });
      ctx.closePath();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)'; /* Forcefield perimeter stroke */
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(245, 158, 11, 0.04)'; /* Forcefield interior tint */
      ctx.fill();
      ctx.restore();

      // Draw barrier anchor nodes
      for (const n of nodes) {
        const stress = Math.min(1, Math.hypot(n.x - n.baseX, n.y - n.baseY) / 35);
        ctx.fillStyle = stress > 0.25 ? '#ef4444' /* Repelled node alert red */ : '#f59e0b' /* Idle node amber */;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 3 + stress * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw deflection sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks.at(i);
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.045;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(251, 191, 36, ${s.life})`; /* Deflection spark glow */
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      this._raf = requestAnimationFrame(step);
    };

    this._raf = requestAnimationFrame(step);
    this._cleanup = () => {
      cancelAnimationFrame(this._raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', onResize);
    };
  }

  disconnectedCallback() {
    if (this._cleanup) this._cleanup();
  }
}

customElements.define('err-403-bouncer', Err403Bouncer);
