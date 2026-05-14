/* ============================================================
   ANTIGRAVITY PORTFOLIO — JavaScript
   Handles: cursor, scroll nav, reveal animations,
            counters, mobile menu, live clock
   ============================================================ */

'use strict';

// ── Utility ─────────────────────────────────────────────────
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// ── DOM Ready Guard ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  /* ─────────────────────────────────────────
     1.  Custom cursor
  ───────────────────────────────────────── */
  const isMouse = window.matchMedia('(pointer: fine)').matches;
  if (isMouse) {
    const cursor      = $('#cursor');
    const cursorDot   = cursor.querySelector('.cursor__dot');
    const cursorRing  = cursor.querySelector('.cursor__ring');

    let mx = -100, my = -100;
    let rx = -100, ry = -100;
    let raf;

    document.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursorDot.style.transform = `translate(calc(${mx}px - 50%), calc(${my}px - 50%))`;
    });

    // Ring follows with spring-like lag & Liquid Velocity Stretch (Signature Interaction)
    let lastRx = rx, lastRy = ry;
    let lastAngle = 0;

    function animateRing() {
      // Spring physics
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      
      // Velocity & Rotation physics
      const velX = rx - lastRx;
      const velY = ry - lastRy;
      const speed = Math.min(Math.sqrt(velX*velX + velY*velY), 60); // Clamp speed
      
      if (speed > 0.2) {
        lastAngle = Math.atan2(velY, velX) * (180 / Math.PI);
      }
      
      // Elongate in direction of movement, squash perpendicular
      const scaleX = 1 + (speed * 0.015);
      const scaleY = 1 - (speed * 0.005);
      
      cursorRing.style.transform = `translate(calc(${rx}px - 50%), calc(${ry}px - 50%)) rotate(${lastAngle}deg) scale(${scaleX}, ${scaleY})`;
      
      lastRx = rx;
      lastRy = ry;
      raf = requestAnimationFrame(animateRing);
    }
    animateRing();

    // Hover state
    const hoverTargets = 'a, button, .project, .service, .testimonial, .stack-grid span, .reel__card, .reel__arrow';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) {
        document.body.classList.add('cursor-hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) {
        document.body.classList.remove('cursor-hover');
      }
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { cursor.style.opacity = '1'; });

    // Magnetic interaction for buttons and key links
    const magnetics = $$('.btn, .nav__brand, .social-link, .reel__arrow, .tag');
    magnetics.forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const h = rect.width / 2;
        const v = rect.height / 2;
        
        // Pulled toward cursor
        const x = (e.clientX - rect.left - h) * 0.25;
        const y = (e.clientY - rect.top - v) * 0.25;
        
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      
      el.addEventListener('mouseleave', () => {
        el.style.transform = ''; // Reverts to CSS-defined behavior gracefully
      });
    });
  }


  /* ─────────────────────────────────────────
     2.  Scroll-aware navigation
  ───────────────────────────────────────── */
  const nav = $('#nav');
  let lastY = 0;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    lastY = y;
  }, { passive: true });


  /* ─────────────────────────────────────────
     3.  Mobile menu
  ───────────────────────────────────────── */
  const hamburger  = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  const mobileLinks = $$('.mobile-link');

  function toggleMenu(open) {
    hamburger.classList.toggle('open', open);
    mobileMenu.classList.toggle('open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('open');
    toggleMenu(!isOpen);
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });


  /* ─────────────────────────────────────────
     4.  Scroll-reveal (Intersection Observer)
  ───────────────────────────────────────── */
  const revealEls = $$('.fade-up, .reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      } else {
        // Remove class if scrolled slightly down so it blends in again when scrolling back up
        if (entry.boundingClientRect.top > 0) {
          entry.target.classList.remove('visible');
        }
      }
    });
  }, {
    root: null,
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px',
  });

  revealEls.forEach(el => observer.observe(el));


  /* ─────────────────────────────────────────
     5.  Animated number counters
  ───────────────────────────────────────── */
  const counters = $$('.counter');

  function animateCounter(el) {
    const target   = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start    = performance.now();

    function step(now) {
      const elapsed  = Math.min(now - start, duration);
      const progress = easeOutExpo(elapsed / duration);
      el.textContent = Math.round(progress * target);
      if (elapsed < duration) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }
    requestAnimationFrame(step);
  }

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.counted) {
        entry.target.dataset.counted = 'true';
        animateCounter(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => counterObserver.observe(el));


  /* ─────────────────────────────────────────
     6.  Live clock in footer
  ───────────────────────────────────────── */
  const clockEl = $('#footerTime');

  function updateClock() {
    const now = new Date();
    const opts = { timeZone: 'America/Los_Angeles', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };
    clockEl.textContent = 'PT ' + now.toLocaleTimeString('en-US', opts);
  }

  updateClock();
  setInterval(updateClock, 1000);


  /* ─────────────────────────────────────────
     7.  Smooth active section highlight
  ───────────────────────────────────────── */
  const sections  = $$('section[id]');
  const navLinks  = $$('.nav__link');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.style.color = link.getAttribute('href') === `#${entry.target.id}`
            ? 'var(--white)'
            : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => sectionObserver.observe(s));


  /* ─────────────────────────────────────────
     8.  Parallax tilt on project cards (subtle)
  ───────────────────────────────────────── */
  if (isMouse) {
    $$('.project__image-wrap').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const { left, top, width, height } = card.getBoundingClientRect();
        const x = (e.clientX - left) / width  - 0.5;
        const y = (e.clientY - top)  / height - 0.5;

        card.querySelector('.project__image').style.transform =
          `scale(1.04) translate(${x * 8}px, ${y * 8}px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.querySelector('.project__image').style.transform = '';
      });
    });
  }

  /* ─────────────────────────────────────────
     9.  Hero particle canvas
  ───────────────────────────────────────── */
  const canvas = $('#heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const PARTICLE_COUNT = reducedMotion ? 0 : 55;
    const COLORS = [
      'rgba(198,169,107,',   // gold
      'rgba(255,255,255,',   // white
      'rgba(198,169,107,',   // gold (weighted double)
      'rgba(160,140,200,',   // soft violet
    ];

    let W, H, particles = [];

    function resize() {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    }

    function makeParticle() {
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      return {
        x:     Math.random() * W,
        y:     Math.random() * H,
        r:     Math.random() * 1.4 + 0.3,
        vx:    (Math.random() - 0.5) * 0.18,
        vy:    (Math.random() - 0.5) * 0.18,
        alpha: Math.random() * 0.5 + 0.1,
        da:    (Math.random() * 0.003 + 0.001) * (Math.random() > 0.5 ? 1 : -1),
        aMin:  0.05,
        aMax:  0.65,
        color,
      };
    }

    function init() {
      resize();
      particles = Array.from({ length: PARTICLE_COUNT }, makeParticle);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha += p.da;
        if (p.alpha >= p.aMax || p.alpha <= p.aMin) p.da *= -1;
        // Wrap edges
        if (p.x < -2)  p.x = W + 2;
        if (p.x > W+2) p.x = -2;
        if (p.y < -2)  p.y = H + 2;
        if (p.y > H+2) p.y = -2;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.alpha.toFixed(3)})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }

    init();
    if (!reducedMotion) draw();
    window.addEventListener('resize', () => { resize(); }, { passive: true });
  }


  /* ─────────────────────────────────────────
     10. Cinematic Smooth Flow & Parallax
  ───────────────────────────────────────── */
  const heroSection = $('#hero');
  const heroCenter = $('.hero__center');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const h = window.innerHeight;

    // 1. Hero Parallax & Fade
    if (heroSection && y <= h) {
      if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        // Move canvas particles slightly with scroll for subtle depth
        canvas.style.transform = `translateY(${y * 0.35}px)`;
      }
      if (heroCenter) {
        // Push hero text down slightly and smoothly fade out to blend into next section
        heroCenter.style.transform = `translateY(${y * 0.25}px)`;
        heroCenter.style.opacity = Math.max(0, 1 - (y / (h * 0.55)));
      }
    }
  }, { passive: true });


  /* ─────────────────────────────────────────
     10.  Cinematic reel showcase
  ───────────────────────────────────────── */
  const reelViewport = $('#reelViewport');
  const reelTrack    = $('#reelTrack');
  const reelProgress = $('#reelProgressBar');
  const reelPrev     = $('#reelPrev');
  const reelNext     = $('#reelNext');

  if (reelViewport && reelTrack) {

    // ── Scroll progress bar ─────────────
    function updateReelProgress() {
      const maxScroll = reelViewport.scrollWidth - reelViewport.clientWidth;
      if (maxScroll <= 0) {
        reelProgress.style.width = '100%';
        return;
      }
      const pct = (reelViewport.scrollLeft / maxScroll) * 100;
      reelProgress.style.width = `${Math.min(pct, 100)}%`;
    }

    reelViewport.addEventListener('scroll', updateReelProgress, { passive: true });
    window.addEventListener('resize', updateReelProgress, { passive: true });
    // Initial
    requestAnimationFrame(updateReelProgress);

    // ── Arrow navigation ────────────────
    function scrollReel(direction) {
      const cards = $$('.reel__card');
      if (!cards.length) return;
      const cardWidth = cards[0].offsetWidth + 28; // gap
      reelViewport.scrollBy({
        left: direction * cardWidth,
        behavior: 'smooth',
      });
    }

    reelPrev.addEventListener('click', () => scrollReel(-1));
    reelNext.addEventListener('click', () => scrollReel(1));

    // ── Hover-to-play video preview ─────
    const reelCards = $$('.reel__card');

    reelCards.forEach(card => {
      const video = card.querySelector('.reel__video');
      if (!video) return;

      let playPromise = null;

      card.addEventListener('mouseenter', () => {
        // Only attempt play if video has a source
        if (video.querySelector('source')?.src) {
          video.load();
          playPromise = video.play();
          card.classList.add('playing');
        }
      });

      card.addEventListener('mouseleave', () => {
        card.classList.remove('playing');
        if (playPromise !== null) {
          playPromise.then(() => {
            video.pause();
            video.currentTime = 0;
          }).catch(() => {
            // Autoplay was prevented — no-op
          });
        }
      });
    });

    // ── Keyboard arrow support ──────────
    reelViewport.setAttribute('tabindex', '0');
    reelViewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { scrollReel(1);  e.preventDefault(); }
      if (e.key === 'ArrowLeft')  { scrollReel(-1); e.preventDefault(); }
    });

    // ── Touch drag momentum feels native (CSS handles this via -webkit-overflow-scrolling) ──
  }

}); // end DOMContentLoaded
