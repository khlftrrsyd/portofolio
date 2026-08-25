/* ============================================================
   CANVAS.JS — Particle / Matrix Canvas Effects
   ============================================================ */

'use strict';

// ── Gate Canvas: Matrix Rain + Particle Field ──────────────
class GateCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.W = 0;
    this.H = 0;
    this.drops = [];
    this.particles = [];
    this.matrixChars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF<>{}[]|/\\';
    this.fontSize = 14;
    this.animId = null;
    this.init();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.W = this.canvas.width = window.innerWidth;
    this.H = this.canvas.height = window.innerHeight;
    this.initDrops();
  }

  initDrops() {
    const cols = Math.floor(this.W / this.fontSize);
    this.drops = Array.from({ length: cols }, () => Math.floor(Math.random() * -100));
  }

  initParticles() {
    this.particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * this.W,
      y: Math.random() * this.H,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 2 + 0.5,
      alpha: Math.random() * 0.5 + 0.1,
      color: Math.random() > 0.6 ? '#c9a96e' : '#2d6fff',
    }));
  }

  init() {
    this.resize();
    this.initParticles();
    this.animate();
  }

  drawMatrix() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(3, 7, 15, 0.06)';
    ctx.fillRect(0, 0, this.W, this.H);

    ctx.font = `${this.fontSize}px 'JetBrains Mono', monospace`;

    this.drops.forEach((y, i) => {
      const char = this.matrixChars[Math.floor(Math.random() * this.matrixChars.length)];
      const x = i * this.fontSize;

      // Leading char — bright cyan
      const brightness = Math.random();
      if (brightness > 0.95) {
        ctx.fillStyle = '#ffffff';
      } else if (brightness > 0.7) {
        ctx.fillStyle = `rgba(201, 169, 110, ${0.35 + brightness * 0.4})`;
      } else {
        ctx.fillStyle = `rgba(45, 111, 255, ${0.08 + brightness * 0.25})`;
      }

      ctx.fillText(char, x, y * this.fontSize);

      if (y * this.fontSize > this.H && Math.random() > 0.975) {
        this.drops[i] = 0;
      }
      this.drops[i]++;
    });
  }

  drawParticles() {
    const ctx = this.ctx;
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = this.W;
      if (p.x > this.W) p.x = 0;
      if (p.y < 0) p.y = this.H;
      if (p.y > this.H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  animate() {
    this.drawMatrix();
    this.drawParticles();
    this.animId = requestAnimationFrame(() => this.animate());
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
  }
}

// ── Main Canvas: Flowing Particle Network ──────────────────
class MainCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.W = 0;
    this.H = 0;
    this.particles = [];
    this.mouse = { x: -999, y: -999 };
    this.animId = null;
    this.MAX_DIST = 130;
    this.PARTICLE_COUNT = 70;
    this.init();

    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', e => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
  }

  resize() {
    this.W = this.canvas.width = window.innerWidth;
    this.H = this.canvas.height = window.innerHeight;
    this.initParticles();
  }

  initParticles() {
    this.particles = Array.from({ length: this.PARTICLE_COUNT }, () => ({
      x: Math.random() * this.W,
      y: Math.random() * this.H,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      r: Math.random() * 2 + 1,
      alpha: Math.random() * 0.4 + 0.1,
    }));
  }

  init() {
    this.resize();
    this.animate();
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);

    // Update & draw particles
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > this.W) p.vx *= -1;
      if (p.y < 0 || p.y > this.H) p.vy *= -1;

      // Mouse repulsion
      const dx = p.x - this.mouse.x;
      const dy = p.y - this.mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        p.x += (dx / dist) * 1.5;
        p.y += (dy / dist) * 1.5;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201, 169, 110, ${p.alpha})`;
      ctx.fill();
    });

    // Draw connections
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i];
        const b = this.particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < this.MAX_DIST) {
          const alpha = (1 - dist / this.MAX_DIST) * 0.15;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(45, 111, 255, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  animate() {
    this.draw();
    this.animId = requestAnimationFrame(() => this.animate());
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
  }
}

// ── Radar Chart Canvas ────────────────────────────────────
class RadarChart {
  constructor(canvasId, data) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.data = data;
    this.size = this.canvas.width;
    this.cx = this.size / 2;
    this.cy = this.size / 2;
    this.r = this.size * 0.35;
    this.angle = 0;
    this.animId = null;
    this.draw();
  }

  getPoint(i, total, radius, offsetAngle = 0) {
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2 + offsetAngle;
    return {
      x: this.cx + radius * Math.cos(angle),
      y: this.cy + radius * Math.sin(angle),
    };
  }

  draw() {
    const ctx = this.ctx;
    const n = this.data.length;
    const levels = 5;

    ctx.clearRect(0, 0, this.size, this.size);

    // Background rings
    for (let l = 1; l <= levels; l++) {
      const rad = (this.r * l) / levels;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const p = this.getPoint(i, n, rad);
        i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(30, 127, 255, ${0.08 + l * 0.04})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Spokes
    for (let i = 0; i < n; i++) {
      const p = this.getPoint(i, n, this.r);
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = 'rgba(30, 127, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Data polygon
    ctx.beginPath();
    this.data.forEach((d, i) => {
      const p = this.getPoint(i, n, this.r * d.value);
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(201, 169, 110, 0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 169, 110, 0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Data points
    this.data.forEach((d, i) => {
      const p = this.getPoint(i, n, this.r * d.value);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#c9a96e';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Labels
    ctx.font = "11px 'JetBrains Mono', monospace";
    ctx.fillStyle = 'rgba(240, 246, 255, 0.65)';
    ctx.textAlign = 'center';
    this.data.forEach((d, i) => {
      const p = this.getPoint(i, n, this.r * 1.22);
      ctx.fillText(d.label, p.x, p.y + 4);
    });
  }

  animateIn(duration = 1200) {
    const start = performance.now();
    const animate = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

      const ctx = this.ctx;
      const n = this.data.length;
      const levels = 5;

      ctx.clearRect(0, 0, this.size, this.size);

      // BG rings
      for (let l = 1; l <= levels; l++) {
        const rad = (this.r * l) / levels;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const p = this.getPoint(i, n, rad);
          i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(30, 127, 255, ${0.08 + l * 0.04})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Spokes
      for (let i = 0; i < n; i++) {
        const p = this.getPoint(i, n, this.r);
        ctx.beginPath();
        ctx.moveTo(this.cx, this.cy);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = 'rgba(30, 127, 255, 0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Animated polygon
      ctx.beginPath();
      this.data.forEach((d, i) => {
        const p = this.getPoint(i, n, this.r * d.value * ease);
        i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fillStyle = `rgba(201, 169, 110, ${0.12 * ease})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(201, 169, 110, ${0.75 * ease})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Points
      this.data.forEach((d, i) => {
        const p = this.getPoint(i, n, this.r * d.value * ease);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4 * ease, 0, Math.PI * 2);
        ctx.fillStyle = '#c9a96e';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Labels
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.fillStyle = `rgba(240, 246, 255, ${0.65 * ease})`;
      ctx.textAlign = 'center';
      this.data.forEach((d, i) => {
        const p = this.getPoint(i, n, this.r * 1.22);
        ctx.fillText(d.label, p.x, p.y + 4);
      });

      if (t < 1) this.animId = requestAnimationFrame(animate);
    };
    this.animId = requestAnimationFrame(animate);
  }
}

export { GateCanvas, MainCanvas, RadarChart };
