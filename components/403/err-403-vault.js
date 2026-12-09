import { BaseError } from '../base-error.js';

class Err403Vault extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Vault Clearance Denied',
      message: 'This sector is sealed behind a Class-4 security bulkhead. Your credentials lack override authority.',
      ctaText: 'Return to Safety'
    });

    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #0c0d10; /* Heavy steel bunker background */
          color: #f4f4f5; /* Primary light text */
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
          box-sizing: border-box;
          user-select: none;
        }

        .container {
          max-width: 520px;
          width: 100%;
          text-align: center;
        }

        .vault-stage {
          position: relative;
          width: 240px;
          height: 240px;
          margin: 0 auto 22px auto;
          cursor: grab;
          touch-action: none;
        }

        .vault-stage:active {
          cursor: grabbing;
        }

        /* Shake animation when locked bolts jam */
        @keyframes vaultJam {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-7px) rotate(-1.5deg); }
          40% { transform: translateX(7px) rotate(1.5deg); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }

        .vault-stage.jammed {
          animation: vaultJam 0.38s cubic-bezier(0.36, 0.07, 0.19, 0.97);
        }

        svg.vault-svg {
          width: 100%;
          height: 100%;
          filter: drop-shadow(0 20px 36px rgba(0, 0, 0, 0.75));
          overflow: visible;
        }

        /* Rotating 3-spoke handwheel */
        #handwheel {
          transform-origin: 120px 120px;
          transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        }
        #handwheel.dragging {
          transition: none;
        }

        /* Sliding titanium locking bolts */
        .bolt {
          transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .status-bar {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          padding: 6px 14px;
          border-radius: 6px;
          background: rgba(245, 158, 11, 0.14); /* Standby amber badge tint */
          color: #fbbf24; /* Standby amber badge text */
          border: 1px solid rgba(245, 158, 11, 0.4); /* Standby amber badge border */
          margin-bottom: 14px;
          transition: all 0.25s ease;
        }

        .status-bar.denied {
          background: rgba(239, 68, 68, 0.18); /* Alarm red badge tint */
          color: #f87171; /* Alarm red badge text */
          border-color: rgba(239, 68, 68, 0.55); /* Alarm red badge border */
        }

        .led {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #f59e0b; /* Standby LED amber */
          box-shadow: 0 0 8px #f59e0b;
        }
        .status-bar.denied .led {
          background: #ef4444; /* Denied LED crimson */
          box-shadow: 0 0 10px #ef4444;
        }

        h1 {
          font-size: clamp(1.85rem, 4.5vw, 2.5rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          margin: 0 0 12px 0;
          color: #ffffff; /* Main headline */
        }

        p {
          font-size: 15px;
          line-height: 1.6;
          color: #a1a1aa; /* Muted zinc body copy */
          margin: 0 0 28px 0;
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
          background: #f59e0b; /* Primary CTA button fill */
          color: #0c0d10; /* Primary CTA button text */
          border: 1px solid #f59e0b;
        }
        .primary:hover {
          background: #fbbf24; /* Primary CTA hover fill */
          border-color: #fbbf24;
        }

        .secondary {
          background: #181a20; /* Secondary button fill */
          color: #e4e4e7; /* Secondary button text */
          border: 1px solid #2e323d; /* Secondary button border */
        }
        .secondary:hover {
          border-color: #71717a;
          background: #23262f;
        }
      </style>

      <div class="container">
        <div class="vault-stage" id="vaultStage" title="Drag or click to crank vault wheel">
          <svg class="vault-svg" viewBox="0 0 240 240" fill="none">
            <defs>
              <radialGradient id="steelBody" cx="38%" cy="32%" r="70%">
                <stop offset="0%" stop-color="#3f3f46" />
                <stop offset="60%" stop-color="#27272a" />
                <stop offset="100%" stop-color="#18181b" />
              </radialGradient>
              <linearGradient id="boltGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#e4e4e7" />
                <stop offset="100%" stop-color="#71717a" />
              </linearGradient>
            </defs>

            <!-- Outer armored bulkhead frame -->
            <circle cx="120" cy="120" r="112" fill="#141519" stroke="#3f3f46" stroke-width="3" />

            <!-- 4 Heavy Locking Bolts (extended into frame) -->
            <rect id="boltTop"    class="bolt" x="108" y="4"   width="24" height="28" rx="4" fill="url(#boltGrad)" />
            <rect id="boltBottom" class="bolt" x="108" y="208" width="24" height="28" rx="4" fill="url(#boltGrad)" />
            <rect id="boltLeft"   class="bolt" x="4"   y="108" width="28" height="24" rx="4" fill="url(#boltGrad)" />
            <rect id="boltRight"  class="bolt" x="208" y="108" width="28" height="24" rx="4" fill="url(#boltGrad)" />

            <!-- Main Vault Door Disc -->
            <circle cx="120" cy="120" r="94" fill="url(#steelBody)" stroke="#52525b" stroke-width="2.5" />
            <circle cx="120" cy="120" r="78" fill="none" stroke="#18181b" stroke-width="2" />

            <!-- Perimeter Rivets -->
            <g id="rivets"></g>

            <!-- Rotating 3-Spoke Ship-Style Handwheel -->
            <g id="handwheel">
              <!-- Outer wheel rim -->
              <circle cx="120" cy="120" r="54" fill="none" stroke="#d4d4d8" stroke-width="8" />
              <circle cx="120" cy="120" r="54" fill="none" stroke="#71717a" stroke-width="2" />

              <!-- 3 Heavy Spokes -->
              <line x1="120" y1="120" x2="120" y2="66"  stroke="#a1a1aa" stroke-width="7" stroke-linecap="round" />
              <line x1="120" y1="120" x2="167" y2="147" stroke="#a1a1aa" stroke-width="7" stroke-linecap="round" />
              <line x1="120" y1="120" x2="73"  y2="147" stroke="#a1a1aa" stroke-width="7" stroke-linecap="round" />

              <!-- Grip Knobs on Rim -->
              <circle cx="120" cy="66"  r="6.5" fill="#f59e0b" stroke="#18181b" stroke-width="2" />
              <circle cx="167" cy="147" r="6.5" fill="#f59e0b" stroke="#18181b" stroke-width="2" />
              <circle cx="73"  cy="147" r="6.5" fill="#f59e0b" stroke="#18181b" stroke-width="2" />

              <!-- Center Hub Cap -->
              <circle cx="120" cy="120" r="22" fill="#27272a" stroke="#d4d4d8" stroke-width="3" />
              <circle cx="120" cy="120" r="10" fill="#18181b" stroke="#f59e0b" stroke-width="2" />
            </g>
          </svg>
        </div>

        <div class="status-bar" id="statusBar">
          <span class="led"></span>
          <span id="statusText">HTTP 403 // BOLTS ENGAGED — CRANK WHEEL</span>
        </div>

        <h1>${title}</h1>
        <p>${message}</p>

        <div class="actions">
          <a href="${homeHref}" class="primary">${ctaText}</a>
          <button type="button" class="secondary" id="crankBtn">Attempt Override</button>
        </div>
      </div>
    `;

    this.bindNavigation(shadow);
    this.initVault(shadow);
  }

  initVault(shadow) {
    if (this._cleanup) this._cleanup();

    const stage = shadow.getElementById('vaultStage');
    const wheel = shadow.getElementById('handwheel');
    const rivets = shadow.getElementById('rivets');
    const statusBar = shadow.getElementById('statusBar');
    const statusText = shadow.getElementById('statusText');
    const crankBtn = shadow.getElementById('crankBtn');

    const boltTop = shadow.getElementById('boltTop');
    const boltBottom = shadow.getElementById('boltBottom');
    const boltLeft = shadow.getElementById('boltLeft');
    const boltRight = shadow.getElementById('boltRight');

    // Place 12 steel rivets around the door bezel
    let rivetMarkup = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rx = 120 + Math.cos(a) * 86;
      const ry = 120 + Math.sin(a) * 86;
      rivetMarkup += `<circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="2.5" fill="#71717a" />`;
    }
    rivets.innerHTML = rivetMarkup;

    let currentAngle = 0;
    let dragging = false;
    let startPointerAngle = 0;
    let moved = false;

    const setBolts = (pullRatio) => {
      // pullRatio: 0 = locked outward, 1 = partially retracted inward
      const offset = Math.max(0, Math.min(1, pullRatio)) * 11;
      boltTop.style.transform = 'translateY(' + offset + 'px)';
      boltBottom.style.transform = 'translateY(' + (-offset) + 'px)';
      boltLeft.style.transform = 'translateX(' + offset + 'px)';
      boltRight.style.transform = 'translateX(' + (-offset) + 'px)';
    };

    const triggerDenial = () => {
      // Snap wheel back and slam bolts outward
      currentAngle = 0;
      wheel.classList.remove('dragging');
      wheel.style.transform = 'rotate(0deg)';
      setBolts(0);

      statusBar.classList.add('denied');
      statusText.textContent = 'ACCESS DENIED // CLEARANCE LEVEL 403';

      stage.classList.remove('jammed');
      void stage.offsetWidth; // Restart shake animation
      stage.classList.add('jammed');

      clearTimeout(this._resetTimer);
      this._resetTimer = setTimeout(() => {
        statusBar.classList.remove('denied');
        statusText.textContent = 'HTTP 403 // BOLTS ENGAGED — CRANK WHEEL';
      }, 2000);
    };

    const getAngle = (e) => {
      const rect = stage.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const clientX = e.touches ? e.touches.item(0).clientX : e.clientX;
      const clientY = e.touches ? e.touches.item(0).clientY : e.clientY;
      return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
    };

    const onDown = (e) => {
      dragging = true;
      moved = false;
      wheel.classList.add('dragging');
      startPointerAngle = getAngle(e) - currentAngle;
    };

    const onMove = (e) => {
      if (!dragging) return;
      moved = true;
      // Clamp rotation to +/- 140 deg so bolts visibly strain against the lock
      const raw = getAngle(e) - startPointerAngle;
      currentAngle = Math.max(-140, Math.min(140, raw));
      wheel.style.transform = 'rotate(' + currentAngle + 'deg)';
      setBolts(Math.abs(currentAngle) / 140);
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      if (!moved) {
        // Quick click spins the wheel 120deg first, then slams shut
        wheel.classList.remove('dragging');
        wheel.style.transform = 'rotate(120deg)';
        setBolts(0.85);
        setTimeout(triggerDenial, 360);
      } else {
        triggerDenial();
      }
    };

    crankBtn.addEventListener('click', () => {
      wheel.classList.remove('dragging');
      wheel.style.transform = 'rotate(135deg)';
      setBolts(0.9);
      setTimeout(triggerDenial, 380);
    });

    stage.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    stage.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);

    this._cleanup = () => {
      clearTimeout(this._resetTimer);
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

customElements.define('err-403-vault', Err403Vault);
