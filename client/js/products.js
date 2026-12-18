/* ==========================================================================
   JP Rocks International — Standout Products Catalog, Filtering, Compare & Quote Basket
   ========================================================================== */

(async function initProductsPage() {
  const {
    apiFetch,
    getSiteContent,
    resolveAssetUrl,
    getCategoryFallbackImage,
    escapeHtml,
    showToast,
    initScrollReveals,
  } = window.JPRocks;
  const {
    renderHeader,
    renderFooter,
    renderProductCard,
    bindProductModalTriggers,
    ensureModalRoot,
  } = window.JPRocksUI;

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
  const filters = {
    category: CATEGORIES.includes(params.get('category')) ? params.get('category') : 'All',
    brand: params.get('brand') || 'All',
    tier: 'All',
    sort: 'order',
    search: params.get('search') || '',
    inStockOnly: false,
    heroOnly: false,
    view: 'grid',
  };

  let compareIds = [];
  let quoteBasket = []; // [{ productId, qty }]

  try {
    const [site, products] = await Promise.all([getSiteContent(), apiFetch('/api/products')]);
    renderHeader(site, 'products');
    renderFooter(site);

    const banner = site.pageBanners?.products || {};
    document.getElementById('productsBannerTitle').textContent = banner.title || 'Our Product Catalog';
    document.getElementById('productsBannerSubtitle').textContent = banner.subtitle || '';

    const filtersEl = document.getElementById('productCategoryFilters');
    const brandSelect = document.getElementById('brandFilterSelect');
    const tierSelect = document.getElementById('tierFilterSelect');
    const sortSelect = document.getElementById('sortSelect');
    const searchEl = document.getElementById('productSearchInput');
    const stockToggle = document.getElementById('inStockOnlyToggle');
    const heroToggle = document.getElementById('heroOnlyToggle');
    const countSummary = document.getElementById('productCountSummary');
    const gridEl = document.getElementById('productsCatalogGrid');

    // Populate brand dropdown dynamically from real catalog
    const uniqueBrands = [...new Set(products.map((p) => p.brand).filter(Boolean))].sort();
    brandSelect.innerHTML =
      `<option value="All">All Brands (${uniqueBrands.length})</option>` +
      uniqueBrands
        .map(
          (b) =>
            `<option value="${escapeHtml(b)}" ${
              filters.brand === b ? 'selected' : ''
            }>${escapeHtml(b)}</option>`
        )
        .join('');

    if (filters.brand !== 'All' && !uniqueBrands.includes(filters.brand)) {
      filters.brand = 'All';
    }
    searchEl.value = filters.search;

    function getFilteredProducts() {
      const q = filters.search.trim().toLowerCase();
      const matched = products.filter((p) => {
        if (filters.category !== 'All' && p.category !== filters.category) return false;
        if (filters.brand !== 'All' && p.brand !== filters.brand) return false;
        if (filters.tier !== 'All' && (p.tier || 'Flagship') !== filters.tier) return false;
        if (filters.inStockOnly && p.inStock === false) return false;
        if (filters.heroOnly && !p.featuredInHero) return false;
        if (q) {
          const haystack = [
            p.name,
            p.category,
            p.brand,
            p.sku,
            p.originCountry,
            p.shortDescription,
            ...(p.tags || []),
            ...(p.specifications || []).map((s) => `${s.label} ${s.value}`),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      });

      const sorted = [...matched];
      if (filters.sort === 'name_asc') sorted.sort((a, b) => a.name.localeCompare(b.name));
      else if (filters.sort === 'name_desc') sorted.sort((a, b) => b.name.localeCompare(a.name));
      else if (filters.sort === 'brand_asc')
        sorted.sort((a, b) => (a.brand || '').localeCompare(b.brand || ''));
      else if (filters.sort === 'newest')
        sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      else sorted.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

      return sorted;
    }

    function renderCategoryPills() {
      filtersEl.innerHTML = CATEGORIES.map((cat) => {
        const count =
          cat === 'All' ? products.length : products.filter((p) => p.category === cat).length;
        return `<button class="filter-pill ${cat === filters.category ? 'active' : ''}" data-cat="${escapeHtml(
          cat
        )}">${escapeHtml(cat)} <span style="opacity:0.75;">(${count})</span></button>`;
      }).join('');

      filtersEl.querySelectorAll('.filter-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          filters.category = btn.dataset.cat;
          renderCategoryPills();
          renderGrid();
        });
      });
    }

    function updateDock() {
      const dock = document.getElementById('productActionDock');
      const statusText = document.getElementById('dockStatusText');
      const compareBtn = document.getElementById('openCompareBtn');
      const basketBtn = document.getElementById('openQuoteBasketBtn');

      const totalBasketQty = quoteBasket.reduce((sum, x) => sum + x.qty, 0);
      if (!compareIds.length && !quoteBasket.length) {
        dock.classList.remove('visible');
        return;
      }
      dock.classList.add('visible');
      statusText.textContent = `${compareIds.length}/3 Compare • ${totalBasketQty} Quote Item(s)`;
      compareBtn.style.display = compareIds.length >= 2 ? 'inline-flex' : 'none';
      compareBtn.textContent = `Compare (${compareIds.length})`;
      basketBtn.style.display = quoteBasket.length >= 1 ? 'inline-flex' : 'none';
      basketBtn.textContent = `Request Multi-Quote (${totalBasketQty})`;
    }

    function renderGrid() {
      const filtered = getFilteredProducts();
      countSummary.textContent = `Showing ${filtered.length} of ${products.length} products`;

      gridEl.className =
        filters.view === 'list'
          ? 'products-grid-view list-mode'
          : 'grid-3 products-grid-view';

      if (!filtered.length) {
        gridEl.innerHTML = `<div class="card" style="padding:2.75rem; grid-column:1/-1; text-align:center;">
          <p class="lead" style="margin:0 0 1rem;">No products matched your current filter combination.</p>
          <button class="btn btn-outline btn-sm" id="resetCatalogEmptyBtn">Reset All Filters</button>
        </div>`;
        document
          .getElementById('resetCatalogEmptyBtn')
          ?.addEventListener('click', resetAllFilters);
        return;
      }

      gridEl.innerHTML = filtered
        .map((p, idx) =>
          renderProductCard(p, idx, {
            enableCompare: true,
            enableBasket: true,
            isCompared: compareIds.includes(p._id),
            inBasket: quoteBasket.some((b) => b.productId === p._id),
          })
        )
        .join('');

      bindProductModalTriggers(gridEl, products);

      gridEl.querySelectorAll('.compare-toggle-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.productId;
          if (compareIds.includes(id)) {
            compareIds = compareIds.filter((x) => x !== id);
          } else {
            if (compareIds.length >= 3) {
              showToast('You can compare up to 3 products at once.', 'error');
              return;
            }
            compareIds.push(id);
          }
          renderGrid();
          updateDock();
        });
      });

      gridEl.querySelectorAll('.basket-toggle-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.productId;
          const existing = quoteBasket.find((b) => b.productId === id);
          if (existing) {
            quoteBasket = quoteBasket.filter((b) => b.productId !== id);
          } else {
            quoteBasket.push({ productId: id, qty: 1 });
            showToast('Added to Project Quote Basket');
          }
          renderGrid();
          updateDock();
        });
      });

      initScrollReveals();
    }

    function resetAllFilters() {
      filters.category = 'All';
      filters.brand = 'All';
      filters.tier = 'All';
      filters.sort = 'order';
      filters.search = '';
      filters.inStockOnly = false;
      filters.heroOnly = false;

      brandSelect.value = 'All';
      tierSelect.value = 'All';
      sortSelect.value = 'order';
      searchEl.value = '';
      stockToggle.checked = false;
      heroToggle.checked = false;

      renderCategoryPills();
      renderGrid();
    }

    // Event bindings
    searchEl.addEventListener('input', (e) => {
      filters.search = e.target.value;
      renderGrid();
    });
    brandSelect.addEventListener('change', (e) => {
      filters.brand = e.target.value;
      renderGrid();
    });
    tierSelect.addEventListener('change', (e) => {
      filters.tier = e.target.value;
      renderGrid();
    });
    sortSelect.addEventListener('change', (e) => {
      filters.sort = e.target.value;
      renderGrid();
    });
    stockToggle.addEventListener('change', (e) => {
      filters.inStockOnly = e.target.checked;
      renderGrid();
    });
    heroToggle.addEventListener('change', (e) => {
      filters.heroOnly = e.target.checked;
      renderGrid();
    });
    document.getElementById('clearAllFiltersBtn').addEventListener('click', resetAllFilters);

    document.querySelectorAll('.view-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.view-toggle-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        filters.view = btn.dataset.view;
        renderGrid();
      });
    });

    document.getElementById('clearSelectionsBtn').addEventListener('click', () => {
      compareIds = [];
      quoteBasket = [];
      renderGrid();
      updateDock();
    });

    // Side-by-Side Comparison Modal
    document.getElementById('openCompareBtn').addEventListener('click', () => {
      const items = compareIds.map((id) => products.find((p) => p._id === id)).filter(Boolean);
      if (items.length < 2) return;
      const backdrop = ensureModalRoot();
      const body = document.getElementById('sharedModalBody');

      body.innerHTML = `
        <div style="padding:2rem;">
          <div class="eyebrow">Technical Comparison Matrix</div>
          <h2 class="heading-lg" style="margin-bottom:1.25rem;">Side-by-Side Product Comparison</h2>
          <div style="overflow-x:auto;">
            <table class="compare-table">
              <thead>
                <tr>
                  <th>Specification</th>
                  ${items
                    .map(
                      (p) => `
                      <th>
                        <img src="${escapeHtml(resolveAssetUrl(p.imageUrl, { width: 400 }) || getCategoryFallbackImage(p.category))}" alt="${escapeHtml(p.name)}" style="width:100%; height:110px; object-fit:cover; border-radius:8px; margin-bottom:0.5rem;" />
                        <div style="color:var(--text-main); font-size:0.95rem;">${escapeHtml(p.name)}</div>
                      </th>`
                    )
                    .join('')}
                </tr>
              </thead>
              <tbody>
                <tr><th>Brand</th>${items.map((p) => `<td><strong>${escapeHtml(p.brand)}</strong></td>`).join('')}</tr>
                <tr><th>Category</th>${items.map((p) => `<td>${escapeHtml(p.category)}</td>`).join('')}</tr>
                <tr><th>SKU</th>${items.map((p) => `<td>${escapeHtml(p.sku || '—')}</td>`).join('')}</tr>
                <tr><th>Origin</th>${items.map((p) => `<td>${escapeHtml(p.originCountry || '—')}</td>`).join('')}</tr>
                <tr><th>Dimensions</th>${items.map((p) => `<td>${escapeHtml(p.dimensions || '—')}</td>`).join('')}</tr>
                <tr><th>Warranty</th>${items.map((p) => `<td>${escapeHtml(p.warranty || '—')}</td>`).join('')}</tr>
                <tr><th>Finishes</th>${items.map((p) => `<td>${escapeHtml((p.finishOptions || []).join(', ') || 'Standard')}</td>`).join('')}</tr>
                <tr><th>Key Specs</th>${items
                  .map(
                    (p) =>
                      `<td>${(p.specifications || [])
                        .slice(0, 4)
                        .map((s) => `<div><strong>${escapeHtml(s.label)}:</strong> ${escapeHtml(s.value)}</div>`)
                        .join('')}</td>`
                  )
                  .join('')}</tr>
              </tbody>
            </table>
          </div>
        </div>
      `;
      backdrop.classList.add('open');
    });

    // Multi-Product Quote Basket Modal
    document.getElementById('openQuoteBasketBtn').addEventListener('click', () => {
      const backdrop = ensureModalRoot();
      const body = document.getElementById('sharedModalBody');

      const renderBasketModal = () => {
        const rows = quoteBasket
          .map((item) => {
            const p = products.find((x) => x._id === item.productId);
            if (!p) return '';
            return `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:0.75rem; border:1px solid var(--border); border-radius:10px; background:var(--bg-surface);">
                <div>
                  <strong>${escapeHtml(p.name)}</strong>
                  <div style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(p.brand)} • ${escapeHtml(p.sku || p.category)}</div>
                </div>
                <div style="display:flex; align-items:center; gap:0.5rem;">
                  <input type="number" min="1" value="${item.qty}" data-qty-id="${escapeHtml(p._id)}" class="form-control basket-qty-input" style="width:76px; padding:0.35rem 0.5rem;" />
                  <button type="button" class="btn btn-outline btn-sm remove-basket-item" data-id="${escapeHtml(p._id)}">×</button>
                </div>
              </div>
            `;
          })
          .join('');

        body.innerHTML = `
          <div style="padding:2rem;">
            <div class="eyebrow">Project Specification List</div>
            <h2 class="heading-lg" style="margin-bottom:1rem;">Request Multi-Product Quote</h2>
            <div style="display:grid; gap:0.65rem; margin-bottom:1.5rem;">${rows || '<p>Basket is empty.</p>'}</div>
            <form id="basketQuoteForm" class="form-grid">
              <div class="form-group"><label>Full Name *</label><input class="form-control" name="name" required /></div>
              <div class="form-group"><label>Email *</label><input class="form-control" type="email" name="email" required /></div>
              <div class="form-group"><label>Phone / WhatsApp</label><input class="form-control" name="phone" /></div>
              <div class="form-group"><label>Preferred Showroom</label>
                <select class="form-control" name="location">
                  <option value="Lagos Head Office">Lagos Head Office</option>
                  <option value="Owerri Regional Branch">Owerri Regional Branch</option>
                  <option value="Port Harcourt Hub">Port Harcourt Hub</option>
                </select>
              </div>
              <div class="form-group full"><label>Project Notes</label><textarea class="form-control" name="notes" style="min-height:80px;" placeholder="Delivery location, timeline, or installation request..."></textarea></div>
              <div class="form-group full" style="display:flex; justify-content:flex-end;">
                <button type="submit" class="btn btn-primary">Submit Project Quote Request</button>
              </div>
            </form>
          </div>
        `;

        body.querySelectorAll('.basket-qty-input').forEach((inp) => {
          inp.addEventListener('change', () => {
            const target = quoteBasket.find((b) => b.productId === inp.dataset.qtyId);
            if (target) target.qty = Math.max(1, Number(inp.value) || 1);
            updateDock();
          });
        });

        body.querySelectorAll('.remove-basket-item').forEach((btn) => {
          btn.addEventListener('click', () => {
            quoteBasket = quoteBasket.filter((b) => b.productId !== btn.dataset.id);
            renderGrid();
            updateDock();
            if (!quoteBasket.length) backdrop.classList.remove('open');
            else renderBasketModal();
          });
        });

        document.getElementById('basketQuoteForm')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const summaryLines = quoteBasket.map((b) => {
            const p = products.find((x) => x._id === b.productId);
            return `- ${p?.name || 'Product'} (${p?.sku || ''}) × ${b.qty}`;
          });
          try {
            await apiFetch('/api/inquiries', {
              method: 'POST',
              body: JSON.stringify({
                name: fd.get('name'),
                email: fd.get('email'),
                phone: fd.get('phone'),
                location: fd.get('location'),
                category: 'Multi-Product Project Quote',
                subject: `Project Quote (${quoteBasket.length} Items)`,
                message: `Requested Items:\n${summaryLines.join('\n')}\n\nNotes: ${
                  fd.get('notes') || 'None'
                }`,
              }),
            });
            showToast('Multi-product quote sent to JP Rocks sales team!');
            quoteBasket = [];
            renderGrid();
            updateDock();
            backdrop.classList.remove('open');
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      };

      renderBasketModal();
      backdrop.classList.add('open');
    });

    renderCategoryPills();
    renderGrid();
    updateDock();
  } catch (err) {
    console.error('[Products Page Error]', err);
  }
})();
