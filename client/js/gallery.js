/* ==========================================================================
   JP Rocks International — Showroom & Gallery Page Controller (Images + Videos)
   ========================================================================== */

(async function initGalleryPage() {
  const {
    apiFetch,
    getSiteContent,
    escapeHtml,
    resolveAssetUrl,
    isVideoMedia,
    getVideoPosterUrl,
    renderMediaElement,
    initScrollReveals,
  } = window.JPRocks;
  const { renderHeader, renderFooter } = window.JPRocksUI;

  try {
    const [site, items] = await Promise.all([getSiteContent(), apiFetch('/api/gallery')]);
    renderHeader(site, 'gallery');
    renderFooter(site);

    const banner = site.pageBanners?.gallery || {};
    document.getElementById('galleryBannerTitle').textContent =
      banner.title || 'Showroom & Project Gallery';
    document.getElementById('galleryBannerSubtitle').textContent = banner.subtitle || '';

    const categories = ['All', ...new Set(items.map((i) => i.category).filter(Boolean))];
    let activeCat = 'All';

    const filtersEl = document.getElementById('galleryFilters');
    const gridEl = document.getElementById('galleryGrid');
    const lightbox = document.getElementById('lightboxModal');
    const lightboxContent = document.getElementById('lightboxContent');

    const closeLightbox = () => {
      lightbox.classList.remove('open');
      lightboxContent.innerHTML = '';
    };

    document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    function openLightbox(item) {
      const vidUrl = item.videoUrl || (isVideoMedia(item.imageUrl, item.mediaType) ? item.imageUrl : '');
      const mediaHtml = vidUrl
        ? renderMediaElement({
            url: vidUrl,
            posterUrl: item.imageUrl,
            mediaType: 'video',
            autoplay: true,
            controls: true,
            muted: false,
            loop: false,
            style: 'width:100%; max-height:66vh; object-fit:contain; background:#14090b;',
          })
        : `<img src="${escapeHtml(resolveAssetUrl(item.imageUrl))}" alt="${escapeHtml(
            item.title
          )}" style="width:100%; max-height:66vh; object-fit:cover; background:var(--bg-surface);" />`;

      lightboxContent.innerHTML = `
        ${mediaHtml}
        <div style="padding:1.5rem 2rem;">
          <div class="eyebrow">${escapeHtml(item.category)} • ${escapeHtml(item.location || '')}</div>
          <h3 class="heading-md">${escapeHtml(item.title)}</h3>
          <p style="color:var(--text-secondary); margin:0;">${escapeHtml(item.caption || '')}</p>
        </div>
      `;
      lightbox.classList.add('open');
    }

    function renderFilters() {
      filtersEl.innerHTML = categories
        .map(
          (cat) =>
            `<button class="filter-pill ${cat === activeCat ? 'active' : ''}" data-cat="${escapeHtml(
              cat
            )}">${escapeHtml(cat)}</button>`
        )
        .join('');

      filtersEl.querySelectorAll('.filter-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.cat;
          renderFilters();
          renderGrid();
        });
      });
    }

    function renderGrid() {
      const filtered =
        activeCat === 'All' ? items : items.filter((item) => item.category === activeCat);

      gridEl.innerHTML = filtered
        .map((item, idx) => {
          const isVid = Boolean(item.videoUrl) || isVideoMedia(item.imageUrl, item.mediaType);
          const poster =
            item.imageUrl && !isVideoMedia(item.imageUrl)
              ? resolveAssetUrl(item.imageUrl, { width: 900 })
              : getVideoPosterUrl(item.videoUrl || item.imageUrl);

          const cardMedia = poster
            ? `<img src="${escapeHtml(poster)}" alt="${escapeHtml(item.title)}" loading="lazy" />`
            : renderMediaElement({
                url: item.videoUrl || item.imageUrl,
                mediaType: 'video',
                autoplay: true,
                muted: true,
                loop: true,
                controls: false,
              });

          return `
          <article class="gallery-card" data-id="${escapeHtml(item._id)}" data-reveal="up" data-delay="${
            (idx % 3) * 75
          }">
            ${cardMedia}
            ${isVid ? `<span class="media-video-pill">▶ Video Tour</span>` : ''}
            <div class="gallery-overlay">
              <span style="font-size:0.74rem; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; color:#E5C787;">
                ${escapeHtml(item.category)} • ${escapeHtml(item.location || '')}
              </span>
              <h3 style="font-family:var(--font-display); font-size:1.35rem; margin:0.25rem 0 0.25rem;">
                ${escapeHtml(item.title)}
              </h3>
              <p style="font-size:0.84rem; color:#eadbe0; margin:0;">${escapeHtml(
                item.caption || ''
              )}</p>
            </div>
          </article>
        `;
        })
        .join('');

      gridEl.querySelectorAll('.gallery-card').forEach((card) => {
        card.addEventListener('click', () => {
          const found = items.find((i) => i._id === card.dataset.id);
          if (found) openLightbox(found);
        });
      });

      initScrollReveals();
    }

    renderFilters();
    renderGrid();
  } catch (err) {
    console.error('[Gallery Page Error]', err);
  }
})();
