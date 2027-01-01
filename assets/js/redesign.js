(function () {
  'use strict';

  const header = document.getElementById('header');
  const navToggle = document.getElementById('navToggle');
  const siteNav = document.getElementById('siteNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  // Mobile navigation toggle
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        siteNav.classList.remove('is-open');
      });
    });
  }

  // Header scroll state & active nav link spy
  function updateScrollState() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }

    const scrollPos = window.scrollY + 140;
    let activeId = sections[0] ? sections[0].id : '';

    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        activeId = section.id;
      }
    }

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('is-active', isMatch);
    });
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  // Portfolio category filter
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const workCards = Array.from(document.querySelectorAll('.work-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));

      workCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !matches);
      });
    });
  });

  // Lightbox modal for both hero showcase cards and portfolio cards
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let galleryItems = [];
  let currentIndex = 0;

  function collectVisiblePortfolioItems() {
    return Array.from(
      document.querySelectorAll('.work-card:not(.is-hidden) .work-card-btn')
    ).map((el) => ({
      src: el.dataset.lightboxSrc,
      title: el.dataset.lightboxTitle || '',
      cat: el.dataset.lightboxCat || '',
    }));
  }

  function renderLightbox(index) {
    if (!galleryItems.length) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.title;
    lightboxTitle.textContent = item.title;
    lightboxCounter.textContent = `${item.cat}  ·  ${currentIndex + 1} / ${galleryItems.length}`;
  }

  function openLightbox(src, title, cat) {
    galleryItems = collectVisiblePortfolioItems();
    const foundIdx = galleryItems.findIndex((item) => item.src === src);
    if (foundIdx === -1) {
      galleryItems = [{ src, title, cat }];
      renderLightbox(0);
    } else {
      renderLightbox(foundIdx);
    }
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Hero showcase horizontal drag, wheel scroll, and arrow controls
  const heroShowcase = document.getElementById('heroShowcase');
  const showcasePrev = document.getElementById('showcasePrev');
  const showcaseNext = document.getElementById('showcaseNext');
  let suppressLightboxClick = false;

  if (heroShowcase) {
    let isPointerDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let didDrag = false;

    function updateShowcaseArrows() {
      if (!showcasePrev || !showcaseNext) return;
      const maxScroll = heroShowcase.scrollWidth - heroShowcase.clientWidth;
      showcasePrev.classList.toggle('is-hidden', heroShowcase.scrollLeft <= 8);
      showcaseNext.classList.toggle(
        'is-hidden',
        heroShowcase.scrollLeft >= maxScroll - 8
      );
    }

    heroShowcase.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      isPointerDown = true;
      didDrag = false;
      startX = e.clientX;
      startScrollLeft = heroShowcase.scrollLeft;
      heroShowcase.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!isPointerDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) {
        didDrag = true;
      }
      if (didDrag) {
        heroShowcase.scrollLeft = startScrollLeft - dx;
      }
    });

    function endDrag() {
      if (!isPointerDown) return;
      isPointerDown = false;
      heroShowcase.classList.remove('is-dragging');
      if (didDrag) {
        suppressLightboxClick = true;
        setTimeout(() => {
          suppressLightboxClick = false;
        }, 50);
      }
    }

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // Allow vertical mouse wheel over the reel to scroll horizontally while room remains
    heroShowcase.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        const maxScroll = heroShowcase.scrollWidth - heroShowcase.clientWidth;
        const goingRight = e.deltaY > 0 && heroShowcase.scrollLeft < maxScroll - 2;
        const goingLeft = e.deltaY < 0 && heroShowcase.scrollLeft > 2;
        if (goingRight || goingLeft) {
          e.preventDefault();
          heroShowcase.scrollLeft += e.deltaY;
        }
      },
      { passive: false }
    );

    if (showcasePrev) {
      showcasePrev.addEventListener('click', () => {
        heroShowcase.scrollBy({
          left: -Math.max(320, heroShowcase.clientWidth * 0.65),
          behavior: 'smooth',
        });
      });
    }

    if (showcaseNext) {
      showcaseNext.addEventListener('click', () => {
        heroShowcase.scrollBy({
          left: Math.max(320, heroShowcase.clientWidth * 0.65),
          behavior: 'smooth',
        });
      });
    }

    heroShowcase.addEventListener('scroll', updateShowcaseArrows, {
      passive: true,
    });
    window.addEventListener('resize', updateShowcaseArrows);
    updateShowcaseArrows();
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      if (suppressLightboxClick && trigger.closest('#heroShowcase')) {
        e.preventDefault();
        return;
      }
      openLightbox(
        trigger.dataset.lightboxSrc,
        trigger.dataset.lightboxTitle || '',
        trigger.dataset.lightboxCat || ''
      );
    });
  });

  document.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => renderLightbox(currentIndex - 1));
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => renderLightbox(currentIndex + 1));
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
    if (e.key === 'ArrowRight') renderLightbox(currentIndex + 1);
  });
})();
