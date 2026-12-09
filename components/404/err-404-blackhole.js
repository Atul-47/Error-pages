import { BaseError } from '../base-error.js';

class Err404Blackhole extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Swallowed by the Void',
      message: 'This route crossed the event horizon and vanished from our servers. Click anywhere to launch debris.',
      ctaText: 'Escape Orbit'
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
          background: #030308; /* Deep cosmic black background */
          color: #f8fafc; /* Primary starlight text */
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
          cursor: crosshair;
        }

        .hud {
          position: relative;
          z-index: 2;
          max-width: 460px;
          width: 100%;
          text-align: center;
          pointer-events: none; /* Allow clicks to pass through to canvas */
          background: radial-gradient(circle, rgba(3, 3, 8, 0.78) 0%, rgba(3, 3, 8, 0) 85%);
          padding: 28px 16px;
        }

        .code-pill {
          display: inline-block;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #c084fc; /* Accretion violet badge text */
          background: rgba(168, 85, 247, 0.14); /* Accretion violet badge tint */
          border: 1px solid rgba(192, 132, 252, 0.4); /* Accretion violet badge border */
          padding: 5px 14px;
          border-radius: 999px;
          margin-bottom: 14px;
        }

        .big-404 {
          font-size: clamp(4.5rem, 13vw, 7.5rem);
          font-weight: 900;
          line-height: 0.95;
          letter-spacing: -0.05em;
          margin: 0 0 12px 0;
          color: #ffffff; /* Oversized 404 numeral */
          text-shadow: 0 0 36px rgba(168, 85, 247, 0.55);
        }

        h1 {
          font-size: clamp(1.5rem, 3.5vw, 2.1rem);
          font-weight: 700;
          margin: 0 0 10px 0;
          color: #f1f5f9; /* Headline text */
        }

        p {
          font-size: 15px;
          line-height: 1.6;
          color: #94a3b8; /* Muted nebula gray description */
          margin: 0 0 28px 0;
        }

        .actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          pointer-events: auto; /* Re-enable clicks on CTA buttons */
        }

        a, button {
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          padding: 12px 24px;
          border-radius: 999px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .primary {
          background: #a855f7; /* Primary CTA button fill */
          color: #ffffff; /* Primary CTA button text */
          border: 1px solid #a855f7;
          box-shadow: 0 0 24px rgba(168, 85, 247, 0.4);
        }
        .primary:hover {
          background: #c084fc; /* Primary CTA hover fill */
          border-color: #c084fc;
        }

        .secondary {
          background: rgba(15, 23, 42, 0.8); /* Secondary button fill */
          color: #e2e8f0; /* Secondary button text */
          border: 1px solid rgba(148, 163, 184, 0.3); /* Secondary button border */
        }
        .secondary:hover {
          border-color: #c084fc;
          color: #ffffff;
        }
      </style>

      <canvas id="voidCanvas"></canvas>

      <div class="hud">
        <span class="code-pill">HTTP 404 // SINGULARITY</span>
        <div class="big-404">404</div>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="actions">
          <a href="${homeHref}" class="primary">${ctaText}</a>
          <button type="button" class="secondary" id="burstBtn">Spawn Debris</button>
        </div>
      </div>
    `;

    this.bindNavigation(shadow);
    this.initVortex(shadow);
  }

  initVortex(shadow) {
    if (this._cleanup) this._cleanup();

    const canvas = shadow.getElementById('voidCanvas');
    const ctx = canvas.getContext('2d');
    const burstBtn = shadow.getElementById('burstBtn');

    let width = (canvas.width = this.clientWidth || window.innerWidth);
    let height = (canvas.height = this.clientHeight || window.innerHeight);

    const tokens = Array.of('404', 'NULL', '?', '<div>', 'EOF', 'NaN', 'VOID');
    const colors = Array.of('#c084fc', '#38bdf8', '#f472b6', '#818cf8');
    const particles = [];

    // Background static stars
    const stars = Array.from({ length: 70 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.6 + Math.random() * 1.4,
      a: 0.25 + Math.random() * 0.65
    }));

    const spawnDebris = (x, y) => {
      const cx = width / 2;
      const cy = height / 2;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.max(60, Math.hypot(dx, dy));
      // Tangential orbital velocity
      const speed = Math.sqrt(3800 / dist);
      const tx = -dy / dist;
      const ty = dx / dist;

      particles.push({
        x,
        y,
        vx: tx * speed,
        vy: ty * speed,
        label: tokens.at(Math.floor(Math.random() * tokens.length)),
        color: colors.at(Math.floor(Math.random() * colors.length)),
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.08,
        scale: 1
      });
    };

    // Seed initial orbiting debris
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const r = 160 + Math.random() * 190;
      spawnDebris(width / 2 + Math.cos(a) * r, height / 2 + Math.sin(a) * r);
    }

    const onCanvasClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      for (let i = 0; i < 4; i++) {
        spawnDebris(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 40);
      }
    };

    burstBtn.addEventListener('click', () => {
      for (let i = 0; i < 8; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 210 + Math.random() * 110;
        spawnDebris(width / 2 + Math.cos(a) * r, height / 2 + Math.sin(a) * r);
      }
    });

    const onResize = () => {
      width = canvas.width = this.clientWidth || window.innerWidth;
      height = canvas.height = this.clientHeight || window.innerHeight;
    };

    canvas.addEventListener('click', onCanvasClick);
    window.addEventListener('resize', onResize);

    let diskAngle = 0;

    const step = () => {
      ctx.fillStyle = 'rgba(3, 3, 8, 0.28)'; /* Motion-trail cosmic fade */
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // Draw starfield
      for (const s of stars) {
        ctx.fillStyle = `rgba(248, 250, 252, ${s.a})`; /* Starlight dot color */
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw glowing accretion disk rings
      diskAngle += 0.015;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(diskAngle);
      const grad = ctx.createRadialGradient(0, 0, 52, 0, 0, 155);
      grad.addColorStop(0, 'rgba(168, 85, 247, 0.45)'); /* Inner violet accretion glow */
      grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.14)'); /* Mid cyan swirl ring */
      grad.addColorStop(1, 'rgba(3, 3, 8, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 155, 118, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Update & draw spiraling debris
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles.at(i);
        const dx = cx - p.x;
        const dy = cy - p.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 48) {
          // Respawn swallowed particle at outer rim
          const a = Math.random() * Math.PI * 2;
          const r = Math.max(width, height) * 0.45;
          particles.splice(i, 1);
          spawnDebris(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
          continue;
        }

        // Gravitational pull + slight inward spiral drag
        const pull = 3400 / (dist * dist);
        p.vx += (dx / dist) * pull;
        p.vy += (dy / dist) * pull;
        p.vx *= 0.996;
        p.vy *= 0.996;
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        p.scale = Math.min(1, dist / 140);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(p.scale, p.scale);
        ctx.fillStyle = p.color;
        ctx.font = '700 13px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.label, 0, 0);
        ctx.restore();
      }

      // Draw dark event horizon core
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 52, 0, Math.PI * 2);
      ctx.fillStyle = '#000000'; /* Singularity core black */
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#c084fc'; /* Event horizon photon ring */
      ctx.stroke();
      ctx.restore();

      this._raf = requestAnimationFrame(step);
    };

    this._raf = requestAnimationFrame(step);
    this._cleanup = () => {
      cancelAnimationFrame(this._raf);
      window.removeEventListener('resize', onResize);
    };
  }

  disconnectedCallback() {
    if (this._cleanup) this._cleanup();
  }
}

customElements.define('err-404-blackhole', Err404Blackhole);
