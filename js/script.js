/* ============================================================
   SUNRISE COLLEGE – script.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* =========================================================
     1. HAMBURGER MENU (mobile toggle)
     ========================================================= */
  const hamburger = document.getElementById('hamburger');
  const menuBar = document.getElementById('menuBar');
  const menuClose = document.getElementById('menuClose');

  function toggleMenu(forceClose = false) {
    if (forceClose) {
      menuBar.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    } else {
      const isOpen = menuBar.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
    }
  }

  if (hamburger && menuBar) {
    hamburger.addEventListener('click', () => toggleMenu());
  }

  if (menuClose) {
    menuClose.addEventListener('click', () => toggleMenu(true));
  }

  /* =========================================================
     2. MOBILE SUBMENU TOGGLE (Click to open/close)
     ========================================================= */
  const hasDropItems = document.querySelectorAll('.has-drop');

  hasDropItems.forEach(item => {
    const link = item.querySelector('a');
    if (link) {
      link.addEventListener('click', (e) => {
        // Only trigger click logic if we are in mobile view (width <= 767px)
        if (window.innerWidth <= 767) {
          e.preventDefault(); // Prevent navigation on first click if it's a parent
          e.stopPropagation();

          const isActive = item.classList.contains('active-drop');

          // Close all other dropdowns at the same level (optional, but cleaner)
          const siblings = item.parentElement.querySelectorAll('.has-drop');
          siblings.forEach(sib => {
            if (sib !== item) sib.classList.remove('active-drop');
          });

          // Toggle current
          item.classList.toggle('active-drop', !isActive);
        }
      });
    }
  });

  // Close mobile menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!menuBar.contains(e.target) && !hamburger.contains(e.target)) {
      menuBar.classList.remove('open');
      hamburger.classList.remove('open');
      hasDropItems.forEach(i => i.classList.remove('open-sub'));
    }
  });

  /* =========================================================
     3. IMAGE SLIDER
     ========================================================= */
  const track = document.getElementById('sliderTrack');
  const slides = track ? track.querySelectorAll('.slide') : [];
  const total = slides.length;

  if (!track || total === 0) return;

  let current = 0;
  let autoTimer = null;

  // --- Build dot navigation ---
  const dotsWrapper = document.getElementById('slDots');
  const dots = [];

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'sl-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrapper.appendChild(dot);
    dots.push(dot);
  });

  // --- Core: go to slide ---
  function goTo(index) {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;

    // Reset animation on active slide content
    const activeContent = slides[current].querySelector('.slide-content');
    if (activeContent) {
      activeContent.style.animation = 'none';
      // Force reflow
      void activeContent.offsetWidth;
      activeContent.style.animation = '';
    }

    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  // --- Previous / Next buttons ---
  document.getElementById('slPrev')?.addEventListener('click', () => {
    goTo(current - 1);
    resetAuto();
  });

  document.getElementById('slNext')?.addEventListener('click', () => {
    goTo(current + 1);
    resetAuto();
  });

  // --- Auto-play ---
  function startAuto() {
    autoTimer = setInterval(() => goTo(current + 1), 5000);
  }

  function resetAuto() {
    clearInterval(autoTimer);
    startAuto();
  }

  // --- Pause on hover ---
  const sliderSection = document.querySelector('.slider-section');
  sliderSection?.addEventListener('mouseenter', () => clearInterval(autoTimer));
  sliderSection?.addEventListener('mouseleave', startAuto);

  // --- Touch / swipe support ---
  let touchStartX = 0;

  sliderSection?.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  sliderSection?.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      goTo(diff > 0 ? current + 1 : current - 1);
      resetAuto();
    }
  }, { passive: true });

  // --- Keyboard navigation ---
  sliderSection?.setAttribute('tabindex', '0');
  sliderSection?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { goTo(current - 1); resetAuto(); }
    if (e.key === 'ArrowRight') { goTo(current + 1); resetAuto(); }
  });

  // --- Init ---
  goTo(0);
  startAuto();


  /* =========================================================
     4. STICKY MENU LOGIC ON SCROLL
     ========================================================= */
  const header = document.querySelector('.combined-navbar');
  const topBar = document.querySelector('.top-bar');

  function handleScroll() {
    if (!header) return;

    // threshold should be the height of the top-bar
    const threshold = topBar ? topBar.offsetHeight : 40;

    if (window.scrollY > threshold) {
      header.classList.add('header-scrolled');
      document.body.classList.add('nav-is-sticky');
    } else {
      header.classList.remove('header-scrolled');
      document.body.classList.remove('nav-is-sticky');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Initial check


  /* =========================================================
     5. SCROLL-IN ANIMATIONS (Intersection Observer)
     ========================================================= */
  const animTargets = document.querySelectorAll(
    '.col-card, .news-card, .two-col-section, .news-section .news-header'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  // Add base styles for animation
  const style = document.createElement('style');
  style.textContent = `
    .col-card,
    .news-card,
    .news-header {
      opacity: 0;
      transform: translateY(28px);
      transition: opacity .55s ease, transform .55s ease;
    }
    .col-card.visible,
    .news-card.visible,
    .news-header.visible {
      opacity: 1;
      transform: translateY(0);
    }
    /* Stagger news cards */
    .news-card:nth-child(2) { transition-delay: .1s; }
    .news-card:nth-child(3) { transition-delay: .18s; }
    .news-card:nth-child(4) { transition-delay: .06s; }
    .news-card:nth-child(5) { transition-delay: .14s; }
    .news-card:nth-child(6) { transition-delay: .22s; }
  `;
  document.head.appendChild(style);

  animTargets.forEach(el => observer.observe(el));


  /* =========================================================
     6. ACTIVE MENU HIGHLIGHT on scroll position
     ========================================================= */
  // Simple highlight: mark nav item active based on URL hash or
  // just provide a hover-only experience (already styled in CSS).

  /* =========================================================
     7. VIGNETTE WINDOWS CAROUSEL (News Section)
     ========================================================= */
  (function () {
    const CARDS = [
      { label: 'Annual Science Symposium 2024', img: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&q=80', bg: 'linear-gradient(160deg,#e8e0d0,#c5b89a)' },
      { label: 'NAAC Peer Team Visit', img: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&q=80', bg: 'linear-gradient(160deg,#3d2060,#7c2d8e 60%,#b06fc0)' },
      { label: 'Cultural Fest — Utsav 2024', img: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=80', bg: 'linear-gradient(160deg,#2d5a27,#4a8c3f 60%,#82b87a)' },
      { label: 'Admissions Open 2024–25', img: 'https://images.unsplash.com/photo-1547153760-18fc86324498?w=400&q=80', bg: 'linear-gradient(160deg,#1a1040,#5c2d80 60%,#9b4fae)' },
      { label: 'International Research Conf', img: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=400&q=80', bg: 'linear-gradient(160deg,#303030,#555 60%,#888)' },
      { label: 'Placement Drive — Record', img: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&q=80', bg: 'linear-gradient(160deg,#0a2a4a,#1a6fa0 60%,#4ab8e0)' },
      { label: 'Sports Meet Winners', img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80', bg: 'linear-gradient(160deg,#2a0a0a,#8c1a1a 60%,#c06040)' },
      { label: 'Alumni Association Meet', img: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400&q=80', bg: 'linear-gradient(160deg,#1a3a1a,#3a7a3a 60%,#70c070)' },
    ];
    const N = CARDS.length;
    const ANIM_DUR = 700; // ms
    const EASING = 'cubic-bezier(0.65, 0, 0.35, 1)';

    /* ─── Layout Settings ────────────────────────────────────────── */
    function getLayout() {
      const isMobile = window.innerWidth < 768;
      return {
        visible: isMobile ? 3 : 5,
        slots: isMobile ? [
          { pct: -30, top: 40, w: 140, h: 180 },
          { pct: 50, top: 60, w: 200, h: 240, center: true },
          { pct: 120, top: 40, w: 140, h: 180, fromRight: true },
        ] : [
          { pct: 2, top: 20, w: 220, h: 240 },
          { pct: 22, top: 80, w: 230, h: 260 },
          { pct: 50, top: 150, w: 220, h: 235, center: true },
          { pct: 78, top: 80, w: 230, h: 250, fromRight: true },
          { pct: 98, top: 20, w: 220, h: 250, fromRight: true },
        ]
      };
    }

    /* ─── Full (instant) render ─────────────────────────────────────── */
    function fullRender() {
      stage.innerHTML = '';
      const W = stage.offsetWidth;
      const layout = getLayout();
      for (let s = 0; s < layout.visible; s++) {
        const el = makeCard(idx(offset + s));
        placeCard(el, layout.slots[s], W);
        el.style.opacity = '1';
        stage.appendChild(el);
      }
      updateDots();
    }

    /* ─── Animated advance (slide left by one) ──────────────────────── */
    function advance() {
      if (animating) return;
      animating = true;

      const W = stage.offsetWidth;
      const cards = [...stage.querySelectorAll('.card')];
      const layout = getLayout();

      // New incoming card — start off the right edge
      const incomingDataIdx = idx(offset + layout.visible);
      const incoming = makeCard(incomingDataIdx);
      const lastSlot = layout.slots[layout.visible - 1];
      const lastPos = slotStyle(lastSlot, W);
      const wrap = incoming.querySelector('.card-img-wrap');
      wrap.style.width = lastSlot.w + 'px';
      wrap.style.height = lastSlot.h + 'px';
      incoming.style.left = (W + 60) + 'px';
      incoming.style.top = lastPos.top + 'px';
      incoming.style.opacity = '0';
      incoming.style.transition = 'none';
      stage.appendChild(incoming);

      // Force reflow
      incoming.getBoundingClientRect();

      const transition = `left ${ANIM_DUR}ms ${EASING}, top ${ANIM_DUR}ms ${EASING}, opacity ${ANIM_DUR}ms ease`;

      // Animate existing cards
      cards.forEach((card, s) => {
        card.style.transition = transition;
        if (s === 0) {
          // Slide out to left
          card.style.left = (-layout.slots[0].w - 60) + 'px';
          card.style.opacity = '0';
        } else {
          const target = slotStyle(layout.slots[s - 1], W);
          card.style.left = target.left + 'px';
          card.style.top = target.top + 'px';
          // resize the wrap to the new slot
          const cw = card.querySelector('.card-img-wrap');
          cw.style.transition = `width ${ANIM_DUR}ms ${EASING}, height ${ANIM_DUR}ms ${EASING}`;
          cw.style.width = layout.slots[s - 1].w + 'px';
          cw.style.height = layout.slots[s - 1].h + 'px';
        }
      });

      // Animate incoming card
      incoming.style.transition = transition;
      incoming.style.left = lastPos.left + 'px';
      incoming.style.opacity = '1';

      setTimeout(() => {
        if (cards[0]) cards[0].remove(); // remove outgoing
        offset = idx(offset + 1);
        updateDots();
        animating = false;
      }, ANIM_DUR + 80);
    }

    const stage = document.getElementById('stage');
    const dotsEl = document.getElementById('dots');

    if (!stage || !dotsEl) return;

    let offset = 0;
    let animating = false;
    let timer;

    /* ─── Helpers ─────────────────────────────────────────────────── */
    function idx(i) { return ((i % N) + N) % N; }

    function slotStyle(s, stageW) {
      let left;
      if (s.center) {
        left = stageW * 0.50 - s.w / 2;
      } else if (s.fromRight) {
        left = stageW * (s.pct / 100) - s.w;
      } else {
        left = stageW * (s.pct / 100);
      }
      return { left: Math.round(left), top: s.top };
    }

    /* ─── Card factory ─────────────────────────────────────────────── */
    function makeCard(dataIdx) {
      const d = CARDS[dataIdx];
      const el = document.createElement('div');
      el.className = 'card';
      el.innerHTML = `
        <div class="card-img-wrap" style="background:${d.bg}">
          <img src="${d.img}" alt="${d.label}" onerror="this.style.display='none'"/>
          <span class="arrow-badge">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M7 17L17 7M17 7H7M17 7v10"
                stroke="#fff" stroke-width="2.5"
                stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            </svg>
          </span>
        </div>
        <span class="card-label">${d.label}</span>`;

      // 3-D tilt on hover
      const wrap = el.querySelector('.card-img-wrap');
      el.addEventListener('mousemove', e => {
        const r = wrap.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        const dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        wrap.style.transform = `scale(1.05) translateY(-6px) rotateY(${dx * 5}deg) rotateX(${-dy * 5}deg)`;
      });
      el.addEventListener('mouseleave', () => { wrap.style.transform = ''; });

      return el;
    }

    /* Position a card at a slot (instant, no transition) */
    function placeCard(el, s, stageW) {
      const pos = slotStyle(s, stageW);
      const wrap = el.querySelector('.card-img-wrap');
      wrap.style.width = s.w + 'px';
      wrap.style.height = s.h + 'px';
      el.style.left = pos.left + 'px';
      el.style.top = pos.top + 'px';
      el.style.transition = 'none';
    }

    /* ─── Dots ─────────────────────────────────────────────────────── */
    CARDS.forEach((_, i) => {
      const d = document.createElement('div');
      d.className = 'dot';
      d.addEventListener('click', () => {
        if (!animating && i !== offset) { clearInterval(timer); offset = i; fullRender(); startTimer(); }
      });
      dotsEl.appendChild(d);
    });

    function updateDots() {
      dotsEl.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === offset));
    }

    /* ─── Timer ─────────────────────────────────────────────────────── */
    function startTimer() { timer = setInterval(advance, 1500); }

    // Pause on hover
    stage.addEventListener('mouseenter', () => clearInterval(timer));
    stage.addEventListener('mouseleave', () => { if (!animating) startTimer(); });

    // Window resize handling
    window.addEventListener('resize', () => {
      if (!animating) fullRender();
    });

    /* ─── Boot ──────────────────────────────────────────────────────── */
    fullRender();
    startTimer();
  })();

  /* =========================================================
       8. FAN STATS SECTION – circle hover → content switch
       ========================================================= */
  (function () {
    const fanCards = document.querySelectorAll('.fan-card');
    const contentMap = {
      'ug': document.getElementById('fc-ug'),
      'pg': document.getElementById('fc-pg'),
      'mphil': document.getElementById('fc-mphil'),
      'phd': document.getElementById('fc-phd'),
      'students': document.getElementById('fc-students'),
    };

    if (!fanCards.length) return;

    function activateCard(card) {
      fanCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      const target = card.dataset.target;
      Object.values(contentMap).forEach(panel => {
        if (panel) panel.classList.remove('active');
      });
      if (contentMap[target]) contentMap[target].classList.add('active');
    }

    fanCards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        if (window.innerWidth > 767) activateCard(card);
      });
      card.addEventListener('click', () => activateCard(card));
    });
  })();




  /* =====================================================
       TAB SWITCHING – About / Principal
    ====================================================== */
  (function () {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    function showTab(name) {
      tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === name));
      tabPanels.forEach(p => p.classList.toggle('active', p.id === 'tab-' + name));
    }

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        showTab(btn.dataset.tab);
      });
    });
  })();

  /* =====================================================
     COMBINED NEWS & EVENTS SLIDER
  ====================================================== */
  (function () {
    const slideTrack = document.getElementById('combinedSlider');
    const slides = document.querySelectorAll('#combinedSlider .nea-slide');
    const dotsWrap = document.getElementById('combinedDots');
    const btnPrev = document.getElementById('cPrev');
    const btnNext = document.getElementById('cNext');
    if (!slideTrack || !slides.length || !dotsWrap) return;

    let cur = 0;
    const dots = [];

    slides.forEach((_, i) => {
      const d = document.createElement('button');
      d.className = 'ne-dot' + (i === 0 ? ' active' : '');
      d.addEventListener('click', () => { go(i); reset(); });
      dotsWrap.appendChild(d);
      dots.push(d);
    });

    function go(n) {
      dots[cur].classList.remove('active');
      cur = (n + slides.length) % slides.length;
      dots[cur].classList.add('active');
      slideTrack.style.transform = `translateX(-${cur * 100}%)`;
    }

    function reset() { clearInterval(t); t = setInterval(() => go(cur + 1), 4000); }
    let t = setInterval(() => go(cur + 1), 4000);

    const container = document.querySelector('.nea-slider-container');
    if (container) {
      container.addEventListener('mouseenter', () => clearInterval(t));
      container.addEventListener('mouseleave', reset);
    }

    if (btnPrev && btnNext) {
      btnPrev.addEventListener('click', () => { go(cur - 1); reset(); });
      btnNext.addEventListener('click', () => { go(cur + 1); reset(); });
    }
  })();


  /* =====================================================
     FOOTER REVEAL – slide up from bottom on scroll
  ====================================================== */
  const siteFooter = document.getElementById('siteFooter');
  if (siteFooter) {
    const footerObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          siteFooter.classList.add('footer-visible');
          footerObs.unobserve(siteFooter);
        }
      });
    }, { threshold: 0.05 });
    footerObs.observe(siteFooter);
  }

  /* =====================================================
     ZIGZAG CIRCLES – pop animation & number counter
  ====================================================== */
  document.querySelectorAll('.zz-circle').forEach(circle => {
    // Prep the number for animation
    const h3 = circle.querySelector('h3');
    if (h3) {
      const text = h3.innerText.trim();
      const match = text.match(/^(\D*)(\d+)(\D*)$/);
      if (match) {
        h3.dataset.prefix = match[1];
        h3.dataset.target = match[2];
        h3.dataset.suffix = match[3];
        h3.innerText = match[1] + "0" + match[3];
      }
    }

    const zzObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.animationPlayState = 'running';

          // Animate the number
          const numEl = entry.target.querySelector('h3');
          if (numEl && numEl.dataset.target) {
            let startNum = 0;
            const targetNum = parseInt(numEl.dataset.target, 10);
            const duration = 2000;
            const steps = 60;
            const stepTime = Math.max(16, Math.floor(duration / steps));
            const increment = targetNum / steps;

            const timer = setInterval(() => {
              startNum += increment;
              if (startNum >= targetNum) {
                startNum = targetNum;
                clearInterval(timer);
              }
              numEl.innerText = (numEl.dataset.prefix || '') + Math.floor(startNum) + (numEl.dataset.suffix || '');
            }, stepTime);
          }

          zzObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    zzObs.observe(circle);
  });

  /* ── Footer Reveal Logic ──────────────────────────────────── */
  function initFooterReveal() {
    const footer = document.querySelector('.site-footer');
    const main = document.getElementById('mainContent');
    if (!footer || !main) return;

    function syncFooterHeight() {
      const h = footer.offsetHeight;
      document.documentElement.style.setProperty('--footer-height', h + 'px');
    }

    syncFooterHeight();
    window.addEventListener('resize', syncFooterHeight);
    // Periodically sync to catch dynamically loaded content or layout shifts
    setTimeout(syncFooterHeight, 500);
    setTimeout(syncFooterHeight, 1500);
  }

  initFooterReveal();

});

