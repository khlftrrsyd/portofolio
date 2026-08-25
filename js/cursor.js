/* ============================================================
   CURSOR.JS — Custom Cursor + Click/Drag Effects
   ============================================================ */

'use strict';

export class CustomCursor {
  constructor(cursorId = 'cursor') {
    this.el = document.getElementById(cursorId);
    if (!this.el) return;

    this.dot  = this.el.querySelector('.cursor-dot');
    this.ring = this.el.querySelector('.cursor-ring');

    this.pos  = { x: -100, y: -100 };
    this.ring_pos = { x: -100, y: -100 };
    this.isHovering = false;
    this.isClicking = false;
    this.trailParticles = [];
    this.isDragging = false;
    this.dragStart = null;
    this.lastMousePos = { x: 0, y: 0 };
    this.velocity = { x: 0, y: 0 };

    this.bind();
    this.animate();
  }

  bind() {
    // Mouse move
    document.addEventListener('mousemove', e => {
      this.velocity.x = e.clientX - this.pos.x;
      this.velocity.y = e.clientY - this.pos.y;
      this.pos.x = e.clientX;
      this.pos.y = e.clientY;
      this.lastMousePos = { x: e.clientX, y: e.clientY };

      if (this.isDragging) this.spawnTrail(e.clientX, e.clientY);
    });

    // Hover detection
    const hoverTargets = 'a, button, [data-hover], .card, .project-card, .skill-hex, .social-link, .nav-link';
    document.addEventListener('mouseover', e => {
      if (e.target.closest(hoverTargets)) {
        this.isHovering = true;
        this.el.classList.add('hovering');
      }
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(hoverTargets)) {
        this.isHovering = false;
        this.el.classList.remove('hovering');
      }
    });

    // Click effect
    document.addEventListener('mousedown', e => {
      this.isClicking = true;
      this.isDragging = true;
      this.dragStart = { x: e.clientX, y: e.clientY };
      this.el.classList.add('clicking');
      this.spawnBurst(e.clientX, e.clientY);
    });

    document.addEventListener('mouseup', () => {
      this.isClicking = false;
      this.isDragging = false;
      this.el.classList.remove('clicking');
    });

    // Hide on leave
    document.addEventListener('mouseleave', () => {
      this.el.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      this.el.style.opacity = '1';
    });
  }

  animate() {
    // Smooth ring follow
    this.ring_pos.x += (this.pos.x - this.ring_pos.x) * 0.15;
    this.ring_pos.y += (this.pos.y - this.ring_pos.y) * 0.15;

    if (this.dot) {
      this.dot.style.left = this.pos.x + 'px';
      this.dot.style.top  = this.pos.y + 'px';
    }
    if (this.ring) {
      this.ring.style.left = this.ring_pos.x + 'px';
      this.ring.style.top  = this.ring_pos.y + 'px';
    }

    // Update trail particles
    this.trailParticles = this.trailParticles.filter(p => {
      p.life -= 0.04;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.95;
      p.vy *= 0.95;
      p.el.style.opacity = p.life;
      p.el.style.left = p.x + 'px';
      p.el.style.top  = p.y + 'px';
      p.el.style.transform = `translate(-50%, -50%) scale(${p.life})`;
      if (p.life <= 0) {
        p.el.remove();
        return false;
      }
      return true;
    });

    requestAnimationFrame(() => this.animate());
  }

  spawnBurst(x, y) {
    const count = 10;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = Math.random() * 4 + 2;
      const size  = Math.random() * 5 + 2;
      const colors = ['#00d4ff', '#0f6fff', '#00f5d4', '#4d9fff'];
      const color  = colors[Math.floor(Math.random() * colors.length)];

      const el = document.createElement('div');
      el.style.cssText = `
        position: fixed;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: ${color};
        pointer-events: none;
        z-index: 9997;
        box-shadow: 0 0 ${size * 2}px ${color};
        transition: none;
      `;
      document.body.appendChild(el);

      this.trailParticles.push({
        el,
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
      });
    }
  }

  spawnTrail(x, y) {
    if (Math.random() > 0.4) return;
    const el = document.createElement('div');
    const size = Math.random() * 4 + 2;
    const color = Math.random() > 0.5 ? 'rgba(0,212,255,0.6)' : 'rgba(15,111,255,0.4)';

    el.style.cssText = `
      position: fixed;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: ${color};
      pointer-events: none;
      z-index: 9996;
      transition: none;
    `;
    document.body.appendChild(el);

    const angle = Math.random() * Math.PI * 2;
    this.trailParticles.push({
      el,
      x, y,
      vx: Math.cos(angle) * 0.5 + (Math.random() - 0.5) * 1,
      vy: Math.cos(angle) * 0.5 + (Math.random() - 0.5) * 1,
      life: 0.8,
    });
  }
}

// ── Magnetic Button Effect ─────────────────────────────────
export function initMagneticButtons() {
  const buttons = document.querySelectorAll('.btn, .gate-btn, .magnetic-wrap');

  buttons.forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const maxMove = 10;
      const mx = (dx / rect.width) * maxMove;
      const my = (dy / rect.height) * maxMove;
      btn.style.transform = `translate(${mx}px, ${my}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

// ── Card Mouse Glow Tracker ────────────────────────────────
export function initCardGlow() {
  const cards = document.querySelectorAll('.card, .project-card, .research-area-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
    });
  });
}

// ── Tilt Effect on Cards ───────────────────────────────────
export function initTiltCards() {
  const cards = document.querySelectorAll('.project-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const maxTilt = 8;
      const rx = (dy / (rect.height / 2)) * maxTilt;
      const ry = -(dx / (rect.width / 2)) * maxTilt;
      card.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}
