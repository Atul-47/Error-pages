import { BaseError } from '../base-error.js';

class Err500Wires extends BaseError {
    render() {
        const { title, message, homeHref, ctaText } = this.getProps({
            title: 'Server Circuit Severed',
            message: 'A broken internal connection interrupted data flow. Drag the loose cables to their matching ports or return home.',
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
          background: #0c0f14; /* Dark server chassis background */
          color: #f8fafc; /* Primary light text */
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
          box-sizing: border-box;
          user-select: none;
        }
        
        .rack {
          max-width: 620px;
          width: 100%;
          text-align: center;
        }
        
        .status-pill {
          display: inline-block;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(244, 63, 94, 0.14); /* Fault badge tint */
          color: #fb7185; /* Fault badge text */
          border: 1px solid rgba(244, 63, 94, 0.4); /* Fault badge border */
          margin-bottom: 16px;
          transition: all 0.3s ease;
        }
        
        .status-pill.online {
          background: rgba(16, 185, 129, 0.14); /* Online badge tint */
          color: #34d399; /* Online badge text */
          border-color: rgba(16, 185, 129, 0.4); /* Online badge border */
        }
        
        canvas {
          display: block;
          width: 100%;
          height: 240px;
          background: #141923; /* Patch panel board background */
          border: 1px solid #263042; /* Patch panel border */
          border-radius: 16px;
          margin-bottom: 24px;
          cursor: grab;
          touch-action: none;
        }
        
        canvas:active {
          cursor: grabbing;
        }
        
        h1 {
          font-size: clamp(1.8rem, 4.5vw, 2.5rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          margin: 0 0 10px 0;
          color: #ffffff; /* Headline color */
        }
        
        p {
          font-size: 15px;
          line-height: 1.6;
          color: #94a3b8; /* Muted body description */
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
          border-radius: 10px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .primary {
          background: #f43f5e; /* Primary CTA button fill */
          color: #ffffff; /* Primary CTA button text */
          border: 1px solid #f43f5e;
        }
        .primary:hover {
          background: #e11d48; /* Primary CTA hover fill */
          border-color: #e11d48;
        }
        
        .secondary {
          background: #1e2533; /* Secondary button fill */
          color: #e2e8f0; /* Secondary button text */
          border: 1px solid #334155; /* Secondary button border */
        }
        .secondary:hover {
          border-color: #64748b;
          background: #283244;
        }
      </style>
        
      <div class="rack">
        <div class="status-pill" id="statusPill">HTTP 500 // 3 CABLES DISCONNECTED</div>
        <canvas id="wireCanvas"></canvas>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="actions">
          <a href="${homeHref}" class="primary">${ctaText}</a>
          <button type="button" class="secondary" id="patchBtn">Auto-Patch Cables</button>
        </div>
      </div>
    `;
        
        this.bindNavigation(shadow);
        this.initWires(shadow);
    }
    
    initWires(shadow) {
        if (this._cleanup) this._cleanup();
        
        const canvas = shadow.getElementById('wireCanvas');
        const ctx = canvas.getContext('2d');
        const statusPill = shadow.getElementById('statusPill');
        const patchBtn = shadow.getElementById('patchBtn');
        
        const dpr = window.devicePixelRatio || 1;
        let width = 600;
        let height = 240;
        
        const wires = [
            { id: 'PWR', color: '#f43f5e', /* Red power cable */ yRatio: 0.24, plugX: 0, plugY: 0, connected: false },
            { id: 'NET', color: '#38bdf8', /* Cyan network cable */ yRatio: 0.50, plugX: 0, plugY: 0, connected: false },
            { id: 'SYS', color: '#fbbf24', /* Amber system cable */ yRatio: 0.76, plugX: 0, plugY: 0, connected: false }
        ];
        
        const sparks = [];
        
        const resetLoosePositions = () => {
            wires.forEach((w, i) => {
                const y = height * w.yRatio;
                if (w.connected) {
                    w.plugX = width - 54;
                    w.plugY = y;
                } else {
                    w.plugX = width * 0.34 + (i % 2) * 28;
                    w.plugY = y + (i === 1 ? 16 : -10);
                }
            });
        };
        
        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            width = rect.width || 600;
            height = rect.height || 240;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            resetLoosePositions();
        };
        
        resize();
        window.addEventListener('resize', resize);
        
        let dragging = null;
        
        const getPos = (e) => {
            const rect = canvas.getBoundingClientRect();
            const clientX = e.touches ? e.touches.item(0).clientX : e.clientX;
            const clientY = e.touches ? e.touches.item(0).clientY : e.clientY;
            return { x: clientX - rect.left, y: clientY - rect.top };
        };
        
        const updateStatus = () => {
            const remaining = wires.filter((w) => !w.connected).length;
            if (remaining === 0) {
                statusPill.textContent = '200 OK // ALL CIRCUITS RESTORED';
                statusPill.classList.add('online');
                patchBtn.textContent = 'Sever Cables';
            } else {
                statusPill.textContent = `HTTP 500 // ${remaining} CABLE${remaining > 1 ? 'S' : ''} DISCONNECTED`;
                statusPill.classList.remove('online');
                patchBtn.textContent = 'Auto-Patch Cables';
            }
        };
        
        const onDown = (e) => {
            const pos = getPos(e);
            for (let i = wires.length - 1; i >= 0; i--) {
                const w = wires.at(i);
                if (!w.connected && Math.hypot(pos.x - w.plugX, pos.y - w.plugY) < 24) {
                    dragging = w;
                    break;
                }
            }
        };
        
        const onMove = (e) => {
            if (!dragging) return;
            const pos = getPos(e);
            dragging.plugX = Math.max(65, Math.min(width - 42, pos.x));
            dragging.plugY = Math.max(20, Math.min(height - 20, pos.y));
        };
        
        const onUp = () => {
            if (!dragging) return;
            const targetX = width - 54;
            const targetY = height * dragging.yRatio;
            if (Math.hypot(dragging.plugX - targetX, dragging.plugY - targetY) < 28) {
                dragging.plugX = targetX;
                dragging.plugY = targetY;
                dragging.connected = true;
                updateStatus();
            }
            dragging = null;
        };
        
        canvas.addEventListener('mousedown', onDown);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        canvas.addEventListener('touchstart', onDown, { passive: true });
        window.addEventListener('touchmove', onMove, { passive: true });
        window.addEventListener('touchend', onUp);
        
        patchBtn.addEventListener('click', () => {
            const allConnected = wires.every((w) => w.connected);
            wires.forEach((w) => {
                w.connected = !allConnected;
            });
            resetLoosePositions();
            updateStatus();
        });
        
        const step = () => {
            ctx.clearRect(0, 0, width, height);
            
            // Left & right server terminal rails
            ctx.fillStyle = '#1e2533'; /* Terminal rail fill */
            ctx.fillRect(0, 0, 54, height);
            ctx.fillRect(width - 54, 0, 54, height);
            
            wires.forEach((w) => {
                const startX = 54;
                const startY = height * w.yRatio;
                const endX = width - 54;
                const endY = startY;
                
                // Right-side destination socket
                ctx.save();
                ctx.strokeStyle = w.color;
                ctx.lineWidth = 2.5;
                ctx.fillStyle = w.connected ? w.color : '#0c0f14'; /* Socket interior fill */
                ctx.beginPath();
                ctx.arc(endX, endY, 11, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                
                ctx.fillStyle = '#94a3b8'; /* Port label text */
                ctx.font = '700 10px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(w.id, endX + 26, endY + 4);
                ctx.fillText(w.id, 26, startY + 4);
                ctx.restore();
                
                // Bezier cable curve from left port to draggable plug
                ctx.save();
                ctx.strokeStyle = w.color;
                ctx.lineWidth = 6;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(startX, startY);
                const sag = w.connected ? 0 : 34;
                const cp1x = startX + (w.plugX - startX) * 0.45;
                const cp2x = startX + (w.plugX - startX) * 0.65;
                ctx.bezierCurveTo(cp1x, startY + sag, cp2x, w.plugY + sag, w.plugX, w.plugY);
                ctx.stroke();
                ctx.restore();
                
                // Draggable plug head
                ctx.save();
                ctx.fillStyle = '#f8fafc'; /* Plug connector housing */
                ctx.strokeStyle = w.color;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(w.plugX, w.plugY, 10, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
                
                // Emit live electric sparks from unconnected loose plugs
                if (!w.connected && Math.random() < 0.16) {
                    sparks.push({
                        x: w.plugX,
                        y: w.plugY,
                        vx: (Math.random() - 0.5) * 4,
                        vy: -1 - Math.random() * 2.5,
                        color: w.color,
                        life: 1
                    });
                }
            });
            // Draw electric sparks
            for (let i = sparks.length - 1; i >= 0; i--) {
                const s = sparks.at(i);
                s.x += s.vx;
                s.y += s.vy;
                s.vy += 0.15;
                s.life -= 0.05;
                if (s.life <= 0) {
                    sparks.splice(i, 1);
                    continue;
                }
                ctx.globalAlpha = s.life;
                ctx.fillStyle = s.color;
                ctx.beginPath();
                ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
            }
            this._raf = requestAnimationFrame(step);
        };
        this._raf = requestAnimationFrame(step);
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
customElements.define('err-500-wires', Err500Wires);