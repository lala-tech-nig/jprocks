/* ==========================================================================
   JP Rocks International — Products Catalog Controller
   ========================================================================== */

(async function initProductsPage() {
  const { apiFetch, getSiteContent, escapeHtml, initScrollReveals } = window.JPRocks;
  const { renderHeader, renderFooter, renderProductCard, bindProductModalTriggers } = window.JPRocksUI;

  const CATEGORIES = [
    'All',
    'Sanitary Wares',
    'Empolo Products',
    'Bathroom Accessories',
    'Turkey Doors',
    'Tiles',
    'Solar Power Solutions',
    'Real Estate Development',
  ];

  const params = new URLSearchParams(window.location.search);
  let activeCategory = params.get('category') || 'All';
  if (!CATEGORIES.includes(activeCategory)) activeCategory = 'All';
  let searchTerm = '';

  try {
    const [site, products] = await Promise.all([getSiteContent(), apiFetch('/api/products')]);
    renderHeader(site, 'products');
    renderFooter(site);

    const banner = site.pageBanners?.products || {};
    document.getElementById('productsBannerTitle').textContent = banner.title || 'Our Product Catalog';
    document.getElementById('productsBannerSubtitle').textContent = banner.subtitle || '';

    const filtersEl = document.getElementById('productCategoryFilters');
    const gridEl = document.getElementById('productsCatalogGrid');
    const searchEl = document.getElementById('productSearchInput');

    function renderFilters() {
      filtersEl.innerHTML = CATEGORIES.map(
        (cat) =>
          `<button class="filter-pill ${cat === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(
            cat
          )}">${escapeHtml(cat)}</button>`
      ).join('');

      filtersEl.querySelectorAll('.filter-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCategory = btn.dataset.cat;
          renderFilters();
          renderGrid();
        });
      });
    }

    function renderGrid() {
      const q = searchTerm.trim().toLowerCase();
      const filtered = products.filter((p) => {
        const catOk = activeCategory === 'All' || p.category === activeCategory;
        const textOk =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q) ||
          (p.shortDescription || '').toLowerCase().includes(q);
        return catOk && textOk;
      });

      if (!filtered.length) {
        gridEl.innerHTML = `<div class="card" style="padding:2.75rem; grid-column:1/-1; text-align:center;">
          <p class="lead" style="margin:0 0 1rem;">No products found matching your selection.</p>
          <button class="btn btn-outline btn-sm" id="resetCatalogBtn">Show All Products</button>
        </div>`;
        document.getElementById('resetCatalogBtn')?.addEventListener('click', () => {
          activeCategory = 'All';
          searchTerm = '';
          searchEl.value = '';
          renderFilters();
          renderGrid();
        });
        return;
      }

      gridEl.innerHTML = filtered.map((p, idx) => renderProductCard(p, idx)).join('');
      bindProductModalTriggers(gridEl, products);
      initScrollReveals();
    }

    searchEl.addEventListener('input', (e) => {
      searchTerm = e.target.value;
      renderGrid();
    });

    renderFilters();
    renderGrid();
  } catch (err) {
    console.error('[Products Page Error]', err);
  }
})();
