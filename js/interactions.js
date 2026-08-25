/* ============================================================
   INTERACTIONS.JS — Additional UI Interactions
   ============================================================ */

'use strict';

// ── Typed Text Effect ─────────────────────────────────────
export class TypedText {
  constructor(el, phrases, opts = {}) {
    this.el     = el;
    this.phrases= phrases;
    this.speed  = opts.speed  || 80;
    this.delSpeed = opts.delSpeed || 40;
    this.wait   = opts.wait   || 2000;
    this.pi     = 0;
    this.ci     = 0;
    this.deleting = false;
    this.tick();
  }

  tick() {
    const phrase = this.phrases[this.pi];
    const current = this.deleting
      ? phrase.slice(0, this.ci - 1)
      : phrase.slice(0, this.ci + 1);

    if (this.el) this.el.textContent = current;

    if (!this.deleting) {
      this.ci++;
      if (this.ci > phrase.length) {
        this.deleting = true;
        setTimeout(() => this.tick(), this.wait);
        return;
      }
    } else {
      this.ci--;
      if (this.ci < 0) {
        this.deleting = false;
        this.pi = (this.pi + 1) % this.phrases.length;
      }
    }

    setTimeout(() => this.tick(), this.deleting ? this.delSpeed : this.speed);
  }
}

// ── Noise Background Click Ripple ─────────────────────────
export function initClickRipple() {
  document.addEventListener('click', e => {
    // Don't trigger on buttons/links
    if (e.target.closest('button, a, input, textarea')) return;

    const el = document.createElement('div');
    el.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top: ${e.clientY}px;
      width: 0; height: 0;
      border-radius: 50%;
      border: 2px solid rgba(0,212,255,0.4);
      transform: translate(-50%, -50%);
      pointer-events: none;
      z-index: 9990;
      animation: rippleExpand 1s ease-out forwards;
    `;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  });
}

// ── Mobile Nav Toggle ─────────────────────────────────────
export function initMobileNav() {
  const ham = document.querySelector('.nav-hamburger');
  const links = document.querySelector('.nav-links');
  if (!ham || !links) return;

  ham.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    ham.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on link click
  links.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      ham.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// ── Glitch Text Trigger on Hover ──────────────────────────
export function initGlitchHover() {
  const els = document.querySelectorAll('[data-glitch]');
  els.forEach(el => {
    el.addEventListener('mouseenter', () => {
      el.style.animation = 'glitchSkew 0.3s ease';
      setTimeout(() => { el.style.animation = ''; }, 300);
    });
  });
}

// ── Section Progress Indicator ────────────────────────────
export function initSectionProgress() {
  const progressEl = document.getElementById('scroll-progress');
  if (!progressEl) return;

  window.addEventListener('scroll', () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const progress = total > 0 ? (window.scrollY / total) * 100 : 0;
    progressEl.style.width = progress + '%';
  }, { passive: true });
}

// ── Text Scramble Effect ──────────────────────────────────
export class TextScramble {
  constructor(el) {
    this.el    = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#0123456789ABCDEFabcdef';
    this.update = this.update.bind(this);
  }

  setText(newText) {
    const old = this.el.innerText;
    const len = Math.max(old.length, newText.length);
    const promise = new Promise(resolve => this.resolve = resolve);
    this.queue = [];

    for (let i = 0; i < len; i++) {
      const from = old[i] || '';
      const to   = newText[i] || '';
      const start = Math.floor(Math.random() * 25);
      const end   = start + Math.floor(Math.random() * 25);
      this.queue.push({ from, to, start, end });
    }

    cancelAnimationFrame(this.frameId);
    this.frame = 0;
    this.update();
    return promise;
  }

  update() {
    let output = '';
    let complete = 0;

    for (let i = 0, n = this.queue.length; i < n; i++) {
      const { from, to, start, end } = this.queue[i];
      let char = this.queue[i].char;

      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.randomChar();
          this.queue[i].char = char;
        }
        output += `<span class="scramble-active">${char}</span>`;
      } else {
        output += from;
      }
    }

    this.el.innerHTML = output;

    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameId = requestAnimationFrame(this.update);
      this.frame++;
    }
  }

  randomChar() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

// ── Form Validation & Submit ──────────────────────────────
export function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const btn  = form.querySelector('.form-submit');
    const orig = btn.textContent;
    btn.textContent = 'SENDING...';
    btn.disabled = true;

    // Simulate send (replace with real endpoint)
    await new Promise(r => setTimeout(r, 1500));

    btn.textContent = '✓ TRANSMITTED';
    btn.style.background = 'rgba(0,245,212,0.2)';
    btn.style.color = '#00f5d4';
    btn.style.borderColor = 'rgba(0,245,212,0.4)';

    setTimeout(() => {
      btn.textContent = orig;
      btn.disabled = false;
      btn.style.background = '';
      btn.style.color = '';
      btn.style.borderColor = '';
      form.reset();
    }, 3000);
  });
}

// ── Back To Top ───────────────────────────────────────────
export function initBackToTop() {
  const btn = document.getElementById('back-top');
  if (!btn) return;
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ── Page Entrance Animation (main.html) ───────────────────
export function initPageEntrance() {
  // Check if coming from gate
  const fromGate = document.referrer.includes('index.html') || sessionStorage.getItem('fromGate');
  sessionStorage.setItem('fromGate', '1');

  const hero = document.querySelector('.hero');
  if (hero) {
    hero.style.opacity = '0';
    setTimeout(() => {
      hero.style.transition = 'opacity 0.8s ease';
      hero.style.opacity = '1';
    }, 100);
  }
}

// ── Dynamic Greeting ──────────────────────────────────────
// initGreeting removed — element no longer in DOM
export function initGreeting() { /* no-op */ }


// ── Glowing cursor trail on specific sections ─────────────────
export function initSectionCursorGlow() {
  const sections = document.querySelectorAll('.skills, .research, .projects');
  sections.forEach(sec => {
    sec.addEventListener('mousemove', e => {
      const rect = sec.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      sec.style.setProperty('--glow-x', x + 'px');
      sec.style.setProperty('--glow-y', y + 'px');
    });
  });
}

// ── Hero Flip Card ────────────────────────────────────
export function initFlipCard() {
  const card = document.getElementById('hero-flip-card');
  if (!card) return;

  let autoFlipTimer = null;

  function flip(force) {
    clearTimeout(autoFlipTimer);

    if (typeof force === 'boolean') {
      card.classList.toggle('flipped', force);
    } else {
      card.classList.toggle('flipped');
    }

    // Auto-flip back after 5 s if card is now flipped
    if (card.classList.contains('flipped')) {
      autoFlipTimer = setTimeout(() => flip(false), 5000);
    }
  }

  // Click: toggle flip
  // stopPropagation prevents cursor.js magnetic/glow handlers
  // from swallowing the event in certain setups
  card.addEventListener('click', e => {
    // If the user clicked the CTA link on the back, let it navigate
    // but still flip the card back so it looks intentional
    if (e.target.closest('.flip-back-cta')) {
      flip(false);
      return; // let the link navigate normally
    }
    e.stopPropagation();
    flip();
  });

  // Keyboard: Enter or Space
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flip();
    }
  });
}


// ── Scroll Indicator fade-out ───────────────────────────
export function initScrollIndicator() {
  const indicator = document.querySelector('.hero-scroll-indicator');
  if (!indicator) return;

  let hidden = false;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 80 && !hidden) {
      indicator.style.transition = 'opacity 0.4s ease';
      indicator.style.opacity = '0';
      indicator.style.pointerEvents = 'none';
      hidden = true;
    } else if (window.scrollY <= 80 && hidden) {
      indicator.style.opacity = '0.35';
      hidden = false;
    }
  }, { passive: true });
}
