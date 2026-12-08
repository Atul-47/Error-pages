import { BaseError } from '../base-error.js';

class Err404Physics extends BaseError {
  render() {
    const { title, message, accent, homeHref, ctaText } = this.getProps({
      title: 'Page Knocked Out of Place',
      message: 'Looks like this page collapsed. Toss the blocks around or head back home.',
      accent: '#38bdf8',
      ctaText: 'Back to Home'
    });

    
    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: block;
          position: relative;
          width: 100%;
          height: 100vh;
          overflow: hidden;
          background: #0f172a;
          color: #f8fafc;
          font-family: system-ui, -apple-system, sans-serif;
          user-select: none;
        }
        canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          cursor: grab;
        }
        canvas:active { cursor: grabbing; }
        .overlay {
          position: relative;
          z-index: 2;
          pointer-events: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding-top: 7vh;
          text-align: center;
        }
        .hint {
          font-family: monospace;
          font-size: 12px;
          letter-spacing: 0.08em;
          color: #38bdf8;
          background: rgba(56, 189, 248, 0.12);
          padding: 5px 14px;
          border-radius: 999px;
          margin-bottom: 14px;
        }
        h1 { font-size: 28px; margin: 0 0 8px; }
        p { color: #94a3b8; font-size: 15px; margin: 0 0 22px; }
        .actions {
          pointer-events: auto;
          display: flex;
          gap: 12px;
        }
        a, button {
          padding: 10px 22px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          border: none;
          transition: transform 0.15s;
        }
        a:hover, button:hover { transform: translateY(-2px); }
        .home { background: ${accent}; color: #0f172a; }
        .gravity-btn {
          background: rgba(255, 255, 255, 0.1);
          color: #f8fafc;
          border: 1px solid rgba(255, 255, 255, 0.15);
        }
      </style>

      <canvas id="world"></canvas>
      <div class="overlay">
        <span class="hint">DRAG & THROW THE BLOCKS</span>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="actions">
          <a href="${homeHref}" class="home">${ctaText}</a>
          <button class="gravity-btn" id="gravBtn">Toggle Zero-G</button>
        </div>
      </div>
    `;

    this.bindNavigation(shadow);
    this.initPhysics(shadow);
  }

  initPhysics(shadow) {
    if (this._cleanup) this._cleanup();
    const canvas = shadow.getElementById('world');
    const ctx = canvas.getContext('2d');
    const gravBtn = shadow.getElementById('gravBtn');

    let width = (canvas.width = this.clientWidth || window.innerWidth);
    let height = (canvas.height = this.clientHeight || window.innerHeight);

    let gravity = 0.55;
    const bounce = 0.68;
    const friction = 0.992;

    // Create interactive physics blocks spelling 404 + debris
    const palette = ['#38bdf8', '#818cf8', '#f472b6', '#34d399', '#fbbf24'];
    const labels = ['4', '0', '4', '?', '!', '404'];
    const bodies = labels.map((char, i) => {
      const isMain = i < 3;
      const size = isMain ? 105 : 54;
      return {
        char,
        x: width / 2 + (i - 2) * 95,
        y: 180 + Math.random() * 80,
        vx: (Math.random() - 0.5) * 8,
        vy: 0,
        size,
        angle: (Math.random() - 0.5) * 0.4,
        vAngle: (Math.random() - 0.5) * 0.04,
        color: palette[i % palette.length],
        isMain
      };
    });

    let dragged = null;
    let lastMouse = { x: 0, y: 0 };

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    const onDown = (e) => {
      const pos = getPos(e);
      lastMouse = pos;
      for (let i = bodies.length - 1; i >= 0; i--) {
        const b = bodies[i];
        const half = b.size / 2;
        if (Math.abs(pos.x - b.x) < half && Math.abs(pos.y - b.y) < half) {
          dragged = b;
          b.vx = 0;
          b.vy = 0;
          break;
        }
      }
    };

    const onMove = (e) => {
      if (!dragged) return;
      const pos = getPos(e);
      dragged.vx = (pos.x - lastMouse.x) * 0.65;
      dragged.vy = (pos.y - lastMouse.y) * 0.65;
      dragged.vAngle = dragged.vx * 0.004;
      dragged.x = pos.x;
      dragged.y = pos.y;
      lastMouse = pos;
    };

    const onUp = () => { dragged = null; };

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);

    gravBtn.addEventListener('click', () => {
      gravity = gravity === 0 ? 0.55 : 0;
      if (gravity === 0) {
        bodies.forEach((b) => {
          b.vy = (Math.random() - 0.5) * 6;
          b.vx = (Math.random() - 0.5) * 6;
        });
      }
    });

    const onResize = () => {
      width = canvas.width = this.clientWidth || window.innerWidth;
      height = canvas.height = this.clientHeight || window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    // Physics & Render Loop
    const step = () => {
      ctx.clearRect(0, 0, width, height);

      // Update positions & wall collisions
      for (const b of bodies) {
        if (b !== dragged) {
          b.vy += gravity;
          b.vx *= friction;
          b.vy *= friction;
          b.x += b.vx;
          b.y += b.vy;
          b.angle += b.vAngle;
          b.vAngle *= 0.98;

          const half = b.size / 2;
          // Floor (leave 75px clearance at bottom for showcase bar / aesthetic)
          const floor = height - 20;
          if (b.y + half > floor) {
            b.y = floor - half;
            b.vy *= -bounce;
            b.vAngle = b.vx * 0.006;
            if (Math.abs(b.vy) < 0.8) b.vy = 0;
          }
          if (b.y - half < 0) {
            b.y = half;
            b.vy *= -bounce;
          }
          if (b.x + half > width) {
            b.x = width - half;
            b.vx *= -bounce;
          }
          if (b.x - half < 0) {
            b.x = half;
            b.vx *= -bounce;
          }
        }
      }

      // Simple elastic block-to-block collisions
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i];
          const b = bodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = (a.size + b.size) * 0.46;

          if (dist > 0 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) / 2;

            if (a !== dragged) { a.x -= nx * overlap; a.y -= ny * overlap; }
            if (b !== dragged) { b.x += nx * overlap; b.y += ny * overlap; }

            const kx = a.vx - b.vx;
            const ky = a.vy - b.vy;
            const p = (nx * kx + ny * ky) * 0.85;

            if (a !== dragged) { a.vx -= p * nx; a.vy -= p * ny; }
            if (b !== dragged) { b.vx += p * nx; b.vy += p * ny; }
          }
        }
      }

      // Draw blocks
      for (const b of bodies) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);

        const half = b.size / 2;
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.isMain ? 3 : 2;

        ctx.beginPath();
        ctx.roundRect(-half, -half, b.size, b.size, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = b.color;
        ctx.font = `800 ${b.isMain ? 48 : 22}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.char, 0, 2);

        ctx.restore();
      }

      this._raf = requestAnimationFrame(step);
    };

    this._raf = requestAnimationFrame(step);
    this._cleanup = () => {
      cancelAnimationFrame(this._raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      window.removeEventListener('resize', onResize);
    };
  }

  disconnectedCallback() {
    if (this._cleanup) this._cleanup();
  }
}
customElements.define('err-404-physics', Err404Physics);
