/* ==========================================================================
   JP Rocks International — Dedicated Staff Profile Page Controller
   ========================================================================== */

(async function initStaffPage() {
  const { apiFetch, getSiteContent, escapeHtml, initScrollReveals } = window.JPRocks;
  const { renderHeader, renderFooter, renderStaffCard, bindStaffModalTriggers } = window.JPRocksUI;

  try {
    const [site, staffList] = await Promise.all([getSiteContent(), apiFetch('/api/staff')]);

    renderHeader(site, 'staff');
    renderFooter(site);

    const banner = site.pageBanners?.staff || {};
    document.getElementById('staffBannerTitle').textContent =
      banner.title || 'Executive Leadership & Team';
    document.getElementById('staffBannerSubtitle').textContent = banner.subtitle || '';
    document.getElementById('leadershipSummaryText').textContent =
      site.about?.leadershipSummary || '';

    const departments = ['All', ...new Set(staffList.map((s) => s.department).filter(Boolean))];
    let activeDept = 'All';
    let searchTerm = '';

    const filtersEl = document.getElementById('staffDeptFilters');
    const gridEl = document.getElementById('staffCardsGrid');
    const searchEl = document.getElementById('staffSearchInput');

    function renderFilters() {
      filtersEl.innerHTML = departments
        .map(
          (dept) =>
            `<button class="filter-pill ${dept === activeDept ? 'active' : ''}" data-dept="${escapeHtml(
              dept
            )}">${escapeHtml(dept)}</button>`
        )
        .join('');

      filtersEl.querySelectorAll('.filter-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeDept = btn.dataset.dept;
          renderFilters();
          renderGrid();
        });
      });
    }

    function renderGrid() {
      const q = searchTerm.trim().toLowerCase();
      const filtered = staffList.filter((m) => {
        const deptOk = activeDept === 'All' || m.department === activeDept;
        const textOk =
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.role.toLowerCase().includes(q) ||
          (m.shortBio || '').toLowerCase().includes(q);
        return deptOk && textOk;
      });

      if (!filtered.length) {
        gridEl.innerHTML = `<div class="card" style="padding:2.5rem; grid-column:1/-1; text-align:center;">
          <p class="lead" style="margin:0;">No team profiles matched your filter.</p>
        </div>`;
        return;
      }

      gridEl.innerHTML = filtered.map((m, idx) => renderStaffCard(m, idx)).join('');
      bindStaffModalTriggers(gridEl, staffList);
      initScrollReveals();
    }

    searchEl.addEventListener('input', (e) => {
      searchTerm = e.target.value;
      renderGrid();
    });

    renderFilters();
    renderGrid();
  } catch (err) {
    console.error('[Staff Page Error]', err);
  }
})();
