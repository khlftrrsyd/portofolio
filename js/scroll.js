/* ============================================================
   SCROLL.JS — Scroll Animations & Intersection Observer
   ============================================================ */

'use strict';

// ── Reveal on Scroll ──────────────────────────────────────
export function initRevealOnScroll() {
  const targets = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px',
  });

  targets.forEach(t => observer.observe(t));
}

// ── Skill Bars (animate width) ────────────────────────────
export function initSkillBars() {
  const bars = document.querySelectorAll('.skill-bar-fill');
  if (!bars.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        const target = fill.dataset.target || '0';
        setTimeout(() => {
          fill.style.width = target + '%';
        }, 100);
        observer.unobserve(fill);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(bar => observer.observe(bar));
}

// ── Active Nav Link on Scroll ─────────────────────────────
export function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.toggle('active', link.dataset.section === entry.target.id);
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
}

// ── Nav Scroll Effect ─────────────────────────────────────
export function initNavScroll() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

// ── Parallax on Hero Elements ─────────────────────────────
export function initParallax() {
  const heroOrb1 = document.querySelector('.hero-orb-1');
  const heroOrb2 = document.querySelector('.hero-orb-2');
  const heroVisual = document.querySelector('.hero-visual');

  if (!heroOrb1 && !heroOrb2) return;

  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    if (heroOrb1) heroOrb1.style.transform = `translateY(${sy * 0.15}px)`;
    if (heroOrb2) heroOrb2.style.transform = `translateY(${sy * -0.1}px)`;
    if (heroVisual) heroVisual.style.transform = `translateY(${sy * 0.08}px)`;
  }, { passive: true });
}

// ── Counter Animation ─────────────────────────────────────
export function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el     = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 1500;
        const start = performance.now();

        const tick = (now) => {
          const t = Math.min((now - start) / duration, 1);
          const ease = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.floor(ease * target) + suffix;
          if (t < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

// ── Radar Chart animate on scroll ────────────────────────
export function initRadarOnScroll(radarChart) {
  if (!radarChart) return;
  const el = document.getElementById('radar-chart');
  if (!el) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        radarChart.animateIn();
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.3 });

  observer.observe(el);
}

// ── Stagger children on scroll ────────────────────────────
export function initStaggerReveal() {
  const groups = document.querySelectorAll('[data-stagger]');
  if (!groups.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const children = entry.target.children;
        Array.from(children).forEach((child, i) => {
          setTimeout(() => {
            child.classList.add('revealed');
          }, i * 100);
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  groups.forEach(g => {
    Array.from(g.children).forEach(child => child.classList.add('reveal'));
    observer.observe(g);
  });
}

// ── Smooth Scroll for Nav Links ───────────────────────────
export function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}
