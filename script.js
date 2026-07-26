/* ==========================================================================
   Bilal Computer Training Business Center — script.js
   Vanilla JavaScript only. No dependencies.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------------------------------------------------------------------
     1. Sticky header shadow on scroll
  --------------------------------------------------------------------- */
  const header = document.getElementById('site-header');
  function handleHeaderScroll() {
    if (window.scrollY > 8) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  /* ---------------------------------------------------------------------
     2. Mobile hamburger menu
  --------------------------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');

  function toggleMenu(forceClose) {
    const shouldOpen = forceClose === true ? false : !navMenu.classList.contains('open');
    navMenu.classList.toggle('open', shouldOpen);
    hamburger.classList.toggle('open', shouldOpen);
    hamburger.setAttribute('aria-expanded', String(shouldOpen));
    hamburger.setAttribute('aria-label', shouldOpen ? 'Close navigation menu' : 'Open navigation menu');
    document.body.style.overflow = shouldOpen ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => toggleMenu());

  // Close mobile menu when a nav link is clicked
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => toggleMenu(true));
  });

  /* ---------------------------------------------------------------------
     3. Smooth scrolling navigation (native scroll-behavior is set in CSS;
        this also accounts for the sticky header offset)
  --------------------------------------------------------------------- */
  const HEADER_OFFSET = 74;
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length <= 1) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.pageYOffset - HEADER_OFFSET;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------------------------------------------------------------------
     4. Active navigation link highlighting on scroll
  --------------------------------------------------------------------- */
  const sections = ['home', 'about', 'courses', 'services', 'why-us', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = document.querySelectorAll('.nav-link');

  function highlightActiveLink() {
    let currentId = sections[0] ? sections[0].id : '';
    const scrollPos = window.scrollY + HEADER_OFFSET + 20;

    sections.forEach((section) => {
      if (scrollPos >= section.offsetTop) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('active-link', isActive);
    });
  }
  window.addEventListener('scroll', highlightActiveLink, { passive: true });
  highlightActiveLink();

  /* ---------------------------------------------------------------------
     5. Scroll reveal animations (IntersectionObserver)
  --------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* ---------------------------------------------------------------------
     6. Animated statistics counters (trigger once, when visible)
  --------------------------------------------------------------------- */
  const statNumbers = document.querySelectorAll('.stat-number');

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1400;
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      const value = Math.round(eased * target);
      el.textContent = value + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target + suffix;
      }
    }
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window && statNumbers.length) {
    const statObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            statObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    statNumbers.forEach((el) => statObserver.observe(el));
  } else {
    statNumbers.forEach((el) => {
      el.textContent = (el.getAttribute('data-target') || '0') + (el.getAttribute('data-suffix') || '');
    });
  }

  /* ---------------------------------------------------------------------
     7. Course filtering
  --------------------------------------------------------------------- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const courseCards = document.querySelectorAll('.course-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');

      courseCards.forEach((card) => {
        const match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  /* ---------------------------------------------------------------------
     8. Contact form validation + simulated submission
  --------------------------------------------------------------------- */
  const form = document.getElementById('contact-form');
  const formMessage = document.getElementById('form-message');

  const fields = {
    fullName: { el: document.getElementById('fullName'), required: true, label: 'Full name' },
    email: { el: document.getElementById('email'), required: true, label: 'Email address', type: 'email' },
    phone: { el: document.getElementById('phone'), required: true, label: 'Phone number' },
    course: { el: document.getElementById('course'), required: true, label: 'Course selection' },
    message: { el: document.getElementById('message'), required: true, label: 'Message' },
  };

  function setFieldError(name, text) {
    const field = fields[name];
    const errorEl = document.getElementById('error-' + name);
    const group = field.el.closest('.form-group');
    if (text) {
      group.classList.add('invalid');
      errorEl.textContent = text;
    } else {
      group.classList.remove('invalid');
      errorEl.textContent = '';
    }
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function isValidPhone(value) {
    return /^[0-9+\s-]{7,15}$/.test(value);
  }

  function validateForm() {
    let valid = true;

    Object.keys(fields).forEach((name) => {
      const field = fields[name];
      const value = field.el.value.trim();

      if (field.required && !value) {
        setFieldError(name, field.label + ' is required.');
        valid = false;
        return;
      }
      if (name === 'email' && value && !isValidEmail(value)) {
        setFieldError(name, 'Enter a valid email address.');
        valid = false;
        return;
      }
      if (name === 'phone' && value && !isValidPhone(value)) {
        setFieldError(name, 'Enter a valid phone number.');
        valid = false;
        return;
      }
      setFieldError(name, '');
    });

    return valid;
  }

  function showFormMessage(type, text) {
    formMessage.textContent = text;
    formMessage.className = 'form-message show ' + type;
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!validateForm()) {
        showFormMessage('error', 'Please fix the highlighted fields and try again.');
        return;
      }

      // No backend available — simulate a submission.
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;

      setTimeout(() => {
        showFormMessage('success', 'Thank you! Your message has been received. We will contact you soon.');
        form.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }, 700);
    });

    // Clear individual field errors as the user corrects them
    Object.keys(fields).forEach((name) => {
      fields[name].el.addEventListener('input', () => setFieldError(name, ''));
      fields[name].el.addEventListener('change', () => setFieldError(name, ''));
    });
  }

  /* ---------------------------------------------------------------------
     9. Back-to-top button
  --------------------------------------------------------------------- */
  const backToTop = document.getElementById('back-to-top');
  window.addEventListener(
    'scroll',
    () => {
      backToTop.classList.toggle('show', window.scrollY > 480);
    },
    { passive: true }
  );
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});
