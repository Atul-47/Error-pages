import { BaseError } from '../base-error.js';

class Err401Dial extends BaseError {
  render() {
    const { title, message, homeHref, ctaText } = this.getProps({
      title: 'Operator Authentication Required',
      message: 'Rotate the finger holes clockwise to the metallic stop to dial 4-0-1, or sign in directly.',
      ctaText: 'Authenticate'
    });

    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #141210; /* Warm vintage Bakelite charcoal background */
          color: #fafaf9; /* Primary light text */
          font-family: system-ui, -apple-system, sans-serif;
          padding: 24px;
          box-sizing: border-box;
          user-select: none;
        }

        .wrapper {
          max-width: 520px;
          width: 100%;
          text-align: center;
        }

        .pin-display {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #1f1c18; /* Brass-trimmed display housing */
          border: 1px solid #443c32; /* Display housing border */
          padding: 8px 16px;
          border-radius: 12px;
          margin-bottom: 20px;
          font-family: ui-monospace, SFMono-Regular, monospace;
        }

        .pin-slot {
          width: 32px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          background: #12100e; /* Unsolved digit slot fill */
          border: 1px solid #574d40; /* Unsolved digit slot border */
          font-size: 16px;
          font-weight: 700;
          color: #a8a29e; /* Unsolved digit text */
          transition: all 0.25s ease;
        }

        .pin-slot.active {
          border-color: #f59e0b; /* Active target digit amber border */
          color: #fbbf24; /* Active target digit amber text */
          box-shadow: 0 0 14px rgba(245, 158, 11, 0.28);
        }

        .pin-slot.cracked {
          background: rgba(16, 185, 129, 0.16); /* Dialed digit emerald tint */
          border-color: #10b981; /* Dialed digit emerald border */
          color: #34d399; /* Dialed digit emerald text */
        }

        .rotary-stage {
          position: relative;
          width: 240px;
          height: 240px;
          margin: 0 auto 22px auto;
          touch-action: none;
        }

        svg.rotary-svg {
          width: 100%;
          height: 100%;
          filter: drop-shadow(0 18px 32px rgba(0, 0, 0, 0.7));
          overflow: visible;
        }

        #rotorWheel {
          transform-origin: 120px 120px;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
          cursor: grab;
        }

        #rotorWheel.dragging {
          transition: none;
          cursor: grabbing;
        }

        .hole-hit {
          cursor: grab;
        }
        .hole-hit:hover circle.rim {
          stroke: #fbbf24; /* Hover highlight on finger hole */
        }

        .status-text {
          font-family: ui-monospace, SFMono-Regular, monospace;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #fbbf24; /* Status prompt amber text */
          margin-bottom: 10px;
          text-transform: uppercase;
        }

        .status-text.unlocked {
          color: #34d399; /* Connected emerald status text */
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
          color: #a8a29e; /* Muted stone body copy */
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
          color: #141210; /* Primary CTA button text */
          border: 1px solid #f59e0b;
        }
        .primary:hover {
          background: #fbbf24; /* Primary CTA hover fill */
          border-color: #fbbf24;
        }

        .secondary {
          background: #1f1c18; /* Secondary button fill */
          color: #e7e5e4; /* Secondary button text */
          border: 1px solid #443c32; /* Secondary button border */
        }
        .secondary:hover {
          border-color: #78716c;
          background: #292520;
        }
      </style>

      <div class="wrapper">
        <div class="pin-display">
          <span class="pin-slot active" id="slot0">4</span>
          <span class="pin-slot" id="slot1">0</span>
          <span class="pin-slot" id="slot2">1</span>
        </div>

        <div class="rotary-stage" id="rotaryStage">
          <svg class="rotary-svg" viewBox="0 0 240 240" fill="none">
            <defs>
              <radialGradient id="bakeliteBase" cx="40%" cy="35%" r="70%">
                <stop offset="0%" stop-color="#292524" />
                <stop offset="100%" stop-color="#0c0a09" />
              </radialGradient>
              <linearGradient id="brassRim" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#fcd34d" />
                <stop offset="50%" stop-color="#d97706" />
                <stop offset="100%" stop-color="#92400e" />
              </linearGradient>
              <mask id="fingerHolesMask">
                <rect x="0" y="0" width="240" height="240" fill="white" />
                <g id="maskCutouts"></g>
              </mask>
            </defs>

            <!-- Outer Bakelite housing & brass bezel -->
            <circle cx="120" cy="120" r="114" fill="url(#bakeliteBase)" stroke="url(#brassRim)" stroke-width="4" />

            <!-- Stationary cream number plate underneath -->
            <circle cx="120" cy="120" r="98" fill="#faf5eb" /* Vintage cream number plate */ />
            <g id="stationaryNumbers"></g>

            <!-- Rotating perforated brass/smoked-acrylic finger wheel -->
            <g id="rotorWheel">
              <circle cx="120" cy="120" r="96" fill="rgba(28, 25, 23, 0.82)" /* Smoked rotor disc */ mask="url(#fingerHolesMask)" />
              <circle cx="120" cy="120" r="96" fill="none" stroke="#d97706" stroke-width="2" />
              <g id="holeRims"></g>

              <!-- Center vintage label card -->
              <circle cx="120" cy="120" r="42" fill="#faf5eb" stroke="#b45309" stroke-width="3" />
              <circle cx="120" cy="120" r="36" fill="none" stroke="#d6d3d1" stroke-width="1" />
              <text x="120" y="114" fill="#78716c" font-family="monospace" font-size="9" font-weight="700" text-anchor="middle">EXTENSION</text>
              <text id="centerCode" x="120" y="131" fill="#1c1917" font-family="monospace" font-size="16" font-weight="800" text-anchor="middle">401</text>
            </g>

            <!-- Fixed curved metallic finger stop at bottom-right (~38 deg) -->
            <path d="M 192 176 L 214 193 C 218 196 214 203 209 200 L 185 184 Z"
                  fill="url(#brassRim)" stroke="#1c1917" stroke-width="1.5" />
          </svg>
        </div>

        <div class="status-text" id="statusText">HTTP 401 // DIAL "4" CLOCKWISE TO STOP</div>
        <h1>${title}</h1>
        <p>${message}</p>

        <div class="actions">
          <a href="${homeHref}" class="primary">${ctaText}</a>
          <button type="button" class="secondary" id="stepBtn">Dial Next Digit</button>
        </div>
      </div>
    `;

    this.bindNavigation(shadow);
    this.initRotary(shadow);
  }

  initRotary(shadow) {
    if (this._cleanup) this._cleanup();

    const stage = shadow.getElementById('rotaryStage');
    const rotorWheel = shadow.getElementById('rotorWheel');
    const stationaryNumbers = shadow.getElementById('stationaryNumbers');
    const maskCutouts = shadow.getElementById('maskCutouts');
    const holeRims = shadow.getElementById('holeRims');
    const statusText = shadow.getElementById('statusText');
    const centerCode = shadow.getElementById('centerCode');
    const stepBtn = shadow.getElementById('stepBtn');
    const slots = Array.of(
      shadow.getElementById('slot0'),
      shadow.getElementById('slot1'),
      shadow.getElementById('slot2')
    );

    // Classic rotary layout: 1 at top-right (-60 deg) counter-clockwise around to 0 at bottom (165 deg)
    // Finger stop sits at +38 deg (bottom-right)
    const digits = Array.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 0);
    const stopAngle = 38;
    const holeRadius = 70;
    const fingerHoleR = 14;
    const holeMeta = [];

    let numSVG = '';
    let maskSVG = '';
    let rimSVG = '';

    digits.forEach((digit, idx) => {
      const restAngle = -58 - idx * 25; // degrees
      const rad = (restAngle * Math.PI) / 180;
      const hx = 120 + Math.cos(rad) * holeRadius;
      const hy = 120 + Math.sin(rad) * holeRadius;
      // How many clockwise degrees this hole must travel to reach the finger stop
      const travel = ((stopAngle - restAngle) % 360 + 360) % 360;
      holeMeta.push({ digit, restAngle, travel });

      numSVG += `<text x="${hx.toFixed(1)}" y="${(hy + 5).toFixed(1)}" fill="#1c1917" font-family="system-ui, sans-serif" font-size="15" font-weight="800" text-anchor="middle">${digit}</text>`;
      maskSVG += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="${fingerHoleR}" fill="black" />`;
      rimSVG += `<g class="hole-hit" data-digit="${digit}" data-travel="${travel}"><circle class="rim" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="${fingerHoleR}" fill="transparent" stroke="#a8a29e" stroke-width="2" /></g>`;
    });
    stationaryNumbers.innerHTML = numSVG;
    maskCutouts.innerHTML = maskSVG;
    holeRims.innerHTML = rimSVG;
    const secret = Array.of(4, 0, 1);

    let stepIndex = 0;
    let dragging = false;
    let activeHole = null;
    let startPointerAngle = 0;
    let currentRot = 0;
    let moved = false;

    const registerDigit = (digit) => {
      if (stepIndex >= secret.length) return;
      if (digit === secret.at(stepIndex)) {
        slots.at(stepIndex).classList.remove('active');
        slots.at(stepIndex).classList.add('cracked');
        stepIndex++;
        if (stepIndex < secret.length) {
          slots.at(stepIndex).classList.add('active');
          statusText.textContent = 'DIGIT ACCEPTED // NOW DIAL "' + secret.at(stepIndex) + '"';
        } else {
          statusText.textContent = 'LINE CONNECTED // EXTENSION 401 UNLOCKED';
          statusText.classList.add('unlocked');
          centerCode.textContent = 'OK';
          centerCode.setAttribute('fill', '#059669');
          stepBtn.textContent = 'Hang Up & Reset';
        }
      } else {
        statusText.textContent = 'WRONG DIGIT (' + digit + ') // NEED "' + secret.at(stepIndex) + '"';
      }
    };
    
    const springBack = (dialedDigit) => {
      rotorWheel.classList.remove('dragging');
      rotorWheel.style.transform = 'rotate(0deg)';
      currentRot = 0;
      if (dialedDigit !== null) {
        registerDigit(dialedDigit);
      }
    };
    
    const getPointerAngle = (e) => {
      const rect = stage.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const clientX = e.touches ? e.touches.item(0).clientX : e.clientX;
      const clientY = e.touches ? e.touches.item(0).clientY : e.clientY;
      return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
    };

    holeRims.querySelectorAll('.hole-hit').forEach((el) => {

      const startDrag = (e) => {
        if (stepIndex >= secret.length) return;
        dragging = true;
        moved = false;
        activeHole = {
          digit: Number(el.dataset.digit),
          maxTravel: Number(el.dataset.travel)
        };
        rotorWheel.classList.add('dragging');
        startPointerAngle = getPointerAngle(e);
      };
      el.addEventListener('mousedown', startDrag);
      el.addEventListener('touchstart', startDrag, { passive: true });
    });

    const onMove = (e) => {
      if (!dragging || !activeHole) return;
      moved = true;
      let delta = getPointerAngle(e) - startPointerAngle;
      while (delta < -180) delta += 360;
      while (delta > 180) delta -= 360;
      // Only allow clockwise rotation up to the finger stop
      currentRot = Math.max(0, Math.min(activeHole.maxTravel, delta));
      rotorWheel.style.transform = 'rotate(' + currentRot + 'deg)';
    };

    const onUp = () => {
      if (!dragging || !activeHole) return;
      const hole = activeHole;
      dragging = false;
      activeHole = null;
      if (!moved) {
        // Single click on a finger hole rotates it smoothly to the stop, then springs back
        rotorWheel.classList.remove('dragging');
        rotorWheel.style.transform = 'rotate(' + hole.maxTravel + 'deg)';
        setTimeout(() => springBack(hole.digit), 480);
      } else {
        // Count as dialed if dragged at least 80% of the way to the metallic stop
        const reachedStop = currentRot >= hole.maxTravel * 0.8;
        springBack(reachedStop ? hole.digit : null);
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
    
    stepBtn.addEventListener('click', () => {
      if (stepIndex >= secret.length) {
        stepIndex = 0;
        slots.forEach((s, i) => {
          s.classList.remove('cracked', 'active');
          if (i === 0) s.classList.add('active');
        });
        statusText.textContent = 'HTTP 401 // DIAL "4" CLOCKWISE TO STOP';
        statusText.classList.remove('unlocked');
        centerCode.textContent = '401';
        centerCode.setAttribute('fill', '#1c1917');
        stepBtn.textContent = 'Dial Next Digit';
        springBack(null);
      } else {
        const targetDigit = secret.at(stepIndex);
        const targetMeta = holeMeta.find((h) => h.digit === targetDigit);
        rotorWheel.classList.remove('dragging');
        rotorWheel.style.transform = 'rotate(' + targetMeta.travel + 'deg)';
        setTimeout(() => springBack(targetDigit), 500);
      }
    });

    this._cleanup = () => {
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

customElements.define('err-401-dial', Err401Dial);