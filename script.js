/* ════════════════════════════════════════════════════════
   PORTFOLIO — Premium Interactive Engine
   Awwwards-Quality Interactions
   ════════════════════════════════════════════════════════ */

(function() {
  'use strict';

  // ─── Loading Screen ───────────────────────────────────
  const loader    = document.getElementById('loader');
  const loaderBar = document.getElementById('loaderBar');
  const loaderPct = document.getElementById('loaderPercent');
  let progress = 0;
  document.body.classList.add('is-loading');

  function advanceLoader() {
    if (progress < 100) {
      progress += Math.random() * 18 + 4;
      if (progress > 100) progress = 100;
      loaderBar.style.width = progress + '%';
      loaderPct.textContent = Math.floor(progress) + '%';
      if (progress < 100) {
        setTimeout(advanceLoader, 120 + Math.random() * 200);
      } else {
        finishLoading();
      }
    }
  }

  function finishLoading() {
    setTimeout(() => {
      loader.classList.add('done');
      document.body.classList.remove('is-loading');
      initRevealObserver();
      animateSkillBars();
    }, 400);
  }

  // Start loader animation
  advanceLoader();

  // If page loaded before we got to 100, jump there
  window.addEventListener('load', () => {
    if (progress < 100) {
      progress = 100;
      loaderBar.style.width = '100%';
      loaderPct.textContent = '100%';
      finishLoading();
    }
  });


  // ─── Feather Icons ────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    if (window.feather) feather.replace();
    initAll();
  });


  function initAll() {
    initCursorGlow();
    initParticles();
    initNavigation();
    initMagnetic();
    initCardGlow();
    initSmoothScroll();
    initCounters();
    initTimeline();
    initContactForm();
    initProfileFallback();
    initPhotoTilt();
  }


  // ─── Cursor Glow ─────────────────────────────────────
  function initCursorGlow() {
    const glow = document.getElementById('cursorGlow');
    if (!glow) return;
    let mx = 0, my = 0, gx = 0, gy = 0;

    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

    (function loop() {
      gx += (mx - gx) * 0.06;
      gy += (my - gy) * 0.06;
      glow.style.left = gx + 'px';
      glow.style.top  = gy + 'px';
      requestAnimationFrame(loop);
    })();
  }


  // ─── Star Particles ──────────────────────────────────
  function initParticles() {
    const canvas = document.getElementById('particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(70, Math.floor(window.innerWidth / 22));
    const stars = [];

    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.2 + 0.3,
        dx: (Math.random() - 0.5) * 0.2,
        dy: (Math.random() - 0.5) * 0.2,
        o: Math.random() * 0.5 + 0.1,
        blue: Math.random() > 0.2,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.02 + 0.005
      });
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      stars.forEach(s => {
        s.x += s.dx;
        s.y += s.dy;
        s.twinkle += s.twinkleSpeed;

        if (s.x < 0 || s.x > canvas.width)  s.dx *= -1;
        if (s.y < 0 || s.y > canvas.height) s.dy *= -1;

        const flicker = 0.6 + Math.sin(s.twinkle) * 0.4;
        const alpha = s.o * flicker;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.blue
          ? `rgba(59,130,246,${alpha})`
          : `rgba(239,68,68,${alpha * 0.5})`;
        ctx.fill();
      });

      // Connections
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const dx = stars[i].x - stars[j].x;
          const dy = stars[i].y - stars[j].y;
          const d  = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(59,130,246,${0.03 * (1 - d / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(stars[i].x, stars[i].y);
            ctx.lineTo(stars[j].x, stars[j].y);
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    }
    draw();
  }


  // ─── Navigation ──────────────────────────────────────
  function initNavigation() {
    const header     = document.getElementById('header');
    const burger     = document.getElementById('navBurger');
    const overlay    = document.getElementById('mobileOverlay');
    const navLinks   = document.querySelectorAll('.nav__link');
    const mobLinks   = document.querySelectorAll('.mobile-menu__link');

    // Scroll state
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 60);
      updateActiveNav();
    }, { passive: true });

    // Active link
    function updateActiveNav() {
      const sections = document.querySelectorAll('section[id]');
      const scrollY  = window.scrollY + 160;

      sections.forEach(sec => {
        const top = sec.offsetTop;
        const h   = sec.offsetHeight;
        const id  = sec.getAttribute('id');

        if (scrollY >= top && scrollY < top + h) {
          navLinks.forEach(l => {
            l.classList.toggle('active', l.getAttribute('data-nav') === id);
          });
        }
      });
    }

    // Mobile toggle
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      overlay.classList.toggle('open');
      document.body.style.overflow = overlay.classList.contains('open') ? 'hidden' : '';
    });

    mobLinks.forEach(link => {
      link.addEventListener('click', () => {
        burger.classList.remove('open');
        overlay.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) {
        burger.classList.remove('open');
        overlay.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }


  // ─── Magnetic Elements ───────────────────────────────
  function initMagnetic() {
    const elements = document.querySelectorAll('.magnetic');

    elements.forEach(el => {
      const strength = parseFloat(el.getAttribute('data-strength') || '12');

      el.addEventListener('mousemove', e => {
        const rect = el.getBoundingClientRect();
        const cx   = rect.left + rect.width / 2;
        const cy   = rect.top + rect.height / 2;
        const dx   = (e.clientX - cx) / rect.width  * strength;
        const dy   = (e.clientY - cy) / rect.height * strength;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });

      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1)';
        el.style.transform  = '';
        setTimeout(() => { el.style.transition = ''; }, 400);
      });
    });
  }


  // ─── Card Glow (follow mouse) ────────────────────────
  function initCardGlow() {
    const cards = document.querySelectorAll(
      '.feature-card, .skill-card, .timeline__card, .stats, .contact__channel, .project-card'
    );

    cards.forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      });
    });
  }


  // ─── Scroll Reveal ───────────────────────────────────
  function initRevealObserver() {
    const items = document.querySelectorAll('.reveal-up, .reveal-scale');

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.getAttribute('data-delay') || '0');
          setTimeout(() => entry.target.classList.add('visible'), delay);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    items.forEach(el => obs.observe(el));
  }


  // ─── Smooth Scroll ───────────────────────────────────
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        const target = document.querySelector(a.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }


  // ─── Animated Counters ───────────────────────────────
  function initCounters() {
    const nums = document.querySelectorAll('.stat__number[data-count]');

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el     = entry.target;
          const target = parseInt(el.getAttribute('data-count'));
          let current  = 0;
          const step   = target / 50;
          const interval = setInterval(() => {
            current += step;
            if (current >= target) { current = target; clearInterval(interval); }
            el.textContent = Math.floor(current);
          }, 30);
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    nums.forEach(el => obs.observe(el));
  }


  // ─── Skill Bars ──────────────────────────────────────
  function animateSkillBars() {
    const fills = document.querySelectorAll('.skill-card__fill[data-level]');

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const level = entry.target.getAttribute('data-level');
          setTimeout(() => { entry.target.style.width = level + '%'; }, 200);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    fills.forEach(el => obs.observe(el));
  }


  // ─── Timeline Scroll Progress ────────────────────────
  function initTimeline() {
    const fill = document.getElementById('timelineFill');
    const line = document.getElementById('timelineLine');
    if (!fill || !line) return;

    function updateTimeline() {
      const rect    = line.getBoundingClientRect();
      const winH    = window.innerHeight;
      const lineTop = rect.top;
      const lineH   = rect.height;

      if (lineTop > winH) {
        fill.style.height = '0px';
      } else if (lineTop + lineH < 0) {
        fill.style.height = lineH + 'px';
      } else {
        const visible = winH - lineTop - 100;
        fill.style.height = Math.max(0, Math.min(visible, lineH)) + 'px';
      }
    }

    window.addEventListener('scroll', updateTimeline, { passive: true });
    updateTimeline();
  }


  // ─── Contact Form ────────────────────────────────────
  function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', e => {
      e.preventDefault();

      const btn = document.getElementById('submitBtn');
      btn.innerHTML = '<svg class="btn__icon animate-spin" xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg><span class="btn__text">Sending...</span>';
      btn.disabled = true;

      setTimeout(() => {
        form.innerHTML = `
          <div class="form-success">
            <div class="form-success__icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <h3>Message Sent!</h3>
            <p>Thanks for reaching out. I'll get back to you soon.</p>
          </div>
        `;
      }, 1600);
    });
  }


  // ─── Profile Fallback ────────────────────────────────
  function initProfileFallback() {
    function placeholder(el, text, c1, c2) {
      if (!el) return;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
        <defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${c1}"/><stop offset="100%" style="stop-color:${c2}"/>
        </linearGradient></defs>
        <rect width="800" height="600" fill="url(#g)"/>
        <text x="400" y="310" font-family="Space Grotesk,sans-serif" font-size="36" font-weight="700" fill="rgba(255,255,255,0.7)" text-anchor="middle">${text}</text>
      </svg>`;
      el.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
    }

    const heroPhoto = document.getElementById('heroPhoto');
    if (heroPhoto) {
      heroPhoto.onerror = () => placeholder(heroPhoto, 'AF', '#0f172a', '#1e293b');
      if (!heroPhoto.complete || heroPhoto.naturalWidth === 0) {
        placeholder(heroPhoto, 'AF', '#0f172a', '#1e293b');
      }
    }

    const projects = [
      { id: 'proj1Img', text: 'E-Commerce',  c1: '#0c1524', c2: '#162544' },
      { id: 'proj2Img', text: 'Task Manager', c1: '#15102a', c2: '#251845' },
      { id: 'proj3Img', text: 'Sport Center', c1: '#0c1f14', c2: '#163828' },
      { id: 'proj4Img', text: 'Portfolio',    c1: '#1a0c0c', c2: '#2e1515' },
    ];

    projects.forEach(({ id, text, c1, c2 }) => {
      const img = document.getElementById(id);
      if (img) {
        img.onerror = () => placeholder(img, text, c1, c2);
        if (!img.src.includes('http') && !img.src.includes('data:')) {
          // Check if file exists by trying to load
          const test = new Image();
          test.onerror = () => placeholder(img, text, c1, c2);
          test.src = img.src;
        }
      }
    });
  }


  // ─── Hero Photo Tilt ─────────────────────────────────
  function initPhotoTilt() {
    const frame = document.querySelector('.hero__photo-frame');
    if (!frame) return;

    frame.addEventListener('mousemove', e => {
      const rect = frame.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top)  / rect.height;
      const rx = (y - 0.5) * -10;
      const ry = (x - 0.5) *  10;
      frame.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });

    frame.addEventListener('mouseleave', () => {
      frame.style.transition = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)';
      frame.style.transform  = 'perspective(600px) rotateX(0) rotateY(0)';
      setTimeout(() => { frame.style.transition = ''; }, 500);
    });
  }

})();
