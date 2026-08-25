/* ============================================================
   GATE.JS — Activation Gate Logic + Page Transition
   ============================================================ */

'use strict';

import { GateCanvas } from './canvas.js';
import { CustomCursor } from './cursor.js';

class Gate {
  constructor() {
    this.canvas    = null;
    this.cursor    = null;
    this.activated = false;
    this.progress  = 0;
    this.loadTimer = null;

    this.init();
  }

  init() {
    // Init canvas background
    this.canvas = new GateCanvas('gate-canvas');

    // Init custom cursor
    this.cursor = new CustomCursor('gate-cursor');

    // Init corners
    this.spawnCorners();

    // Floating data points
    this.spawnDataPoints();

    // Date/time display
    this.startClock();

    // Typing subtitle
    this.typeSubtitle();

    // Bind activation button
    const btn = document.getElementById('gate-enter-btn');
    if (btn) {
      btn.addEventListener('click', (e) => this.onActivate(e));

      // Cursor hover class
      btn.addEventListener('mouseenter', () => {
        document.getElementById('gate-cursor')?.classList.add('hovering');
      });
      btn.addEventListener('mouseleave', () => {
        document.getElementById('gate-cursor')?.classList.remove('hovering');
      });
    }

    // Gate cursor tracking
    document.addEventListener('mousemove', e => this.updateGateCursor(e));

    // Cursor hover on all interactables
    document.querySelectorAll('a, button, [data-hover]').forEach(el => {
      el.addEventListener('mouseenter', () =>
        document.getElementById('gate-cursor')?.classList.add('hovering'));
      el.addEventListener('mouseleave', () =>
        document.getElementById('gate-cursor')?.classList.remove('hovering'));
    });

    // Keyboard shortcut: Enter key
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !this.activated) this.onActivate(null);
    });
  }

  updateGateCursor(e) {
    const cursor = document.getElementById('gate-cursor');
    if (!cursor) return;
    const dot  = cursor.querySelector('.cursor-dot');
    const ring = cursor.querySelector('.cursor-ring');
    if (dot) { dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px'; }

    if (!this._ringPos) this._ringPos = { x: e.clientX, y: e.clientY };
    this._ringPos.x += (e.clientX - this._ringPos.x) * 0.15;
    this._ringPos.y += (e.clientY - this._ringPos.y) * 0.15;
    if (ring) {
      ring.style.left = this._ringPos.x + 'px';
      ring.style.top  = this._ringPos.y + 'px';
    }

    // Ripple on move (rare)
    if (Math.random() > 0.97) this.spawnMiniRipple(e.clientX, e.clientY);
  }

  spawnMiniRipple(x, y) {
    const el = document.createElement('div');
    el.style.cssText = `
      position:fixed; left:${x}px; top:${y}px;
      width:20px; height:20px; border-radius:50%;
      border:1px solid rgba(0,212,255,0.3);
      transform:translate(-50%,-50%) scale(0);
      pointer-events:none; z-index:9990;
      animation: rippleExpand 0.8s ease-out forwards;
    `;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  spawnCorners() {
    const corners = document.querySelector('.gate-corners');
    if (!corners) return;
    const br = document.createElement('div');
    br.className = 'corner-br';
    const bl = document.createElement('div');
    bl.className = 'corner-bl';
    corners.appendChild(br);
    corners.appendChild(bl);
  }

  spawnDataPoints() {
    const container = document.getElementById('gate-data-points');
    if (!container) return;

    const items = [
      '0xAE7F', '01001011', 'NULL', 'INIT', '∑Δ∇', '00FF', 'SYS',
      '64:F2', '∫dx', 'EOF', 'API', 'GET/', '⟨ψ|',
    ];

    items.forEach((text, i) => {
      const el = document.createElement('div');
      el.className = 'gate-data-point';
      el.textContent = text;
      el.style.setProperty('--float-dur', `${5 + Math.random() * 6}s`);
      el.style.setProperty('--float-delay', `${Math.random() * 4}s`);
      el.style.left = `${5 + Math.random() * 90}%`;
      el.style.top  = `${5 + Math.random() * 85}%`;
      container.appendChild(el);
    });
  }

  startClock() {
    const el = document.querySelector('.gate-status-text');
    if (!el) return;

    const update = () => {
      const now = new Date();
      const time = now.toTimeString().split(' ')[0];
      el.setAttribute('data-text', `SYSTEM READY · ${time} · STANDBY`);
    };

    update();
    setInterval(update, 1000);
  }

  typeSubtitle() {
    const el = document.querySelector('.gate-subtitle-text');
    if (!el) return;

    const phrases = [
      'ENTER THE MIND OF AN ANALYST',
      'KHALIFATUR RASYID // PORTFOLIO',
      'RESEARCH · ANALYZE · ENHANCE',
    ];

    let pi = 0, ci = 0, deleting = false;
    const cursor = document.querySelector('.typing-cursor');

    const tick = () => {
      const phrase = phrases[pi];

      if (!deleting) {
        el.textContent = phrase.slice(0, ci + 1);
        ci++;
        if (ci >= phrase.length) {
          deleting = true;
          setTimeout(tick, 2000);
          return;
        }
      } else {
        el.textContent = phrase.slice(0, ci - 1);
        ci--;
        if (ci <= 0) {
          deleting = false;
          pi = (pi + 1) % phrases.length;
        }
      }

      setTimeout(tick, deleting ? 40 : 80);
    };

    setTimeout(tick, 1800);
  }

  onActivate(e) {
    if (this.activated) return;
    this.activated = true;

    const btn = document.getElementById('gate-enter-btn');
    if (!btn) return;

    // Ripple on button
    if (e) {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'gate-btn-ripple';
      const size = Math.max(rect.width, rect.height) * 2;
      ripple.style.cssText = `
        width:${size}px; height:${size}px;
        left:${e.clientX - rect.left - size/2}px;
        top:${e.clientY - rect.top - size/2}px;
      `;
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 900);
    }

    // Change button state
    btn.classList.add('loading');
    btn.querySelector('.btn-text').textContent = 'INITIALIZING...';

    // Show loader
    const loader = document.getElementById('gate-loader');
    const loaderFill = document.getElementById('gate-loader-fill');
    const loaderStatus = document.getElementById('gate-loader-status');
    if (loader) loader.classList.add('visible');

    // Disable stats bar
    const stats = document.querySelector('.gate-stats-bar');
    if (stats) stats.style.opacity = '0';

    // Animate progress
    const messages = [
      'AUTHENTICATING NEURAL LINK...',
      'LOADING KNOWLEDGE MATRIX...',
      'COMPILING RESEARCH DATA...',
      'MAPPING SKILL TOPOLOGY...',
      'SYNCING PORTFOLIO ENGINE...',
      'READY.',
    ];

    let step = 0;
    const steps = messages.length;
    const stepSize = 100 / steps;

    const nextStep = () => {
      if (step >= steps) {
        // Transition to main page
        this.transitionOut();
        return;
      }

      if (loaderStatus) loaderStatus.textContent = messages[step];
      const targetPct = (step + 1) * stepSize;
      if (loaderFill) loaderFill.style.width = targetPct + '%';

      step++;
      const delay = step === steps ? 300 : 250 + Math.random() * 200;
      setTimeout(nextStep, delay);
    };

    setTimeout(nextStep, 300);
  }

  transitionOut() {
    const overlay = document.getElementById('gate-transition');
    if (!overlay) {
      window.location.href = 'main.html';
      return;
    }

    // Animate bars
    const bars = overlay.querySelectorAll('.gate-bar');
    bars.forEach((bar, i) => {
      bar.style.transformOrigin = 'bottom';
      bar.style.animation = `none`;
      setTimeout(() => {
        bar.style.transition = `transform 0.5s cubic-bezier(0.87, 0, 0.13, 1)`;
        bar.style.transform = 'scaleY(1)';
        // Different delays for wave effect
        bar.style.transitionDelay = `${i * 40}ms`;
      }, 50);
    });

    // Flash effect
    setTimeout(() => {
      const flash = document.createElement('div');
      flash.style.cssText = `
        position:fixed; inset:0; z-index:200;
        background:white; opacity:0.8;
        animation:fadeOut 0.3s ease forwards;
        pointer-events:none;
      `;
      document.body.appendChild(flash);
    }, 500);

    // Navigate
    setTimeout(() => {
      window.location.href = 'main.html';
    }, 1000);
  }
}

// Boot
document.addEventListener('DOMContentLoaded', () => {
  new Gate();
});
