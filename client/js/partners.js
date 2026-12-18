/* ==========================================================================
   JP Rocks International — Partners & Partnership Details Controller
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

    const allLines = [
      'All',
      ...new Set(partners.flatMap((p) => p.productLines || []).filter(Boolean)),
    ];
    let activeLine = 'All';
    let searchTerm = '';

    const filtersEl = document.getElementById('partnerProductLineFilters');
    const searchEl = document.getElementById('partnerSearchInput');
    const grid = document.getElementById('partnersGrid');

    function renderFilters() {
      filtersEl.innerHTML = allLines
        .map(
          (line) =>
            `<button class="filter-pill ${line === activeLine ? 'active' : ''}" data-line="${escapeHtml(
              line
            )}">${escapeHtml(line)}</button>`
        )
        .join('');

      filtersEl.querySelectorAll('.filter-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeLine = btn.dataset.line;
          renderFilters();
          renderGrid();
        });
      });
    }

    function renderGrid() {
      const q = searchTerm.trim().toLowerCase();
      const filtered = partners.filter((pt) => {
        const lineOk =
          activeLine === 'All' || (pt.productLines || []).includes(activeLine);
        const textOk =
          !q ||
          [
            pt.name,
            pt.category,
            pt.country,
            pt.headquarters,
            pt.partnershipTier,
            pt.description,
            ...(pt.highlights || []),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(q);
        return lineOk && textOk;
      });

      if (!filtered.length) {
        grid.innerHTML = `<div class="card" style="padding:2.5rem; grid-column:1/-1; text-align:center;">
          <p class="lead" style="margin:0;">No partners matched your filter.</p>
        </div>`;
        return;
      }

      grid.innerHTML = filtered
        .map((pt, idx) => {
          const initials = pt.name
            .split(' ')
            .slice(0, 2)
            .map((w) => w[0])
            .join('')
            .toUpperCase();

          const primaryCategory = (pt.productLines || [])[0];
          const catalogLink = primaryCategory
            ? `/products.html?category=${encodeURIComponent(primaryCategory)}`
            : `/products.html?search=${encodeURIComponent(pt.name)}`;

          return `
            <article class="card" style="padding:2.1rem; display:flex; flex-direction:column; border-top:4px solid var(--wine);" data-reveal="up" data-delay="${
              (idx % 2) * 85
            }">
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:1rem; margin-bottom:1.25rem; padding-bottom:1rem; border-bottom:1px solid var(--border);">
                ${
                  pt.logoUrl
                    ? `<div style="padding:0.45rem 0.75rem; background:#fff; border:1px solid var(--border); border-radius:10px;">
                        <img src="${escapeHtml(resolveAssetUrl(pt.logoUrl))}" alt="${escapeHtml(
                        pt.name
                      )} Logo" style="height:44px; max-width:165px; object-fit:contain;" />
                      </div>`
                    : `<div style="width:60px; height:60px; border-radius:14px; background:var(--wine-tint); border:1px solid var(--wine-soft); color:var(--wine); font-family:var(--font-display); font-weight:700; font-size:1.35rem; display:grid; place-items:center;">${escapeHtml(
                        initials
                      )}</div>`
                }
                <div style="display:flex; flex-direction:column; align-items:flex-end; gap:0.35rem;">
                  <span class="staff-tag" style="background:var(--wine-tint); color:var(--wine); border-color:var(--wine-soft); font-weight:700;">
                    ${escapeHtml(pt.partnershipTier || 'Strategic Partner')}
                  </span>
                  <span style="font-size:0.78rem; color:var(--text-muted); font-weight:600;">
                    ${escapeHtml(pt.headquarters || pt.country || '')}${
            pt.partnerSince ? ` • Partner Since ${escapeHtml(pt.partnerSince)}` : ''
          }
                  </span>
                </div>
              </div>

              <div style="font-size:0.78rem; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:var(--gold); margin-bottom:0.35rem;">
                ${escapeHtml(pt.category || '')}
              </div>
              <h3 class="heading-md">${escapeHtml(pt.name)}</h3>
              <p style="color:var(--text-secondary); font-size:0.94rem; margin:0 0 1.15rem;">
                ${escapeHtml(pt.description)}
              </p>

              ${
                pt.highlights?.length
                  ? `<div style="margin-bottom:1.25rem;">
                      <strong style="font-size:0.82rem; text-transform:uppercase; letter-spacing:0.06em; color:var(--wine);">Partnership Scope</strong>
                      <ul class="pillar-items" style="margin-top:0.55rem;">
                        ${pt.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                      </ul>
                    </div>`
                  : ''
              }

              ${
                pt.productLines?.length
                  ? `<div class="staff-tags" style="margin-bottom:1.25rem;">
                      ${pt.productLines
                        .map((pl) => `<span class="staff-tag">${escapeHtml(pl)}</span>`)
                        .join('')}
                    </div>`
                  : ''
              }

              <div style="margin-top:auto; padding-top:1rem; border-top:1px solid var(--border); display:flex; flex-wrap:wrap; gap:0.65rem;">
                <a href="${escapeHtml(catalogLink)}" class="btn btn-primary btn-sm">
                  View Supplied Products →
                </a>
                ${
                  pt.websiteUrl
                    ? `<a href="${escapeHtml(pt.websiteUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">
                        Official Brand Site ↗
                      </a>`
                    : ''
                }
              </div>
            </article>
          `;
        })
        .join('');

      initScrollReveals();
    }

    searchEl.addEventListener('input', (e) => {
      searchTerm = e.target.value;
      renderGrid();
    });

    renderFilters();
    renderGrid();
  } catch (err) {
    console.error('[Partners Page Error]', err);
  }
})();
