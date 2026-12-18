/* ==========================================================================
   JP Rocks International — Shared UI Components (Navbar, Footer, Cards, Modals)
   ========================================================================== */

(function (global) {
  const {
    ICONS,
    escapeHtml,
    resolveAssetUrl,
    getCategoryFallbackImage,
    isVideoMedia,
    getVideoPosterUrl,
    renderMediaElement,
    apiFetch,
    showToast,
    initScrollReveals,
  } = global.JPRocks;

  function renderLogoMark(brand) {
    if (brand?.logoUrl) {
      return `<img src="${escapeHtml(resolveAssetUrl(brand.logoUrl))}" alt="${escapeHtml(
        brand.companyName || 'JP Rocks International'
      )} Logo" />`;
    }
    return `
      <svg width="26" height="26" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M18 3L31 10.5V25.5L18 33L5 25.5V10.5L18 3Z" stroke="#FFFFFF" stroke-width="2.2"/>
        <path d="M12 23V13H15.5C17.4 13 18.6 14 18.6 15.6C18.6 17.2 17.4 18.2 15.5 18.2H14V23H12Z" fill="#FFFFFF"/>
        <path d="M20 23V13H23.6C25.4 13 26.5 13.9 26.5 15.4C26.5 16.6 25.7 17.5 24.4 17.8L26.8 23H24.6L22.5 18.1H21.9V23H20Z" fill="#E5C787"/>
      </svg>
    `;
  }

  function renderHeader(site, activePage = 'home') {
    const brand = site?.brand || {};
    const companyName = brand.companyName || 'JP Rocks International';
    const isAboutGroup = activePage === 'about' || activePage === 'staff';

    let progress = document.querySelector('.scroll-progress');
    if (!progress) {
      progress = document.createElement('div');
      progress.className = 'scroll-progress';
      document.body.prepend(progress);
    }

    const headerTarget = document.getElementById('site-header');
    if (!headerTarget) return;

    headerTarget.className = 'site-header';
    headerTarget.innerHTML = `
      <div class="container nav-inner">
        <a href="/index.html" class="brand-logo" aria-label="${escapeHtml(companyName)} Home">
          <span class="brand-mark">${renderLogoMark(brand)}</span>
          <span class="brand-text">
            <span class="brand-name">${escapeHtml(companyName)}</span>
            <span class="brand-sub">Est. ${escapeHtml(brand.foundedYear || 2014)} • Nigeria</span>
          </span>
        </a>

        <button class="mobile-toggle" id="mobileNavToggle" aria-label="Toggle Menu" aria-expanded="false">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        <ul class="nav-links" id="mainNavLinks">
          <li class="nav-item">
            <a href="/index.html" class="nav-link ${activePage === 'home' ? 'active' : ''}">Home</a>
          </li>
          <li class="nav-item">
            <a href="/about.html" class="nav-link ${isAboutGroup ? 'active' : ''}">
              About Us ${ICONS.chevronDown}
            </a>
            <div class="nav-dropdown">
              <a href="/about.html">
                Company Profile &amp; Story
                <span>History, Mission, Vision &amp; Values</span>
              </a>
              <a href="/staff.html">
                Staff &amp; Executive Profiles
                <span>Leadership &amp; Management Team</span>
              </a>
            </div>
          </li>
          <li class="nav-item">
            <a href="/products.html" class="nav-link ${activePage === 'products' ? 'active' : ''}">Products</a>
          </li>
          <li class="nav-item">
            <a href="/partners.html" class="nav-link ${activePage === 'partners' ? 'active' : ''}">Our Partners</a>
          </li>
          <li class="nav-item">
            <a href="/gallery.html" class="nav-link ${activePage === 'gallery' ? 'active' : ''}">Showroom &amp; Gallery</a>
          </li>
          <li class="nav-item">
            <a href="/contact.html" class="nav-link ${activePage === 'contact' ? 'active' : ''}">Contact</a>
          </li>
        </ul>
      </div>
    `;

    const toggleBtn = document.getElementById('mobileNavToggle');
    const navList = document.getElementById('mainNavLinks');
    toggleBtn?.addEventListener('click', () => {
      const open = navList.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(open));
    });

    // Scroll effects (sticky elevation, progress bar, back-to-top)
    let backTop = document.getElementById('backToTopBtn');
    if (!backTop) {
      backTop = document.createElement('button');
      backTop.id = 'backToTopBtn';
      backTop.className = 'back-to-top';
      backTop.setAttribute('aria-label', 'Back to top');
      backTop.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="18 15 12 9 6 15"/></svg>';
      backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
      document.body.appendChild(backTop);
    }

    const onScroll = () => {
      const scrollY = window.scrollY;
      headerTarget.classList.toggle('scrolled', scrollY > 18);
      backTop.classList.toggle('visible', scrollY > 360);
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      if (docH > 0) {
        progress.style.width = `${Math.min(100, (scrollY / docH) * 100)}%`;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function renderFooter(site) {
    const footerTarget = document.getElementById('site-footer');
    if (!footerTarget) return;

    const brand = site?.brand || {};
    const contact = site?.contact || {};
    const footer = site?.footer || {};
    const socials = site?.socials || {};
    const locations = contact.locations || [];

    footerTarget.className = 'site-footer';
    footerTarget.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="/index.html" class="brand-logo" style="margin-bottom: 1rem;">
              <span class="brand-mark">${renderLogoMark(brand)}</span>
              <span class="brand-text">
                <span class="brand-name" style="color:#FFFFFF;">${escapeHtml(
                  brand.companyName || 'JP Rocks International'
                )}</span>
                <span class="brand-sub" style="color:#E5C787;">Est. ${escapeHtml(
                  brand.foundedYear || 2014
                )}</span>
              </span>
            </a>
            <p style="color:#C9B6BB; font-size:0.92rem; max-width:340px;">
              ${escapeHtml(
                footer.summaryText ||
                  'Premium building & bathroom finishes, solar power systems, and real estate development across Nigeria.'
              )}
            </p>
            <div style="display:flex; gap:0.55rem; margin-top:1.1rem;">
              ${socials.linkedin ? `<a class="social-pill" href="${escapeHtml(socials.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn">${ICONS.linkedin}</a>` : ''}
              ${socials.twitter ? `<a class="social-pill" href="${escapeHtml(socials.twitter)}" target="_blank" rel="noopener" aria-label="X">${ICONS.twitter}</a>` : ''}
              ${socials.instagram ? `<a class="social-pill" href="${escapeHtml(socials.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${ICONS.instagram}</a>` : ''}
              ${contact.email ? `<a class="social-pill" href="mailto:${escapeHtml(contact.email)}" aria-label="Email">${ICONS.mail}</a>` : ''}
            </div>
          </div>

          <div>
            <h4 class="footer-heading">Navigation</h4>
            <ul class="footer-links">
              <li><a href="/index.html">Home</a></li>
              <li><a href="/about.html">About Us</a></li>
              <li><a href="/staff.html">Staff &amp; Executive Profiles</a></li>
              <li><a href="/products.html">Products</a></li>
              <li><a href="/partners.html">Our Partners</a></li>
              <li><a href="/gallery.html">Showroom &amp; Gallery</a></li>
              <li><a href="/contact.html">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Our Divisions</h4>
            <ul class="footer-links">
              <li><a href="/products.html?category=Empolo%20Products">Empolo Sanitary Wares</a></li>
              <li><a href="/products.html?category=Turkey%20Doors">Imported Turkey Doors</a></li>
              <li><a href="/products.html?category=Tiles">Floor &amp; Wall Tiles</a></li>
              <li><a href="/products.html?category=Bathroom%20Accessories">Bathroom Accessories</a></li>
              <li><a href="/products.html?category=Solar%20Power%20Solutions">Solar Power Solutions</a></li>
              <li><a href="/products.html?category=Real%20Estate%20Development">Real Estate Development</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Showrooms &amp; Contact</h4>
            <ul class="footer-links">
              ${locations
                .slice(0, 3)
                .map(
                  (loc) => `
                  <li style="color:#D8C9CD; font-size:0.86rem;">
                    <strong style="color:#FFFFFF;">${escapeHtml(loc.city)}:</strong> ${escapeHtml(loc.title)}
                  </li>`
                )
                .join('')}
              <li style="margin-top:0.35rem;">
                <a href="tel:${escapeHtml(contact.phonePrimary || '')}">${escapeHtml(
      contact.phonePrimary || ''
    )}</a>
              </li>
              <li>
                <a href="mailto:${escapeHtml(contact.email || '')}">${escapeHtml(
      contact.email || ''
    )}</a>
              </li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>${escapeHtml(
            footer.copyrightText || '© 2026 JP Rocks International. All rights reserved.'
          )}</span>
          <a href="/admin.html" style="color:#E5C787; font-weight:600;">CMS Admin Portal →</a>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     Staff Card & Executive Profile Modal (Shared between Home & Staff Page)
     ======================================================================== */
  function buildSocialButtons(socials = {}) {
    const items = [];
    if (socials.linkedin) {
      items.push(`<a class="social-pill" href="${escapeHtml(socials.linkedin)}" target="_blank" rel="noopener" title="LinkedIn">${ICONS.linkedin}</a>`);
    }
    if (socials.twitter) {
      items.push(`<a class="social-pill" href="${escapeHtml(socials.twitter)}" target="_blank" rel="noopener" title="X / Twitter">${ICONS.twitter}</a>`);
    }
    if (socials.instagram) {
      items.push(`<a class="social-pill" href="${escapeHtml(socials.instagram)}" target="_blank" rel="noopener" title="Instagram">${ICONS.instagram}</a>`);
    }
    if (socials.email) {
      items.push(`<a class="social-pill" href="mailto:${escapeHtml(socials.email)}" title="Email">${ICONS.mail}</a>`);
    }
    if (socials.phone) {
      items.push(`<a class="social-pill" href="tel:${escapeHtml(socials.phone)}" title="Phone">${ICONS.phone}</a>`);
    }
    return items.join('');
  }

  function renderStaffCard(member, index = 0) {
    const imgUrl = resolveAssetUrl(member.imageUrl) || '/assets/images/staff-declan.svg';
    const tags = (member.coreCompetencies || []).slice(0, 3);
    const socialMarkup = buildSocialButtons(member.socials);

    return `
      <article class="staff-card" data-reveal="up" data-delay="${index * 90}">
        <div class="staff-photo-wrap">
          <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(member.name)}" loading="lazy" />
          ${member.badge ? `<span class="staff-badge">${escapeHtml(member.badge)}</span>` : ''}
          ${socialMarkup ? `<div class="staff-social-overlay">${socialMarkup}</div>` : ''}
        </div>
        <div class="staff-body">
          <div class="staff-dept">${escapeHtml(member.department || 'Leadership')}</div>
          <h3 class="staff-name">${escapeHtml(member.name)}</h3>
          <p class="staff-role">${escapeHtml(member.role)}</p>
          <p class="staff-bio">${escapeHtml(member.shortBio)}</p>
          ${
            tags.length
              ? `<div class="staff-tags">${tags
                  .map((t) => `<span class="staff-tag">${escapeHtml(t)}</span>`)
                  .join('')}</div>`
              : ''
          }
          <div class="staff-actions">
            <button class="btn btn-outline btn-sm view-staff-btn" data-staff-id="${escapeHtml(
              member._id
            )}">
              About Staff ${ICONS.arrowRight}
            </button>
            <div class="staff-inline-socials">${socialMarkup}</div>
          </div>
        </div>
      </article>
    `;
  }

  function ensureModalRoot() {
    let backdrop = document.getElementById('sharedModalBackdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'sharedModalBackdrop';
      backdrop.className = 'modal-backdrop';
      backdrop.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true">
          <button class="modal-close" id="sharedModalClose" aria-label="Close modal">&times;</button>
          <div id="sharedModalBody"></div>
        </div>
      `;
      document.body.appendChild(backdrop);

      const close = () => backdrop.classList.remove('open');
      document.getElementById('sharedModalClose').addEventListener('click', close);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) close();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') close();
      });
    }
    return backdrop;
  }

  function openStaffModal(member) {
    if (!member) return;
    const backdrop = ensureModalRoot();
    const body = document.getElementById('sharedModalBody');
    const imgUrl = resolveAssetUrl(member.imageUrl) || '/assets/images/staff-declan.svg';
    const socialMarkup = buildSocialButtons(member.socials);

    body.innerHTML = `
      <div style="padding: 2.25rem;">
        <div style="display:grid; grid-template-columns: minmax(210px, 260px) 1fr; gap: 2rem; align-items:start;">
          <div>
            <div style="border-radius:16px; overflow:hidden; border:1px solid var(--border); background:var(--bg-surface);">
              <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(member.name)}" style="width:100%; aspect-ratio:4/4.3; object-fit:cover; object-position:top center;" />
            </div>
            <div style="display:flex; justify-content:center; gap:0.5rem; margin-top:1rem;">
              ${socialMarkup}
            </div>
          </div>

          <div>
            <div class="eyebrow">${escapeHtml(member.department || 'Executive Leadership')}</div>
            <h2 class="heading-lg" style="margin-bottom:0.25rem;">${escapeHtml(member.name)}</h2>
            <p style="font-weight:700; color:var(--wine); margin:0 0 1rem;">${escapeHtml(member.role)}</p>
            ${
              member.education
                ? `<p style="font-size:0.88rem; color:var(--text-muted); margin:0 0 1rem;"><strong>Credentials:</strong> ${escapeHtml(
                    member.education
                  )}</p>`
                : ''
            }
            ${(member.fullBio || [])
              .map((p) => `<p style="color:var(--text-secondary); margin:0 0 0.85rem;">${escapeHtml(p)}</p>`)
              .join('')}
          </div>
        </div>

        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:1.5rem; margin-top:2rem; padding-top:1.75rem; border-top:1px solid var(--border);">
          ${
            member.coreCompetencies?.length
              ? `<div>
                  <h4 class="heading-md" style="font-size:1.2rem; color:var(--wine);">Core Competencies</h4>
                  <div class="staff-tags">${member.coreCompetencies
                    .map((c) => `<span class="staff-tag">${escapeHtml(c)}</span>`)
                    .join('')}</div>
                </div>`
              : ''
          }
          ${
            member.keyResponsibilities?.length
              ? `<div>
                  <h4 class="heading-md" style="font-size:1.2rem; color:var(--wine);">Key Responsibilities</h4>
                  <ul class="pillar-items" style="margin-top:0.5rem;">
                    ${member.keyResponsibilities.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
                  </ul>
                </div>`
              : ''
          }
          ${
            member.experienceHighlights?.length
              ? `<div>
                  <h4 class="heading-md" style="font-size:1.2rem; color:var(--wine);">Experience &amp; Background</h4>
                  <ul class="pillar-items" style="margin-top:0.5rem;">
                    ${member.experienceHighlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                  </ul>
                </div>`
              : ''
          }
        </div>

        ${
          member.leadershipApproach || member.leadershipPhilosophy
            ? `<div style="margin-top:1.75rem; padding:1.35rem 1.6rem; border-radius:14px; background:var(--wine-tint); border-left:4px solid var(--wine);">
                ${
                  member.leadershipApproach
                    ? `<p style="margin:0 0 0.5rem; font-size:0.94rem;"><strong>Leadership Approach:</strong> ${escapeHtml(
                        member.leadershipApproach
                      )}</p>`
                    : ''
                }
                ${
                  member.leadershipPhilosophy
                    ? `<p style="margin:0; font-style:italic; color:var(--wine-dark); font-family:var(--font-display); font-size:1.15rem;">“${escapeHtml(
                        member.leadershipPhilosophy
                      )}”</p>`
                    : ''
                }
              </div>`
            : ''
        }
      </div>
    `;
    backdrop.classList.add('open');
  }

  /* ========================================================================
     Product Card & Product Quick-View + Quote Request Modal
     ======================================================================== */
  function renderProductCard(product, index = 0, options = {}) {
    const {
      enableCompare = false,
      enableBasket = false,
      isCompared = false,
      inBasket = false,
    } = options;

    const fallbackUrl = getCategoryFallbackImage(product.category);
    const hasVideo = Boolean(product.videoUrl) || isVideoMedia(product.imageUrl, product.mediaType);
    const thumbMedia =
      isVideoMedia(product.imageUrl, product.mediaType)
        ? renderMediaElement({
            url: product.imageUrl,
            posterUrl: getVideoPosterUrl(product.imageUrl) || fallbackUrl,
            mediaType: 'video',
            category: product.category,
            autoplay: true,
            muted: true,
            loop: true,
            controls: false,
          })
        : renderMediaElement({
            url: product.imageUrl || fallbackUrl,
            category: product.category,
            alt: product.name,
            width: 900,
          });

    return `
      <article class="card product-card" data-reveal="up" data-delay="${(index % 4) * 65}">
        <div class="product-thumb">
          ${thumbMedia}
          ${product.badge ? `<span class="product-badge">${escapeHtml(product.badge)}</span>` : ''}
          ${hasVideo ? `<span class="media-video-pill">▶ Video</span>` : ''}
        </div>
        <div class="product-body">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.3rem;">
            <div class="product-cat" style="margin-bottom:0;">${escapeHtml(product.category)}</div>
            <span style="font-size:0.74rem; font-weight:700; color:var(--text-muted);">${escapeHtml(
              product.brand || ''
            )}</span>
          </div>
          <h3 class="product-title">${escapeHtml(product.name)}</h3>
          <p class="product-desc">${escapeHtml(product.shortDescription)}</p>
          <div class="product-meta-chips">
            ${product.sku ? `<span class="product-meta-chip">SKU: ${escapeHtml(product.sku)}</span>` : ''}
            ${product.originCountry ? `<span class="product-meta-chip">${escapeHtml(product.originCountry)}</span>` : ''}
            ${product.tier ? `<span class="product-meta-chip">${escapeHtml(product.tier)}</span>` : ''}
            <span class="product-meta-chip" style="color:${
              product.inStock !== false ? '#2b8a3e' : '#8f5c00'
            };">${product.inStock !== false ? 'In Stock' : 'On Order'}</span>
          </div>
          <div class="product-footer">
            <span class="product-price">${escapeHtml(product.priceLabel || 'Request Quote')}</span>
            <div class="product-card-actions">
              ${
                enableCompare
                  ? `<button type="button" class="icon-action-btn compare-toggle-btn ${
                      isCompared ? 'active' : ''
                    }" data-product-id="${escapeHtml(product._id)}" title="Compare specs">
                      ${isCompared ? '✓ Comparing' : '+ Compare'}
                    </button>`
                  : ''
              }
              ${
                enableBasket
                  ? `<button type="button" class="icon-action-btn basket-toggle-btn ${
                      inBasket ? 'active' : ''
                    }" data-product-id="${escapeHtml(product._id)}" title="Add to Quote Basket">
                      ${inBasket ? '✓ In Quote' : '+ Quote'}
                    </button>`
                  : ''
              }
              <button type="button" class="btn btn-primary btn-sm view-product-btn" data-product-id="${escapeHtml(
                product._id
              )}">
                Details
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function openProductModal(product) {
    if (!product) return;
    const backdrop = ensureModalRoot();
    const body = document.getElementById('sharedModalBody');

    // Build unified media list (primary image/video + optional videoUrl + additional mediaAssets / galleryImages)
    const mediaList = [];
    if (product.imageUrl) {
      mediaList.push({
        url: product.imageUrl,
        resourceType: isVideoMedia(product.imageUrl, product.mediaType) ? 'video' : 'image',
        thumbnailUrl: isVideoMedia(product.imageUrl)
          ? getVideoPosterUrl(product.imageUrl)
          : resolveAssetUrl(product.imageUrl, { width: 320 }),
      });
    }
    if (product.videoUrl) {
      mediaList.push({
        url: product.videoUrl,
        resourceType: 'video',
        thumbnailUrl: getVideoPosterUrl(product.videoUrl, product.imageUrl),
      });
    }
    (product.mediaAssets || []).forEach((m) => {
      if (m.url && !mediaList.some((x) => x.url === m.url)) {
        mediaList.push({
          url: m.url,
          resourceType: m.resourceType || (isVideoMedia(m.url) ? 'video' : 'image'),
          thumbnailUrl: m.thumbnailUrl || getVideoPosterUrl(m.url) || resolveAssetUrl(m.url, { width: 320 }),
        });
      }
    });
    (product.galleryImages || []).forEach((url) => {
      if (url && !mediaList.some((x) => x.url === url)) {
        mediaList.push({
          url,
          resourceType: isVideoMedia(url) ? 'video' : 'image',
          thumbnailUrl: isVideoMedia(url) ? getVideoPosterUrl(url) : resolveAssetUrl(url, { width: 320 }),
        });
      }
    });
    if (!mediaList.length) {
      mediaList.push({
        url: '/assets/images/hero-empolo-bathroom.svg',
        resourceType: 'image',
        thumbnailUrl: '/assets/images/hero-empolo-bathroom.svg',
      });
    }

    const renderStageMedia = (item) =>
      renderMediaElement({
        url: item.url,
        mediaType: item.resourceType,
        posterUrl: item.thumbnailUrl,
        alt: product.name,
        autoplay: item.resourceType === 'video',
        controls: item.resourceType === 'video',
        muted: false,
        loop: false,
      });

    body.innerHTML = `
      <div style="padding:2.25rem;">
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:2rem; align-items:start;">
          <div>
            <div class="modal-media-stage" id="productModalStage">
              ${renderStageMedia(mediaList[0])}
            </div>
            ${
              mediaList.length > 1
                ? `<div class="modal-media-thumbs" id="productModalThumbs">
                    ${mediaList
                      .map(
                        (item, idx) => `
                        <button type="button" class="modal-thumb-btn ${idx === 0 ? 'active' : ''}" data-idx="${idx}" title="${
                          item.resourceType === 'video' ? 'Play Video' : 'View Image'
                        }">
                          <img src="${escapeHtml(item.thumbnailUrl || resolveAssetUrl(item.url))}" alt="Media ${
                          idx + 1
                        }" />
                          ${
                            item.resourceType === 'video'
                              ? `<span style="position:absolute; inset:0; display:grid; place-items:center; background:rgba(0,0,0,0.42); color:#fff; font-size:0.85rem;">▶</span>`
                              : ''
                          }
                        </button>`
                      )
                      .join('')}
                  </div>`
                : ''
            }
          </div>
          <div>
            <div class="eyebrow">${escapeHtml(product.category)}</div>
            <h2 class="heading-lg" style="font-size:2rem; margin-bottom:0.4rem;">${escapeHtml(product.name)}</h2>
            <p style="font-size:0.86rem; color:var(--text-muted); margin:0 0 1rem;">
              Brand: <strong>${escapeHtml(product.brand || 'JP Rocks')}</strong>
              ${product.sku ? ` • SKU: <strong>${escapeHtml(product.sku)}</strong>` : ''}
            </p>
            <p style="color:var(--text-secondary); margin:0 0 1.25rem;">
              ${escapeHtml(product.description || product.shortDescription)}
            </p>
            <div style="display:inline-flex; align-items:center; gap:0.5rem; padding:0.4rem 0.9rem; border-radius:999px; background:var(--wine-tint); color:var(--wine); font-weight:700; font-size:0.86rem;">
              ${escapeHtml(product.priceLabel || 'Request Quote')} • ${
      product.inStock !== false ? 'Available in Showrooms' : 'Order on Request'
    }
            </div>
          </div>
        </div>

        ${
          product.specifications?.length || product.features?.length
            ? `<div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:1.5rem; margin-top:1.75rem; padding-top:1.5rem; border-top:1px solid var(--border);">
                ${
                  product.specifications?.length
                    ? `<div>
                        <h4 class="heading-md" style="font-size:1.18rem; color:var(--wine);">Specifications</h4>
                        <div style="display:grid; gap:0.45rem; font-size:0.9rem;">
                          ${product.specifications
                            .map(
                              (s) =>
                                `<div style="display:flex; justify-content:space-between; gap:1rem; padding:0.4rem 0; border-bottom:1px dashed var(--border);">
                                  <span style="color:var(--text-muted);">${escapeHtml(s.label)}</span>
                                  <strong>${escapeHtml(s.value)}</strong>
                                </div>`
                            )
                            .join('')}
                        </div>
                      </div>`
                    : ''
                }
                ${
                  product.features?.length
                    ? `<div>
                        <h4 class="heading-md" style="font-size:1.18rem; color:var(--wine);">Key Highlights</h4>
                        <ul class="pillar-items" style="margin-top:0.5rem;">
                          ${product.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
                        </ul>
                      </div>`
                    : ''
                }
              </div>`
            : ''
        }

        <form id="modalQuoteForm" style="margin-top:1.85rem; padding:1.5rem; border-radius:14px; background:var(--bg-surface); border:1px solid var(--border);">
          <h4 class="heading-md" style="font-size:1.22rem; margin-bottom:0.85rem;">Request Quote for This Product</h4>
          <div class="form-grid">
            <div class="form-group">
              <label>Full Name *</label>
              <input class="form-control" name="name" required placeholder="Your full name" />
            </div>
            <div class="form-group">
              <label>Email Address *</label>
              <input class="form-control" type="email" name="email" required placeholder="you@company.com" />
            </div>
            <div class="form-group">
              <label>Phone / WhatsApp</label>
              <input class="form-control" name="phone" placeholder="+234 ..." />
            </div>
            <div class="form-group">
              <label>Preferred Showroom</label>
              <select class="form-control" name="location">
                <option value="Lagos Head Office">Lagos Head Office</option>
                <option value="Owerri Regional Branch">Owerri Regional Branch</option>
                <option value="Port Harcourt Hub">Port Harcourt Hub</option>
              </select>
            </div>
            <div class="form-group full">
              <label>Message / Quantity Requirements *</label>
              <textarea class="form-control" name="message" required style="min-height:85px;">I would like pricing and availability details for ${escapeHtml(
                product.name
              )}.</textarea>
            </div>
          </div>
          <div style="margin-top:1rem; display:flex; justify-content:flex-end;">
            <button type="submit" class="btn btn-primary btn-sm">Send Quote Request</button>
          </div>
        </form>
      </div>
    `;

    const thumbsWrap = document.getElementById('productModalThumbs');
    const stageEl = document.getElementById('productModalStage');
    thumbsWrap?.querySelectorAll('.modal-thumb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        thumbsWrap.querySelectorAll('.modal-thumb-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const chosen = mediaList[Number(btn.dataset.idx)];
        if (chosen) stageEl.innerHTML = renderStageMedia(chosen);
      });
    });

    const quoteForm = document.getElementById('modalQuoteForm');
    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(quoteForm);
      try {
        await apiFetch('/api/inquiries', {
          method: 'POST',
          body: JSON.stringify({
            name: fd.get('name'),
            email: fd.get('email'),
            phone: fd.get('phone'),
            location: fd.get('location'),
            category: product.category,
            productName: product.name,
            subject: `Quote Request: ${product.name}`,
            message: fd.get('message'),
          }),
        });
        showToast('Quote request sent! Our sales desk will respond shortly.');
        backdrop.classList.remove('open');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    backdrop.classList.add('open');
  }

  function bindStaffModalTriggers(container, staffList) {
    container.querySelectorAll('.view-staff-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-staff-id');
        const found = staffList.find((m) => m._id === id);
        openStaffModal(found);
      });
    });
  }

  function bindProductModalTriggers(container, productList) {
    container.querySelectorAll('.view-product-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-product-id');
        const found = productList.find((p) => p._id === id);
        openProductModal(found);
      });
    });
  }

  global.JPRocksUI = {
    renderHeader,
    renderFooter,
    renderStaffCard,
    openStaffModal,
    bindStaffModalTriggers,
    renderProductCard,
    openProductModal,
    bindProductModalTriggers,
    ensureModalRoot,
    initScrollReveals,
  };
})(window);
