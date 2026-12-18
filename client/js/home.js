/* ==========================================================================
   JP Rocks International — Home Page Controller & Hero Product Carousel
   ========================================================================== */

(async function initHomePage() {
  const {
    apiFetch,
    getSiteContent,
    resolveAssetUrl,
    getCategoryFallbackImage,
    isVideoMedia,
    renderMediaElement,
    escapeHtml,
    animateCounter,
    initScrollReveals,
  } = window.JPRocks;

  const {
    renderHeader,
    renderFooter,
    renderStaffCard,
    bindStaffModalTriggers,
    renderProductCard,
    bindProductModalTriggers,
  } = window.JPRocksUI;

  try {
    const [site, products, staff, partners] = await Promise.all([
      getSiteContent(),
      apiFetch('/api/products'),
      apiFetch('/api/staff'),
      apiFetch('/api/partners'),
    ]);

    renderHeader(site, 'home');
    renderFooter(site);

    // 1. Build Hero Product Carousel Slides
    const activeSlides = (site.heroSlides || []).filter((s) => s.isActive !== false);
    const heroProducts = products.filter((p) => p.featuredInHero);

    // Ensure CMS heroSlides lead, or fall back to hero-featured products if slides are empty
    const slides = activeSlides.length
      ? activeSlides
      : heroProducts.map((p) => ({
          title: p.name,
          subtitle: p.category,
          category: p.category,
          badge: p.badge || 'Featured Product',
          description: p.shortDescription,
          mediaType: p.videoUrl && p.mediaType === 'video' ? 'video' : 'image',
          imageUrl: p.imageUrl,
          videoUrl: p.videoUrl || '',
          posterUrl: p.imageUrl,
          ctaText: 'View Product Details',
          ctaLink: `/products.html?category=${encodeURIComponent(p.category)}`,
        }));

    setupHeroCarousel(slides, site.heroSettings?.autoplayIntervalMs || 5500);

    // 2. Stats Strip with Animated Counters
    const statsStrip = document.getElementById('statsStrip');
    const stats = site.stats || [];
    statsStrip.innerHTML = stats
      .map(
        (st, idx) => `
        <div class="stat-card" data-reveal="up" data-delay="${idx * 80}">
          <span class="stat-value" data-target="${escapeHtml(st.value)}" data-suffix="${escapeHtml(
          st.suffix || ''
        )}">0</span>
          <span class="stat-label">${escapeHtml(st.label)}</span>
        </div>
      `
      )
      .join('');

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            animateCounter(el, el.dataset.target, el.dataset.suffix || '');
            counterObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.4 }
    );
    document.querySelectorAll('.stat-value').forEach((el) => counterObserver.observe(el));

    // 2b. Dual Parallel Sliding "Brands We Work With" Logo Marquee
    const bm = site.brandMarquee || {};
    document.getElementById('marqueeEyebrow').textContent =
      bm.eyebrow || 'Global Supply & OEM Network';
    document.getElementById('marqueeTitle').textContent = bm.title || 'Brands We Work With';
    document.getElementById('marqueeSubtitle').textContent = bm.subtitle || '';

    const buildBrandCards = (list) =>
      [...list, ...list]
        .map(
          (b) => `
          <a class="marquee-brand-card" href="${escapeHtml(b.href || '/products.html')}">
            <img src="${escapeHtml(resolveAssetUrl(b.logoUrl))}" alt="${escapeHtml(
            b.name
          )}" loading="lazy" />
            <div class="marquee-brand-meta">
              <strong>${escapeHtml(b.name)}</strong>
              <span>${escapeHtml(b.category || 'Authorized Partner')}</span>
            </div>
          </a>`
        )
        .join('');

    const topBrands = bm.topRowBrands?.length
      ? bm.topRowBrands
      : partners.slice(0, 4).map((p) => ({
          name: p.name,
          category: p.category,
          logoUrl: p.logoUrl || '/assets/logos/empolo.svg',
          href: '/partners.html',
        }));
    const bottomBrands = bm.bottomRowBrands?.length
      ? bm.bottomRowBrands
      : [...topBrands].reverse();

    document.getElementById('marqueeTopTrack').innerHTML = buildBrandCards(topBrands);
    document.getElementById('marqueeBottomTrack').innerHTML = buildBrandCards(bottomBrands);

    // 2c. Media, Image & Video Showcase Reels
    const ms = site.mediaShowcase || {};
    document.getElementById('showcaseEyebrow').textContent =
      ms.eyebrow || 'Visual Experience • Photo & Video Showcase';
    document.getElementById('showcaseTitle').textContent =
      ms.title || 'Experience Every Finish Before You Build';
    document.getElementById('showcaseSubtitle').textContent = ms.subtitle || '';

    const reels = ms.reels || [];
    document.getElementById('mediaReelsGrid').innerHTML = reels
      .slice(0, 5)
      .map((reel, idx) => {
        const mediaHtml = renderMediaElement({
          url: reel.mediaUrl,
          posterUrl: reel.posterUrl,
          mediaType: reel.mediaType,
          category: reel.tag,
          alt: reel.title,
          autoplay: true,
          muted: true,
          loop: true,
          controls: false,
          width: idx === 0 ? 1400 : 900,
        });
        return `
          <a href="${escapeHtml(reel.linkUrl || '/products.html')}" class="media-reel-card ${
          idx === 0 ? 'featured-reel' : ''
        }" data-reveal="up" data-delay="${idx * 75}">
            ${mediaHtml}
            ${
              reel.mediaType === 'video'
                ? `<span class="media-video-pill">▶ Video Reel</span>`
                : ''
            }
            <div class="media-reel-overlay">
              <span class="media-reel-tag">${escapeHtml(reel.tag || 'Showcase')}</span>
              <h3 style="font-family:var(--font-display); font-size:${
                idx === 0 ? '1.85rem' : '1.25rem'
              }; margin:0 0 0.25rem; line-height:1.15;">${escapeHtml(reel.title)}</h3>
              <p style="margin:0; font-size:0.84rem; color:#eadde0;">${escapeHtml(
                reel.subtitle || ''
              )}</p>
            </div>
          </a>`;
      })
      .join('');

    // 3. About Preview & Showroom Media (Cloudinary Image or Video)
    document.getElementById('aboutHeadline').textContent = site.about?.headline || '';
    const introParagraphs = String(site.about?.intro || '').split('\n\n');
    document.getElementById('aboutIntro').textContent = introParagraphs[0] || '';
    const showroomBox = document.getElementById('homeShowroomMedia');
    if (showroomBox && site.about?.showroomMediaUrl) {
      showroomBox.innerHTML = renderMediaElement({
        url: site.about.showroomMediaUrl,
        mediaType: site.about.showroomMediaType,
        alt: 'JP Rocks International Showroom',
        style: 'width:100%; height:100%; object-fit:cover;',
        controls: site.about.showroomMediaType === 'video',
      });
    }

    // 4. What We Offer (Media-Backed Architectural Pillars)
    const offeringsGrid = document.getElementById('offeringsGrid');
    offeringsGrid.innerHTML = (site.offerings || [])
      .map((off, idx) => {
        const mediaHtml = renderMediaElement({
          url: off.imageUrl || getCategoryFallbackImage(off.title),
          mediaType: off.mediaType,
          category: off.title,
          alt: off.title,
          autoplay: true,
          muted: true,
          loop: true,
          width: 900,
        });
        return `
        <article class="card pillar-card" data-reveal="up" data-delay="${idx * 90}">
          <div class="offering-media-header">
            ${mediaHtml}
            <span class="offering-media-badge">${escapeHtml(off.number || `0${idx + 1}`)}</span>
          </div>
          <h3 class="heading-md">${escapeHtml(off.title)}</h3>
          <p style="color:var(--text-secondary); font-size:0.94rem; margin:0;">${escapeHtml(
            off.summary
          )}</p>
          <ul class="pillar-items">
            ${(off.items || [])
              .map(
                (item) => `
                <li>
                  <strong>${escapeHtml(item.name)}:</strong> ${escapeHtml(item.description)}
                </li>`
              )
              .join('')}
          </ul>
        </article>
      `;
      })
      .join('');

    // 5. Featured Products
    const featured = products.filter((p) => p.isFeatured).slice(0, 6);
    const displayProducts = featured.length ? featured : products.slice(0, 6);
    const featuredGrid = document.getElementById('featuredProductsGrid');
    featuredGrid.innerHTML = displayProducts.map((p, i) => renderProductCard(p, i)).join('');
    bindProductModalTriggers(featuredGrid, products);

    // 6. MD/CEO Message
    document.getElementById('mdQuoteTitle').textContent =
      site.about?.mdQuoteTitle || 'Message from the MD/CEO';
    document.getElementById('mdQuoteBody').textContent = `“${site.about?.mdQuote || ''}”`;
    document.getElementById('mdQuoteAuthor').textContent =
      site.about?.mdQuoteAuthor || 'High Chief Declan Oguine';
    document.getElementById('mdQuoteRole').textContent =
      site.about?.mdQuoteRole || 'Managing Director & Chief Executive Officer';
    if (site.about?.mdImageUrl) {
      document.getElementById('mdPortraitImg').src = resolveAssetUrl(site.about.mdImageUrl);
    }

    // 7. Executive Leadership Staff Cards
    const homeStaffGrid = document.getElementById('homeStaffGrid');
    homeStaffGrid.innerHTML = staff.slice(0, 3).map((m, i) => renderStaffCard(m, i)).join('');
    bindStaffModalTriggers(homeStaffGrid, staff);

    // 8. Why Choose Us
    const whyGrid = document.getElementById('whyChooseGrid');
    whyGrid.innerHTML = (site.whyChooseUs || [])
      .map(
        (item, idx) => `
        <article class="card" style="padding:1.85rem;" data-reveal="up" data-delay="${idx * 75}">
          <div style="width:42px; height:42px; border-radius:10px; background:var(--wine-tint); color:var(--wine); display:grid; place-items:center; font-weight:800; margin-bottom:1rem;">
            0${idx + 1}
          </div>
          <h3 class="heading-md" style="font-size:1.3rem;">${escapeHtml(item.title)}</h3>
          <p style="color:var(--text-secondary); font-size:0.93rem; margin:0;">${escapeHtml(
            item.description
          )}</p>
        </article>
      `
      )
      .join('');

    // 9. Partners Preview with Logos
    const partnersGrid = document.getElementById('homePartnersGrid');
    partnersGrid.innerHTML = partners
      .slice(0, 3)
      .map(
        (pt, idx) => `
        <article class="card" style="padding:1.85rem; display:flex; flex-direction:column;" data-reveal="up" data-delay="${idx * 85}">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; margin-bottom:1rem;">
            ${
              pt.logoUrl
                ? `<img src="${escapeHtml(resolveAssetUrl(pt.logoUrl))}" alt="${escapeHtml(
                    pt.name
                  )}" style="height:40px; max-width:140px; object-fit:contain;" />`
                : `<strong style="color:var(--wine);">${escapeHtml(pt.name)}</strong>`
            }
            <span class="staff-tag" style="background:var(--wine-tint); color:var(--wine); border-color:var(--wine-soft);">
              ${escapeHtml(pt.partnershipTier || pt.country || 'Partner')}
            </span>
          </div>
          <h3 class="heading-md" style="margin-top:0.25rem;">${escapeHtml(pt.name)}</h3>
          <p style="font-size:0.84rem; font-weight:700; color:var(--gold); margin:0 0 0.65rem;">
            ${escapeHtml(pt.category)}
          </p>
          <p style="color:var(--text-secondary); font-size:0.92rem; margin:0;">${escapeHtml(
            pt.description
          )}</p>
        </article>
      `
      )
      .join('');

    initScrollReveals();
  } catch (err) {
    console.error('[Home Init Error]', err);
  }

  /* ========================================================================
     Hero Product Carousel Engine
     ======================================================================== */
  function setupHeroCarousel(slides, intervalMs) {
    const slidesEl = document.getElementById('heroSlides');
    const dotsEl = document.getElementById('heroDots');
    const progressEl = document.getElementById('heroProgressBar');
    const carouselEl = document.getElementById('heroCarousel');

    if (!slides.length) return;

    slidesEl.innerHTML = slides
      .map((s, idx) => {
        const isVid = isVideoMedia(s.videoUrl || s.imageUrl, s.mediaType);
        const mediaHtml = renderMediaElement({
          url: s.imageUrl,
          videoUrl: s.videoUrl,
          posterUrl: s.posterUrl || s.imageUrl,
          mediaType: s.mediaType,
          alt: s.title,
          autoplay: idx === 0,
          muted: true,
          loop: true,
          controls: false,
          width: 1400,
        });
        return `
        <article class="hero-slide ${idx === 0 ? 'active' : ''}" data-index="${idx}">
          <div class="hero-content">
            <span class="hero-badge">${escapeHtml(s.badge || 'JP Rocks Flagship')}</span>
            <div class="hero-subtitle">${escapeHtml(s.subtitle || s.category || '')}</div>
            <h1 class="hero-title">${escapeHtml(s.title)}</h1>
            <p class="hero-desc">${escapeHtml(s.description || '')}</p>
            <div class="hero-actions">
              <a href="${escapeHtml(s.ctaLink || '/products.html')}" class="btn btn-primary">
                ${escapeHtml(s.ctaText || 'Explore Products')}
              </a>
              <a href="/contact.html" class="btn btn-outline">Request Consultation</a>
            </div>
          </div>
          <div class="hero-media">
            ${mediaHtml}
            ${
              isVid
                ? `<button type="button" class="hero-mute-btn" aria-label="Toggle video sound">Muted • Unmute</button>`
                : ''
            }
            <div class="hero-media-tag">${escapeHtml(s.category || 'JP Rocks Catalog')}</div>
          </div>
        </article>
      `;
      })
      .join('');

    slidesEl.querySelectorAll('.hero-mute-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const vid = btn.closest('.hero-media')?.querySelector('video');
        if (!vid) return;
        vid.muted = !vid.muted;
        btn.textContent = vid.muted ? 'Muted • Unmute' : 'Sound On • Mute';
      });
    });

    dotsEl.innerHTML = slides
      .map(
        (_, idx) =>
          `<button class="hero-dot ${idx === 0 ? 'active' : ''}" data-slide="${idx}" aria-label="Go to slide ${
            idx + 1
          }"></button>`
      )
      .join('');

    let current = 0;
    let timer = null;
    let progressTimer = null;
    let paused = false;

    const slideNodes = slidesEl.querySelectorAll('.hero-slide');
    const dotNodes = dotsEl.querySelectorAll('.hero-dot');

    function resetProgress() {
      clearInterval(progressTimer);
      progressEl.style.width = '0%';
      const start = performance.now();
      progressTimer = setInterval(() => {
        if (paused) return;
        const pct = Math.min(100, ((performance.now() - start) / intervalMs) * 100);
        progressEl.style.width = `${pct}%`;
      }, 40);
    }

    function goTo(index) {
      const prevVid = slideNodes[current].querySelector('video');
      if (prevVid) prevVid.pause();

      slideNodes[current].classList.remove('active');
      dotNodes[current].classList.remove('active');
      current = (index + slides.length) % slides.length;
      slideNodes[current].classList.add('active');
      dotNodes[current].classList.add('active');

      const nextVid = slideNodes[current].querySelector('video');
      if (nextVid) {
        nextVid.play().catch(() => {});
      }
      resetProgress();
    }

    function restartAutoplay() {
      clearInterval(timer);
      resetProgress();
      timer = setInterval(() => {
        if (!paused) goTo(current + 1);
      }, intervalMs);
    }

    document.getElementById('heroPrevBtn').addEventListener('click', () => {
      goTo(current - 1);
      restartAutoplay();
    });
    document.getElementById('heroNextBtn').addEventListener('click', () => {
      goTo(current + 1);
      restartAutoplay();
    });
    dotNodes.forEach((dot) => {
      dot.addEventListener('click', () => {
        goTo(Number(dot.dataset.slide));
        restartAutoplay();
      });
    });

    carouselEl.addEventListener('mouseenter', () => {
      paused = true;
    });
    carouselEl.addEventListener('mouseleave', () => {
      paused = false;
    });

    restartAutoplay();
  }
})();
