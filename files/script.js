/* ════════════════════════════════════════════════════
   MURARI NAVADEEP — Portfolio JavaScript
   Features: loader, particles, cursor, typing, scroll
   reveal, skill bars, counter, form validation, theme
   ════════════════════════════════════════════════════ */

'use strict';

/* ── 1. LOADING SCREEN ──────────────────────────────── */
(function initLoader() {
  const loader   = document.getElementById('loader');
  const bar      = document.getElementById('loaderBar');
  let   progress = 0;

  const tick = setInterval(() => {
    progress += Math.random() * 18;
    if (progress >= 100) {
      progress = 100;
      clearInterval(tick);
      bar.style.width = '100%';
      setTimeout(() => {
        loader.classList.add('hide');
        loader.addEventListener('transitionend', () => loader.remove(), { once: true });
      }, 400);
    }
    bar.style.width = progress + '%';
  }, 80);
})();


/* ── 2. CUSTOM CURSOR ───────────────────────────────── */
(function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  // Smooth ring follow
  function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  document.addEventListener('mouseleave', () => {
    dot.style.opacity  = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity  = '1';
    ring.style.opacity = '0.5';
  });
})();


/* ── 3. PARTICLE CANVAS ─────────────────────────────── */
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx    = canvas.getContext('2d');

  let W, H, particles;
  const COUNT = window.innerWidth < 768 ? 45 : 90;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function isDark() {
    return document.documentElement.getAttribute('data-theme') !== 'light';
  }

  function makeParticle() {
    return {
      x:   Math.random() * W,
      y:   Math.random() * H,
      vx:  (Math.random() - 0.5) * 0.4,
      vy:  (Math.random() - 0.5) * 0.4,
      r:   Math.random() * 1.8 + 0.4,
      a:   Math.random()
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: COUNT }, makeParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const dark     = isDark();
    const dotColor = dark ? 'rgba(0,240,255,' : 'rgba(91,33,182,';
    const lineColor= dark ? 'rgba(0,240,255,' : 'rgba(91,33,182,';

    particles.forEach(p => {
      // Move
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      // Draw dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = dotColor + (p.a * 0.8) + ')';
      ctx.fill();
    });

    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          const alpha = (1 - dist / 130) * 0.3;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = lineColor + alpha + ')';
          ctx.lineWidth   = 0.8;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  init();
  draw();
  window.addEventListener('resize', init);
})();


/* ── 4. NAVBAR ──────────────────────────────────────── */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  // Scroll: add shadow class
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  // Mobile menu toggle
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close menu on link click
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });
})();


/* ── 5. ACTIVE NAV LINK ON SCROLL ───────────────────── */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link[data-section]');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        links.forEach(link => {
          link.classList.toggle('active', link.dataset.section === id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => observer.observe(s));
})();


/* ── 6. TYPING ANIMATION ────────────────────────────── */
(function initTyping() {
  const el     = document.getElementById('typedText');
  if (!el) return;

  const words  = ['Frontend Developer', 'Student Developer', 'Tech Enthusiast', 'Future Full Stack Dev'];
  let   wIdx   = 0;
  let   cIdx   = 0;
  let   deleting = false;
  const SPEED_TYPE  = 80;
  const SPEED_DEL   = 45;
  const PAUSE_END   = 1800;
  const PAUSE_START = 400;

  function type() {
    const word    = words[wIdx];
    const current = deleting ? word.slice(0, cIdx - 1) : word.slice(0, cIdx + 1);
    el.textContent = current;

    if (!deleting && current === word) {
      deleting = true;
      setTimeout(type, PAUSE_END);
      return;
    }
    if (deleting && current === '') {
      deleting = false;
      wIdx = (wIdx + 1) % words.length;
      cIdx = 0;
      setTimeout(type, PAUSE_START);
      return;
    }

    cIdx = deleting ? cIdx - 1 : cIdx + 1;
    setTimeout(type, deleting ? SPEED_DEL : SPEED_TYPE);
  }

  setTimeout(type, 1200);
})();


/* ── 7. SCROLL REVEAL ───────────────────────────────── */
(function initScrollReveal() {
  const items = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const delay = el.style.getPropertyValue('--delay') || '0s';
        const ms    = parseFloat(delay) * 1000;
        setTimeout(() => el.classList.add('visible'), ms);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(el => observer.observe(el));
})();


/* ── 8. SKILL BAR ANIMATION ─────────────────────────── */
(function initSkillBars() {
  const bars = document.querySelectorAll('.skill-bar-fill');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar   = entry.target;
        const width = bar.getAttribute('data-width') + '%';
        setTimeout(() => {
          bar.style.width = width;
        }, 200);
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(b => observer.observe(b));
})();


/* ── 9. COUNTER ANIMATION ───────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-number');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.getAttribute('data-target'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      let   start  = 0;
      const dur    = 1600;
      const step   = target / (dur / 16);

      const tick = setInterval(() => {
        start += step;
        if (start >= target) {
          start = target;
          clearInterval(tick);
        }
        el.textContent = Math.floor(start) + suffix;
      }, 16);

      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();


/* ── 10. THEME TOGGLE ───────────────────────────────── */
(function initTheme() {
  const btn  = document.getElementById('themeToggle');
  const icon = document.getElementById('themeIcon');
  const root = document.documentElement;

  // Load saved preference
  const saved = localStorage.getItem('mn-theme');
  if (saved) {
    root.setAttribute('data-theme', saved);
    updateIcon(saved);
  }

  btn.addEventListener('click', () => {
    const current = root.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('mn-theme', next);
    updateIcon(next);
  });

  function updateIcon(theme) {
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
})();


/* ── 11. SMOOTH SCROLL ──────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


/* ── 12. BACK TO TOP ────────────────────────────────── */
(function initBackToTop() {
  const btn = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ── 13. CONTACT FORM VALIDATION ────────────────────── */
(function initContactForm() {
  const form        = document.getElementById('contactForm');
  const successMsg  = document.getElementById('formSuccess');
  if (!form) return;

  const fields = {
    name:    { el: document.getElementById('name'),    err: document.getElementById('nameError'),    msg: 'Please enter your name.' },
    email:   { el: document.getElementById('email'),   err: document.getElementById('emailError'),   msg: 'Please enter a valid email address.' },
    message: { el: document.getElementById('message'), err: document.getElementById('messageError'), msg: 'Please write a message (min 10 characters).' }
  };

  function validateField(key) {
    const { el, err, msg } = fields[key];
    const val = el.value.trim();
    let   valid = true;
    let   errorMsg = '';

    if (key === 'name' && val.length < 2) {
      valid = false; errorMsg = msg;
    } else if (key === 'email') {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(val)) { valid = false; errorMsg = msg; }
    } else if (key === 'message' && val.length < 10) {
      valid = false; errorMsg = msg;
    }

    el.parentElement.classList.toggle('error', !valid);
    err.textContent = errorMsg;
    return valid;
  }

  // Live validation
  Object.keys(fields).forEach(key => {
    fields[key].el.addEventListener('blur', () => validateField(key));
    fields[key].el.addEventListener('input', () => {
      if (fields[key].el.parentElement.classList.contains('error')) {
        validateField(key);
      }
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const allValid = Object.keys(fields).map(validateField).every(Boolean);
    if (!allValid) return;

    // Simulate send (replace with real API call if needed)
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Sending...';

    setTimeout(() => {
      form.reset();
      submitBtn.disabled = false;
      submitBtn.querySelector('span').textContent = 'Send Message';
      successMsg.style.display = 'flex';
      setTimeout(() => (successMsg.style.display = 'none'), 5000);
    }, 1200);
  });
})();


/* ── 14. RESUME BUTTON ──────────────────────────────── */
(function initResume() {
  const btn = document.getElementById('resumeBtn');
  if (!btn) return;
  btn.addEventListener('click', e => {
    // If resume.pdf exists it will download; otherwise show notice
    btn.setAttribute('href', 'resume.pdf');
  });
})();


/* ── 15. FOOTER YEAR ────────────────────────────────── */
(function setYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
})();


/* ── 16. 3D CARD TILT EFFECT ────────────────────────── */
(function initCardTilt() {
  const cards = document.querySelectorAll('.glass-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const rotX   = dy * -6;
      const rotY   = dx *  6;
      card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px) scale(1.01)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();
