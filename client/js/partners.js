/* ==========================================================================
   JP Rocks International — Partners Page Controller
   ========================================================================== */

(async function initPartnersPage() {
  const { apiFetch, getSiteContent, escapeHtml, resolveAssetUrl, initScrollReveals } = window.JPRocks;
  const { renderHeader, renderFooter } = window.JPRocksUI;

  try {
    const [site, partners] = await Promise.all([getSiteContent(), apiFetch('/api/partners')]);
    renderHeader(site, 'partners');
    renderFooter(site);

    const banner = site.pageBanners?.partners || {};
    document.getElementById('partnersBannerTitle').textContent =
      banner.title || 'Our Global & Strategic Partners';
    document.getElementById('partnersBannerSubtitle').textContent = banner.subtitle || '';

    const grid = document.getElementById('partnersGrid');
    grid.innerHTML = partners
      .map((pt, idx) => {
        const initials = pt.name
          .split(' ')
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase();

        return `
          <article class="card" style="padding:2rem; display:flex; flex-direction:column;" data-reveal="up" data-delay="${
            (idx % 3) * 85
          }">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:1rem; margin-bottom:1.25rem;">
              ${
                pt.logoUrl
                  ? `<img src="${escapeHtml(resolveAssetUrl(pt.logoUrl))}" alt="${escapeHtml(
                      pt.name
                    )}" style="height:54px; max-width:150px; object-fit:contain;" />`
                  : `<div style="width:58px; height:58px; border-radius:14px; background:var(--wine-tint); border:1px solid var(--wine-soft); color:var(--wine); font-family:var(--font-display); font-weight:700; font-size:1.35rem; display:grid; place-items:center;">${escapeHtml(
                      initials
                    )}</div>`
              }
              <span class="staff-tag" style="background:var(--wine-tint); color:var(--wine); border-color:var(--wine-soft);">
                ${escapeHtml(pt.country || 'Partner')}
              </span>
            </div>
            <div style="font-size:0.78rem; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:var(--gold); margin-bottom:0.35rem;">
              ${escapeHtml(pt.category || '')}
            </div>
            <h3 class="heading-md">${escapeHtml(pt.name)}</h3>
            <p style="color:var(--text-secondary); font-size:0.93rem; flex:1; margin:0 0 1.25rem;">
              ${escapeHtml(pt.description)}
            </p>
            ${
              pt.websiteUrl
                ? `<a href="${escapeHtml(pt.websiteUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="align-self:flex-start;">
                    Visit Partner Website →
                  </a>`
                : `<a href="/products.html" class="btn btn-outline btn-sm" style="align-self:flex-start;">
                    Explore Related Products →
                  </a>`
            }
          </article>
        `;
      })
      .join('');

    initScrollReveals();
  } catch (err) {
    console.error('[Partners Page Error]', err);
  }
})();
