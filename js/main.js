/* ============================================================
   MAIN.JS — Portfolio Initializer (main.html)
   ============================================================ */

'use strict';

import { MainCanvas, RadarChart } from './canvas.js';
import { CustomCursor, initMagneticButtons, initCardGlow, initTiltCards } from './cursor.js';
import {
  initRevealOnScroll,
  initSkillBars,
  initActiveNav,
  initNavScroll,
  initParallax,
  initCounters,
  initRadarOnScroll,
  initStaggerReveal,
  initSmoothScroll,
} from './scroll.js';
import {
  TypedText,
  initClickRipple,
  initMobileNav,
  initGlitchHover,
  initSectionProgress,
  initContactForm,
  initBackToTop,
  initPageEntrance,
  initGreeting,
  initSectionCursorGlow,
  initFlipCard,
  initScrollIndicator,
} from './interactions.js';

// ── Radar Data ─────────────────────────────────────────────
const radarData = [
  { label: 'Research', value: 0.95 },
  { label: 'Analysis', value: 0.92 },
  { label: 'Critical\nProof-read', value: 0.90 },
  { label: 'Enhance', value: 0.95 },
  { label: 'Writing', value: 0.82 },
  { label: 'Data Viz', value: 0.75 },
];

// ── Typed Phrases ──────────────────────────────────────────
const typedPhrases = [
  'Research Enthusiast!',
  'Data Enthusiast',
  'Information Enhancer',
  'Fresh Graduate',
  'Critical Proof-read!',
  'Knowledge Synthesizer',
];

// ── Boot ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // Background canvas
  const canvas = new MainCanvas('main-canvas');

  // Custom cursor
  const cursor = new CustomCursor('cursor');

  // Radar chart
  const radar = new RadarChart('radar-chart', radarData);

  // Typed text in hero
  const typedEl = document.querySelector('.typed-text');
  if (typedEl) new TypedText(typedEl, typedPhrases, { speed: 70, delSpeed: 35, wait: 2200 });

  // Scroll-based effects
  initRevealOnScroll();
  initSkillBars();
  initActiveNav();
  initNavScroll();
  initParallax();
  initCounters();
  initRadarOnScroll(radar);
  initStaggerReveal();
  initSmoothScroll();

  // Interactions
  initClickRipple();
  initMobileNav();
  initGlitchHover();
  initSectionProgress();
  initContactForm();
  initBackToTop();
  initPageEntrance();
  initGreeting();
  initSectionCursorGlow();
  initFlipCard();
  initScrollIndicator();

  // Cursor effects
  initMagneticButtons();
  initCardGlow();
  initTiltCards();

  // Vis bars animation with stagger
  document.querySelectorAll('.vis-bar').forEach((bar, i) => {
    const heights = [70, 55, 85, 60, 90, 45, 75, 65];
    bar.style.height = heights[i % heights.length] + '%';
    bar.style.animationDelay = `${i * 0.15}s`;
  });

  // Data scramble on hero name (optional interactive touch)
  const heroName = document.querySelector('.hero-name');
  if (heroName) {
    heroName.setAttribute('data-glitch', '');
  }

  initGlitchHover();

  // Nav active on page load based on hash
  const hash = window.location.hash;
  if (hash) {
    const section = document.querySelector(hash);
    if (section) section.scrollIntoView({ behavior: 'smooth' });
  }
});
