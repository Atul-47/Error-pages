import { BaseError } from '../base-error.js';

class Err400Jigsaw extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Request Pieces Don’t Fit',
      message: 'Parts of your request arrived out of order. Drag the misaligned 4-0-0 blocks into place or head home.',
      ctaText: 'Return Home'
    });

    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #18181b; /* Warm charcoal background */
          color: #fafafa; /* Primary light text */
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
          box-sizing: border-box;
          user-select: none;
        }

        .container {
          max-width: 640px;
          width: 100%;
          text-align: center;
        }

        .status-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: monospace;
          font-size: 12px;
          font-weight: 700;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(249, 115, 22, 0.15); /* Unsolved badge tint */
          color: #fb923c; /* Unsolved badge text */
          border: 1px solid rgba(249, 115, 22, 0.4);
          margin-bottom: 16px;
          transition: all 0.3s ease;
        }

        .status-pill.solved {
          background: rgba(16, 185, 129, 0.15); /* Solved badge tint */
          color: #34d399; /* Solved badge text */
          border-color: rgba(16, 185, 129, 0.45);
        }

        canvas {
          display: block;
          width: 100%;
          height: 240px;
          background: #27272a; /* Puzzle board surface */
          border: 1px solid #3f3f46; /* Puzzle board border */
          border-radius: 16px;
          margin-bottom: 24px;
          cursor: grab;
          touch-action: none;
        }

        canvas:active {
          cursor: grabbing;
        }

        h1 {
          font-size: clamp(1.85rem, 4.5vw, 2.75rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          margin: 0 0 12px 0;
          color: #ffffff; /* Headline color */
        }

        p {
          font-size: 16px;
          line-height: 1.6;
          color: #a1a1aa; /* Muted description text */
          max-width: 480px;
          margin: 0 auto 28px auto;
        }

        .actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        a, button {
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          padding: 12px 24px;
          border-radius: 8px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .primary {
          background: #f97316; /* Primary CTA button fill */
          color: #ffffff; /* Primary CTA button text */
          border: 1px solid #f97316;
        }
        .primary:hover {
          background: #ea580c; /* Primary CTA hover fill */
          border-color: #ea580c;
        }

        .secondary {
          background: #27272a; /* Secondary button fill */
          color: #e4e4e7; /* Secondary button text */
          border: 1px solid #3f3f46; /* Secondary button border */
        }
        .secondary:hover {
          border-color: #71717a;
          background: #3f3f46;
        }
      </style>

      <div class="container">
        <div class="status-pill" id="statusPill">HTTP 400 // DRAG PIECES TO ALIGN</div>
        <canvas id="puzzleCanvas"></canvas>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="actions">
          <a href="${homeHref}" class="primary">${ctaText}</a>
          <button type="button" class="secondary" id="snapBtn">Auto-Align Pieces</button>
        </div>
      </div>
    `;

    this.bindNavigation(shadow);
    this.initPuzzle(shadow);
  }

  initPuzzle(shadow) {
    if (this._cleanup) this._cleanup();

    const canvas = shadow.getElementById('puzzleCanvas');
    const ctx = canvas.getContext('2d');
    const statusPill = shadow.getElementById('statusPill');
    const snapBtn = shadow.getElementById('snapBtn');

    const dpr = window.devicePixelRatio || 1;
    let width = 600;
    let height = 240;

    const pieceSize = 86;
    const gap = 16;

    const pieces = [
      { char: '4', color: '#f97316', /* Piece 1 fill */ x: 75,  y: 35,  angle: -0.22, locked: false },
      { char: '0', color: '#eab308', /* Piece 2 fill */ x: 265, y: 125, angle: 0.18,  locked: false },
      { char: '0', color: '#ec4899', /* Piece 3 fill */ x: 445, y: 30,  angle: -0.15, locked: false }
    ];

    const getTargets = () => {
      const totalW = pieceSize * 3 + gap * 2;
      const startX = (width - totalW) / 2;
      const startY = (height - pieceSize) / 2;
      return pieces.map((_, i) => ({
        x: startX + i * (pieceSize + gap),
        y: startY
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || 600;
      height = rect.height || 240;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Keep locked pieces centered on resize
      const targets = getTargets();
      pieces.forEach((p, i) => {
        if (p.locked) {
          p.x = targets[i].x;
          p.y = targets[i].y;
        }
      });
    };

    resize();
    window.addEventListener('resize', resize);

    let dragging = null;
    let offset = { x: 0, y: 0 };

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    const checkSolved = () => {
      if (pieces.every((p) => p.locked)) {
        statusPill.textContent = '200 OK // SYNTAX ALIGNED!';
        statusPill.classList.add('solved');
        snapBtn.textContent = 'Scramble Again';
      } else {
        statusPill.textContent = 'HTTP 400 // DRAG PIECES TO ALIGN';
        statusPill.classList.remove('solved');
        snapBtn.textContent = 'Auto-Align Pieces';
      }
    };

    const onDown = (e) => {
      const pos = getPos(e);
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        if (!p.locked && pos.x >= p.x && pos.x <= p.x + pieceSize && pos.y >= p.y && pos.y <= p.y + pieceSize) {
          dragging = p;
          offset = { x: pos.x - p.x, y: pos.y - p.y };
          p.angle = 0;
          break;
        }
      }
    };

    const onMove = (e) => {
      if (!dragging) return;
      const pos = getPos(e);
      dragging.x = Math.max(8, Math.min(width - pieceSize - 8, pos.x - offset.x));
      dragging.y = Math.max(8, Math.min(height - pieceSize - 8, pos.y - offset.y));
    };

    const onUp = () => {
      if (!dragging) return;
      const idx = pieces.indexOf(dragging);
      const target = getTargets()[idx];
      if (Math.hypot(dragging.x - target.x, dragging.y - target.y) < 28) {
        dragging.x = target.x;
        dragging.y = target.y;
        dragging.angle = 0;
        dragging.locked = true;
        checkSolved();
      }
      dragging = null;
    };

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);

    snapBtn.addEventListener('click', () => {
      const targets = getTargets();
      if (pieces.every((p) => p.locked)) {
        // Scramble pieces
        pieces.forEach((p, i) => {
          p.locked = false;
          p.x = 30 + Math.random() * (width - pieceSize - 60);
          p.y = 20 + Math.random() * (height - pieceSize - 40);
          p.angle = (i % 2 === 0 ? -1 : 1) * (0.14 + Math.random() * 0.12);
        });
      } else {
        // Snap all into place
        pieces.forEach((p, i) => {
          p.x = targets[i].x;
          p.y = targets[i].y;
          p.angle = 0;
          p.locked = true;
        });
      }
      checkSolved();
    });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const targets = getTargets();

      // Draw dashed target drop slots
      targets.forEach((t, i) => {
        ctx.save();
        ctx.strokeStyle = pieces[i].locked ? '#34d399' /* Locked slot border */ : '#52525b' /* Empty slot border */;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.roundRect(t.x, t.y, pieceSize, pieceSize, 14);
        ctx.stroke();
        ctx.restore();
      });

      // Draw draggable puzzle blocks
      pieces.forEach((p) => {
        ctx.save();
        const cx = p.x + pieceSize / 2;
        const cy = p.y + pieceSize / 2;
        ctx.translate(cx, cy);
        ctx.rotate(p.angle);

        // Puzzle tab notch on right side
        ctx.fillStyle = p.locked ? '#10b981' /* Locked piece fill */ : p.color;
        ctx.beginPath();
        ctx.roundRect(-pieceSize / 2, -pieceSize / 2, pieceSize, pieceSize, 14);
        ctx.fill();

        // Connector nub
        ctx.beginPath();
        ctx.arc(pieceSize / 2 + 4, 0, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#18181b'; /* Piece numeral color */
        ctx.font = '800 42px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.char, 0, 2);
        ctx.restore();
      });

      this._raf = requestAnimationFrame(draw);
    };

    this._raf = requestAnimationFrame(draw);
    this._cleanup = () => {
        cancelAnimationFrame(this._raf);
        window.removeEventListener('resize', resize);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        window.removeEventListener('touchmove', onMove);
        window.removeEventListener('touchend', onUp);
    };
  }

  disconnectedCallback() {
    if (this._cleanup) this._cleanup();
  }
}

customElements.define('err-400-jigsaw', Err400Jigsaw);