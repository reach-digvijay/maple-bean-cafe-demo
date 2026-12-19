/* ============================================================
   MAPLE & BEAN — script.js
   Vanilla JS: navigation, menu filtering, scroll reveals,
   gallery lightbox, reservation form, back-to-top.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Helpers ---------- */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ============================================================
     1. STICKY HEADER — solid background after scrolling
     ============================================================ */
  const header = $('#siteHeader');

  const handleHeaderScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  handleHeaderScroll();
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });

  /* ============================================================
     2. MOBILE HAMBURGER MENU
     ============================================================ */
  const navToggle = $('#navToggle');

  const closeMobileNav = () => {
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  navToggle.addEventListener('click', () => {
    const isOpen = document.body.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close the mobile menu whenever a link inside it is clicked
  $$('.nav__link, .nav__links .btn').forEach(link => {
    link.addEventListener('click', closeMobileNav);
  });

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) closeMobileNav();
  });

  /* ============================================================
     3. MENU CATEGORY FILTER
     ============================================================ */
  const filterBtns = $$('.filter-btn');
  const menuCards  = $$('.menu-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      let shown = 0;

      menuCards.forEach(card => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.remove('show');

        if (matches) {
          card.classList.remove('hide');
          void card.offsetWidth;                       // restart animation
          card.style.animationDelay = (shown++ * 55) + 'ms';  // stagger
          card.classList.add('show');
        } else {
          card.classList.add('hide');
        }
      });
    });
  });

  /* ============================================================
     4. SCROLL REVEAL ANIMATIONS
     ============================================================ */
  const revealEls = $$('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ============================================================
     5. ACTIVE NAV LINK HIGHLIGHTING (scroll spy)
     ============================================================ */
  const navLinks = $$('.nav__link');
  const sections = $$('main section[id]');

  if ('IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link =>
            link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id)
          );
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(section => spyObserver.observe(section));
  }

  /* ============================================================
     6. GALLERY LIGHTBOX
     ============================================================ */
  const lightbox   = $('#lightbox');
  const lbImg      = $('#lightboxImg');
  const lbCaption  = $('#lightboxCaption');
  const galleryEls = $$('.gallery__item');
  let currentIndex = 0;

  const openLightbox = index => {
    currentIndex = (index + galleryEls.length) % galleryEls.length;
    const img = galleryEls[currentIndex].querySelector('img');
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = galleryEls[currentIndex].dataset.caption || img.alt;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  galleryEls.forEach((item, i) => item.addEventListener('click', () => openLightbox(i)));
  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lbPrev').addEventListener('click', e => { e.stopPropagation(); openLightbox(currentIndex - 1); });
  $('#lbNext').addEventListener('click', e => { e.stopPropagation(); openLightbox(currentIndex + 1); });
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')   openLightbox(currentIndex - 1);
    if (e.key === 'ArrowRight')  openLightbox(currentIndex + 1);
  });

  /* ============================================================
     7. TOAST NOTIFICATION
     ============================================================ */
  const toast = $('#toast');
  let toastTimer;

  const showToast = message => {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3800);
  };

  /* ============================================================
     8. RESERVATION / CONTACT FORM
     ============================================================ */
  const form = $('#contactForm');

  // Prevent past dates in the date picker
  const dateInput = $('#date');
  if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

  form.addEventListener('submit', e => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const name = $('#name').value.trim().split(' ')[0] || 'friend';
    showToast(`Thanks, ${name}! Your table request has been received — we'll confirm shortly. ☕`);
    form.reset();
  });

  /* ============================================================
     9. BACK-TO-TOP BUTTON
     ============================================================ */
  const toTop = $('#toTop');

  window.addEventListener('scroll', () => {
    toTop.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ============================================================
     10. DYNAMIC FOOTER YEAR
     ============================================================ */
  $('#year').textContent = new Date().getFullYear();

})();
