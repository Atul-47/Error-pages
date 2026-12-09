import { BaseError } from '../base-error.js';

class Err503Pong extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Down for Pit Stop',
      message: 'We are upgrading our servers. Play a quick rally against the maintenance bot while you wait.',
      ctaText: 'Back to Home'
    });

    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #090d16; /* Deep arcade cabinet black */
          color: #f8fafc; /* Primary light text */
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
          box-sizing: border-box;
          user-select: none;
        }

        .cabinet {
          max-width: 580px;
          width: 100%;
          text-align: center;
        }

        .badge {
          display: inline-block;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #34d399; /* Arcade emerald badge text */
          background: rgba(16, 185, 129, 0.14); /* Arcade emerald badge tint */
          border: 1px solid rgba(52, 211, 153, 0.35); /* Arcade emerald badge border */
          padding: 6px 14px;
          border-radius: 999px;
          margin-bottom: 14px;
        }

        canvas {
          display: block;
          width: 100%;
          height: 250px;
          background: #0f172a; /* Pong court background */
          border: 2px solid #1e293b; /* Pong court border */
          border-radius: 14px;
          margin-bottom: 22px;
          cursor: ns-resize;
          touch-action: none;
        }

        h1 {
          font-size: clamp(1.8rem, 4.5vw, 2.4rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          margin: 0 0 10px 0;
          color: #ffffff; /* Headline color */
        }

        p {
          font-size: 15px;
          line-height: 1.6;
          color: #94a3b8; /* Muted body copy */
          max-width: 460px;
          margin: 0 auto 26px auto;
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
          border-radius: 10px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .primary {
          background: #10b981; /* Primary CTA button fill */
          color: #052e16; /* Primary CTA button text */
          border: 1px solid #10b981;
        }
        .primary:hover {
          background: #34d399; /* Primary CTA hover fill */
          border-color: #34d399;
        }

        .secondary {
          background: #1e293b; /* Secondary button fill */
          color: #e2e8f0; /* Secondary button text */
          border: 1px solid #334155; /* Secondary button border */
        }
        .secondary:hover {
          border-color: #64748b;
          background: #273549;
        }
      </style>

      <div class="cabinet">
        <span class="badge">HTTP 503 // MOVE MOUSE OR ↑↓ KEYS TO PLAY</span>
        <canvas id="pongCanvas"></canvas>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="actions">
          <a href="${homeHref}" class="primary">${ctaText}</a>
          <button type="button" class="secondary" id="resetScoreBtn">Reset Score</button>
        </div>
      </div>
    `;

    this.bindNavigation(shadow);
    this.initPong(shadow);
  }

  initPong(shadow) {
    if (this._cleanup) this._cleanup();

    const canvas = shadow.getElementById('pongCanvas');
    const ctx = canvas.getContext('2d');
    const resetScoreBtn = shadow.getElementById('resetScoreBtn');

    const dpr = window.devicePixelRatio || 1;
    let width = 560;
    let height = 250;

    const paddleW = 10;
    const paddleH = 58;
    let playerY = 96;
    let botY = 96;
    let playerScore = 0;
    let botScore = 0;

    const ball = { x: 280, y: 125, vx: 4.2, vy: 2.8, r: 7 };
    const keys = { up: false, down: false };

    const resetBall = (dir = 1) => {
      ball.x = width / 2;
      ball.y = height / 2;
      ball.vx = dir * 4.2;
      ball.vy = (Math.random() > 0.5 ? 1 : -1) * (2.2 + Math.random() * 1.8);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || 560;
      height = rect.height || 250;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    resetBall(1);
    window.addEventListener('resize', resize);

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientY = e.touches ? e.touches.item(0).clientY : e.clientY;
      const relY = clientY - rect.top;
      playerY = Math.max(8, Math.min(height - paddleH - 8, relY - paddleH / 2));
    };

    const onKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w') keys.up = true;
      if (e.key === 'ArrowDown' || e.key === 's') keys.down = true;
    };
    const onKeyUp = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w') keys.up = false;
      if (e.key === 'ArrowDown' || e.key === 's') keys.down = false;
    };

    canvas.addEventListener('mousemove', onPointerMove);
    canvas.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    resetScoreBtn.addEventListener('click', () => {
      playerScore = 0;
      botScore = 0;
      resetBall(1);
    });

    const step = () => {
      if (keys.up) playerY = Math.max(8, playerY - 5.5);
      if (keys.down) playerY = Math.min(height - paddleH - 8, playerY + 5.5);

      // Bot AI tracks ball smoothly
      const botCenter = botY + paddleH / 2;
      if (botCenter < ball.y - 8) botY += 3.4;
      else if (botCenter > ball.y + 8) botY -= 3.4;
      botY = Math.max(8, Math.min(height - paddleH - 8, botY));

      // Move ball
      ball.x += ball.vx;
      ball.y += ball.vy;

      // Top & bottom wall bounce
      if (ball.y - ball.r < 6 || ball.y + ball.r > height - 6) {
        ball.vy *= -1;
      }

      // Left player paddle collision
      const pX = 18;
      if (
        ball.vx < 0 &&
        ball.x - ball.r <= pX + paddleW &&
        ball.x + ball.r >= pX &&
        ball.y >= playerY &&
        ball.y <= playerY + paddleH
      ) {
        const hitOffset = (ball.y - (playerY + paddleH / 2)) / (paddleH / 2);
        ball.vx = Math.min(8.5, Math.abs(ball.vx) * 1.05);
        ball.vy = hitOffset * 4.8;
      }

      // Right bot paddle collision
      const bX = width - 18 - paddleW;
      if (
        ball.vx > 0 &&
        ball.x + ball.r >= bX &&
        ball.x - ball.r <= bX + paddleW &&
        ball.y >= botY &&
        ball.y <= botY + paddleH
      ) {
        const hitOffset = (ball.y - (botY + paddleH / 2)) / (paddleH / 2);
        ball.vx = -Math.min(8.5, Math.abs(ball.vx) * 1.05);
        ball.vy = hitOffset * 4.8;
      }

      // Score check
      if (ball.x < 0) {
        botScore++;
        resetBall(1);
      } else if (ball.x > width) {
        playerScore++;
        resetBall(-1);
      }

      // Draw court
      ctx.clearRect(0, 0, width, height);

      // Center dashed net
      ctx.save();
      ctx.strokeStyle = '#1e293b'; /* Center net line */
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(width / 2, 12);
      ctx.lineTo(width / 2, height - 12);
      ctx.stroke();
      ctx.restore();

      // Scoreboard text
      ctx.fillStyle = '#334155'; /* Retro court scoreboard numbers */
      ctx.font = '800 32px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(playerScore), width / 2 - 44, 44);
      ctx.fillText(String(botScore), width / 2 + 44, 44);

      // Player paddle (emerald)
      ctx.fillStyle = '#34d399'; /* Player paddle fill */
      ctx.beginPath();
      ctx.roundRect(pX, playerY, paddleW, paddleH, 5);
      ctx.fill();

      // Server bot paddle (amber)
      ctx.fillStyle = '#fbbf24'; /* Server bot paddle fill */
      ctx.beginPath();
      ctx.roundRect(bX, botY, paddleW, paddleH, 5);
      ctx.fill();

      // Ball
      ctx.fillStyle = '#ffffff'; /* Arcade ball fill */
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();

      this._raf = requestAnimationFrame(step);
    };

    this._raf = requestAnimationFrame(step);
    this._cleanup = () => {
      cancelAnimationFrame(this._raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }

  disconnectedCallback() {
    if (this._cleanup) this._cleanup();
  }
}

customElements.define('err-503-pong', Err503Pong);
