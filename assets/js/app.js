(() => {
  'use strict';
  const qs = (s, el = document) => el.querySelector(s);
  const qsa = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  /* Decorative-only symbols: language, study, ideas and responsible AI. */
  const ambience = document.createElement('div');
  ambience.className = 'ambient-scribbles';
  ambience.setAttribute('aria-hidden', 'true');
  ambience.innerHTML = `
    <svg class="scribble-a" viewBox="0 0 64 64"><path d="M9 15c9-4 17-3 23 2v34c-6-5-14-6-23-2zM55 15c-9-4-17-3-23 2v34c6-5 14-6 23-2zM32 17v34"/></svg>
    <svg class="scribble-b" viewBox="0 0 64 64"><path d="M10 13h44v31H32L20 54V44H10zM20 24h24M20 32h16"/></svg>
    <svg class="scribble-c" viewBox="0 0 64 64"><path d="m32 8 4.7 15.3L52 28l-15.3 4.7L32 48l-4.7-15.3L12 28l15.3-4.7zM49 43l1.8 5.2L56 50l-5.2 1.8L49 57l-1.8-5.2L42 50l5.2-1.8z"/></svg>
    <svg class="scribble-d" viewBox="0 0 64 64"><circle cx="18" cy="20" r="6"/><circle cx="46" cy="18" r="6"/><circle cx="34" cy="46" r="6"/><path d="m23 23 7 17M41 23l-5 17M24 20h16"/></svg>`;
  document.body.prepend(ambience);

  /* A compositor-only reading progress cue for both overview and reports. */
  const progress = document.createElement('div');
  progress.className = 'page-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<div class="page-progress__bar"></div>';
  document.body.prepend(progress);
  const progressBar = qs('.page-progress__bar', progress);

  const header = qs('[data-header]');
  const menuBtn = qs('[data-menu-toggle]');
  const nav = qs('[data-nav]');
  const topBtn = qs('[data-to-top]');

  if (menuBtn && nav) {
    const label = qs('.sr-only', menuBtn);
    const closeMenu = (restoreFocus = false) => {
      const wasOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', 'false');
      nav.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      if (label) label.textContent = 'Mở menu';
      if (restoreFocus && wasOpen) menuBtn.focus();
    };
    const openMenu = () => {
      menuBtn.setAttribute('aria-expanded', 'true');
      nav.classList.add('is-open');
      document.body.classList.add('menu-open');
      if (label) label.textContent = 'Đóng menu';
      requestAnimationFrame(() => qs('a', nav)?.focus({ preventScroll: true }));
    };
    menuBtn.addEventListener('click', () => {
      menuBtn.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu();
    });
    qsa('a', nav).forEach(a => a.addEventListener('click', () => closeMenu()));
    document.addEventListener('click', e => {
      if (!nav.contains(e.target) && !menuBtn.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeMenu(true);
    });
    window.addEventListener('resize', () => { if (innerWidth > 820) closeMenu(); }, { passive: true });
  }

  let scrollTicking = false;
  const updateScrollUI = () => {
    const y = scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 20);
    if (topBtn) topBtn.classList.toggle('is-visible', y > 650);
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
    scrollTicking = false;
  };
  const onScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  updateScrollUI();

  if (topBtn) topBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' }));
  qsa('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  /* Current section in the main navigation, without changing URL semantics. */
  if (nav) {
    const localLinks = qsa('a[href^="#"]', nav)
      .map(a => ({ a, section: qs(a.getAttribute('href')) }))
      .filter(item => item.section);
    if (localLinks.length && 'IntersectionObserver' in window) {
      const navObserver = new IntersectionObserver(entries => {
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        localLinks.forEach(({ a, section }) => {
          const current = section === visible.target;
          a.classList.toggle('is-active', current);
          if (current) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        });
      }, { rootMargin: '-18% 0px -66% 0px', threshold: [0, .12, .3] });
      localLinks.forEach(({ section }) => navObserver.observe(section));
    }
  }

  const revealItems = qsa('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -28px' });
    revealItems.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 4, 3) * 48}ms`;
      observer.observe(el);
    });
  } else revealItems.forEach(el => el.classList.add('is-visible'));

  /* Hero floating decorations fade in after a brief delay. */
  const heroFloatDecor = qs('.hero-float-decor');
  if (heroFloatDecor) {
    if (reduceMotion.matches) heroFloatDecor.classList.add('is-visible');
    else setTimeout(() => heroFloatDecor.classList.add('is-visible'), 500);
  }
  const heroStickers = qs('.hero-stickers');
  if (heroStickers) {
    if (reduceMotion.matches) heroStickers.classList.add('is-visible');
    else setTimeout(() => heroStickers.classList.add('is-visible'), 350);
  }

  /* Light, bounded tilt only on the portrait card and only with a fine pointer. */
  const playerCard = qs('.player-card');
  if (playerCard && finePointer.matches && !reduceMotion.matches) {
    const resetTilt = () => {
      playerCard.classList.remove('is-tilting');
      playerCard.style.setProperty('--tilt-x', '0deg');
      playerCard.style.setProperty('--tilt-y', '0deg');
      playerCard.style.setProperty('--card-lift', '0px');
    };
    playerCard.addEventListener('pointermove', e => {
      const rect = playerCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - .5;
      const y = (e.clientY - rect.top) / rect.height - .5;
      playerCard.classList.add('is-tilting');
      playerCard.style.setProperty('--tilt-x', `${(-y * 5).toFixed(2)}deg`);
      playerCard.style.setProperty('--tilt-y', `${(x * 6).toFixed(2)}deg`);
      playerCard.style.setProperty('--card-lift', '-3px');
    });
    playerCard.addEventListener('pointerleave', resetTilt);
    playerCard.addEventListener('blur', resetTilt, true);
  }

  /* Card lighting remains subtle; updates only while the pointer is over a card. */
  if (finePointer.matches && !reduceMotion.matches) {
    qsa('.project-card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--pointer-x', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
        card.style.setProperty('--pointer-y', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
      });
    });
  }

  // Accessible article TOC generated from real document headings.
  const tocHost = qs('[data-toc-links]');
  if (tocHost) {
    const headings = qsa('.project-article h2, .project-article h3').filter(h => h.textContent.trim() && !h.closest('.content-intro'));
    const used = new Set();
    const slugify = value => {
      let base = value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'muc';
      let id = base, n = 2;
      while (used.has(id) || document.getElementById(id)) id = `${base}-${n++}`;
      used.add(id); return id;
    };
    headings.slice(0, 18).forEach(h => {
      if (!h.id) h.id = slugify(h.textContent);
      const a = document.createElement('a');
      a.href = `#${h.id}`;
      a.textContent = h.textContent.trim();
      a.dataset.target = h.id;
      if (h.tagName === 'H3') a.style.paddingLeft = '18px';
      tocHost.appendChild(a);
    });
    if ('IntersectionObserver' in window && headings.length) {
      const tocLinks = qsa('a[data-target]', tocHost);
      const map = new Map(tocLinks.map(a => [a.dataset.target, a]));
      const tocObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            tocLinks.forEach(a => {
              a.classList.remove('is-current');
              a.removeAttribute('aria-current');
            });
            const a = map.get(entry.target.id);
            if (a) {
              a.classList.add('is-current');
              a.setAttribute('aria-current', 'location');
            }
          }
        });
      }, { rootMargin: '-20% 0px -68% 0px', threshold: 0 });
      headings.forEach(h => tocObserver.observe(h));
    }
  }

  // Image lightbox.
  const dialog = qs('[data-lightbox-dialog]');
  const evidence = qsa('img[data-lightbox="true"]');
  if (dialog && evidence.length && typeof dialog.showModal === 'function') {
    const modalImg = qs('figure img', dialog);
    const caption = qs('figcaption', dialog);
    let index = 0;
    const show = i => {
      index = (i + evidence.length) % evidence.length;
      const source = evidence[index];
      modalImg.src = source.currentSrc || source.src;
      modalImg.alt = source.alt || '';
      const figcap = source.closest('figure')?.querySelector('figcaption');
      caption.textContent = figcap ? figcap.textContent.trim() : source.alt;
    };
    const open = i => { show(i); dialog.showModal(); document.body.style.overflow = 'hidden'; };
    evidence.forEach((img, i) => {
      img.addEventListener('click', () => open(i));
      img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
    });
    qs('.lightbox-close', dialog)?.addEventListener('click', () => dialog.close());
    qs('.lightbox-nav.prev', dialog)?.addEventListener('click', () => show(index - 1));
    qs('.lightbox-nav.next', dialog)?.addEventListener('click', () => show(index + 1));
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => { document.body.style.overflow = ''; modalImg.removeAttribute('src'); });
    dialog.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
  }
})();
