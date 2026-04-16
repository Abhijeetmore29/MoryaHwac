/* ============================================================
   Morya HWAC Solutions — main.js
   Interactions: navbar, mobile menu, scroll reveal,
   FAQ accordion, form validation, back-to-top
   ============================================================ */

/* ── Navbar scroll behavior ── */
(function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  let lastScroll = 0;
  const onScroll = () => {
    const scroll = window.scrollY;
    if (scroll > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    lastScroll = scroll;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ── Mobile menu ── */
(function initMobileMenu() {
  const btn = document.querySelector('.hamburger');
  const menu = document.querySelector('.mobile-nav');
  const close = document.querySelector('.mobile-close');
  if (!btn || !menu) return;

  const open = () => {
    btn.classList.add('open');
    menu.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  const closeFn = () => {
    btn.classList.remove('open');
    menu.classList.remove('open');
    document.body.style.overflow = '';
  };
  btn.addEventListener('click', open);
  if (close) close.addEventListener('click', closeFn);
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeFn));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeFn(); });
})();

/* ── Scroll reveal ── */
(function initReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-l, .reveal-r');
  if (!els.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => observer.observe(el));
})();

/* ── FAQ accordion ── */
(function initFaq() {
  const items = document.querySelectorAll('.faq-item');
  items.forEach(item => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // close all
      items.forEach(i => i.classList.remove('open'));
      // toggle current
      if (!isOpen) item.classList.add('open');
    });
  });
})();

/* ── Back to top ── */
(function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) btn.classList.add('visible');
    else btn.classList.remove('visible');
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* ── Counter animation ── */
(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      let current = 0;
      const step = target / 60;
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current) + suffix;
        if (current >= target) clearInterval(timer);
      }, 16);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
})();

/* ── Contact form validation ── */
(function initContactForm() {
  const form = document.querySelector('#contactForm');
  if (!form) return;

  const rules = {
    name:    { min: 2, msg: 'Please enter your full name (min. 2 chars)' },
    phone:   { pattern: /^[0-9]{10}$/, msg: 'Please enter a valid 10-digit phone number' },
    email:   { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'Please enter a valid email address' },
    message: { min: 10, msg: 'Message must be at least 10 characters' },
  };

  const showError = (id, msg) => {
    const inp = form.querySelector(`#${id}`);
    const err = form.querySelector(`#${id}Error`);
    if (!inp || !err) return;
    inp.classList.add('error');
    err.textContent = msg;
    err.classList.add('show');
  };
  const clearError = (id) => {
    const inp = form.querySelector(`#${id}`);
    const err = form.querySelector(`#${id}Error`);
    if (!inp || !err) return;
    inp.classList.remove('error');
    err.classList.remove('show');
  };

  // Live validation
  Object.keys(rules).forEach(id => {
    const inp = form.querySelector(`#${id}`);
    if (!inp) return;
    inp.addEventListener('input', () => clearError(id));
    inp.addEventListener('blur', () => validateField(id));
  });

  const validateField = (id) => {
    const inp = form.querySelector(`#${id}`);
    if (!inp) return true;
    const val = inp.value.trim();
    const rule = rules[id];
    if (!val) { showError(id, 'This field is required'); return false; }
    if (rule.min && val.length < rule.min) { showError(id, rule.msg); return false; }
    if (rule.pattern && !rule.pattern.test(val)) { showError(id, rule.msg); return false; }
    clearError(id);
    return true;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    Object.keys(rules).forEach(id => { if (!validateField(id)) valid = false; });
    if (!valid) return;

    // Simulate submission
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    setTimeout(() => {
      form.style.display = 'none';
      const success = document.querySelector('.form-success');
      if (success) success.classList.add('show');
    }, 1200);
  });
})();

/* ── Project filter ── */
(function initProjectFilter() {
  const btns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');
  if (!btns.length || !cards.length) return;
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.style.transition = 'opacity .3s ease, transform .3s ease';
        if (show) {
          card.style.opacity = '1';
          card.style.transform = 'scale(1)';
          card.style.display = '';
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(.96)';
          setTimeout(() => { if (card.style.opacity === '0') card.style.display = 'none'; }, 300);
        }
      });
    });
  });
})();

/* ── Active nav link ── */
(function markActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
})();
