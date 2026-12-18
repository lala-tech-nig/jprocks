/* ==========================================================================
   JP Rocks International — Dedicated Staff Profile Page Controller (Createable)
   ========================================================================== */

(async function initStaffPage() {
  const { apiFetch, getSiteContent, escapeHtml, showToast, initScrollReveals } = window.JPRocks;
  const {
    renderHeader,
    renderFooter,
    renderStaffCard,
    bindStaffModalTriggers,
    ensureModalRoot,
  } = window.JPRocksUI;

  try {
    let [site, staffList] = await Promise.all([getSiteContent(), apiFetch('/api/staff')]);

    renderHeader(site, 'staff');
    renderFooter(site);

    const banner = site.pageBanners?.staff || {};
    document.getElementById('staffBannerTitle').textContent =
      banner.title || 'Executive Leadership & Team';
    document.getElementById('staffBannerSubtitle').textContent = banner.subtitle || '';
    document.getElementById('leadershipSummaryText').textContent =
      site.about?.leadershipSummary || '';

    let activeDept = 'All';
    let searchTerm = '';

    const filtersEl = document.getElementById('staffDeptFilters');
    const gridEl = document.getElementById('staffCardsGrid');
    const searchEl = document.getElementById('staffSearchInput');

    function renderFilters() {
      const departments = ['All', ...new Set(staffList.map((s) => s.department).filter(Boolean))];
      if (!departments.includes(activeDept)) activeDept = 'All';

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

    function openCreateStaffModal() {
      const backdrop = ensureModalRoot();
      const body = document.getElementById('sharedModalBody');
      const hasToken = Boolean(localStorage.getItem('jprocks_admin_token'));

      body.innerHTML = `
        <div style="padding:2.25rem;">
          <div class="eyebrow">Team Directory CMS</div>
          <h2 class="heading-lg" style="margin-bottom:0.4rem;">Create New Staff Profile</h2>
          <p style="color:var(--text-secondary); font-size:0.92rem; margin:0 0 1.4rem;">
            Add a new executive, manager, or specialist card to the JP Rocks International team directory.
          </p>

          <form id="publicCreateStaffForm" class="form-grid">
            ${
              hasToken
                ? ''
                : `<div class="form-group full" style="padding:1rem; border-radius:10px; background:var(--wine-tint); border:1px solid var(--wine-soft);">
                    <strong style="color:var(--wine); font-size:0.86rem; display:block; margin-bottom:0.55rem;">
                      Admin Authorization Required to Publish
                    </strong>
                    <div class="form-grid">
                      <div class="form-group">
                        <label>Admin Email *</label>
                        <input type="email" class="form-control" id="csAdminEmail" required placeholder="admin@jprocks.org" />
                      </div>
                      <div class="form-group">
                        <label>Admin Password *</label>
                        <input type="password" class="form-control" id="csAdminPassword" required placeholder="Enter admin password" />
                      </div>
                    </div>
                  </div>`
            }
            <div class="form-group"><label>Full Name *</label><input class="form-control" id="csName" required placeholder="e.g. Engr. Chinedu Okafor" /></div>
            <div class="form-group"><label>Role / Title *</label><input class="form-control" id="csRole" required placeholder="e.g. Head of Solar Engineering" /></div>
            <div class="form-group"><label>Department</label><input class="form-control" id="csDept" value="Showroom & Operations" /></div>
            <div class="form-group"><label>Card Badge</label><input class="form-control" id="csBadge" value="Management" /></div>
            <div class="form-group full">
              <label>Portrait Photo (Cloudinary Upload or Image URL)</label>
              <div style="display:flex; flex-wrap:wrap; gap:0.6rem; align-items:center;">
                <input class="form-control" id="csImg" style="flex:1;" value="/assets/images/staff-adeniyi.svg" placeholder="https://res.cloudinary.com/..." />
                <label class="btn btn-outline btn-sm" style="margin:0; cursor:pointer;">
                  Upload Portrait
                  <input type="file" id="csPhotoUpload" accept="image/*" hidden />
                </label>
              </div>
            </div>
            <div class="form-group full"><label>Short Bio (shown on card) *</label><textarea class="form-control" id="csShortBio" required style="min-height:75px;" placeholder="Concise overview of leadership experience and impact..."></textarea></div>
            <div class="form-group full"><label>Full Bio / About Staff (one paragraph per line)</label><textarea class="form-control" id="csFullBio" style="min-height:95px;"></textarea></div>
            <div class="form-group"><label>Core Competencies (comma or new line separated)</label><textarea class="form-control" id="csComp" style="min-height:70px;" placeholder="Solar Design, Project Delivery, Client Advisory"></textarea></div>
            <div class="form-group"><label>Credentials / Education</label><input class="form-control" id="csEdu" placeholder="e.g. B.Eng Electrical Engineering" /></div>
            <div class="form-group"><label>LinkedIn URL</label><input class="form-control" id="csLinkedIn" placeholder="https://linkedin.com/in/..." /></div>
            <div class="form-group"><label>X / Twitter URL</label><input class="form-control" id="csTwitter" placeholder="https://x.com/..." /></div>
            <div class="form-group"><label>Instagram URL</label><input class="form-control" id="csInsta" placeholder="https://instagram.com/..." /></div>
            <div class="form-group"><label>Work Email</label><input class="form-control" type="email" id="csEmail" placeholder="name@jprocksinternational.com" /></div>
            <div class="form-group full"><label>Phone Number</label><input class="form-control" id="csPhone" placeholder="+234 ..." /></div>
            <div class="form-group full" style="display:flex; justify-content:flex-end; gap:0.75rem; margin-top:0.5rem;">
              <button type="submit" class="btn btn-primary">Publish Staff Profile Card</button>
            </div>
          </form>
        </div>
      `;

      const ensureAuth = async () => {
        if (localStorage.getItem('jprocks_admin_token')) return;
        const email = document.getElementById('csAdminEmail')?.value.trim();
        const password = document.getElementById('csAdminPassword')?.value;
        const auth = await apiFetch('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        localStorage.setItem('jprocks_admin_token', auth.token);
      };

      document.getElementById('csPhotoUpload')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          await ensureAuth();
          const fd = new FormData();
          fd.append('file', file);
          fd.append('folder', 'staff');
          const uploaded = await apiFetch('/api/upload', { method: 'POST', body: fd });
          document.getElementById('csImg').value = uploaded.url;
          showToast('Portrait uploaded to Cloudinary!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });

      document.getElementById('publicCreateStaffForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await ensureAuth();
          const toLines = (v) =>
            String(v || '')
              .split(/\n|,/)
              .map((s) => s.trim())
              .filter(Boolean);

          const payload = {
            name: document.getElementById('csName').value.trim(),
            role: document.getElementById('csRole').value.trim(),
            department: document.getElementById('csDept').value.trim(),
            badge: document.getElementById('csBadge').value.trim(),
            imageUrl: document.getElementById('csImg').value.trim(),
            shortBio: document.getElementById('csShortBio').value.trim(),
            fullBio: String(document.getElementById('csFullBio').value || '')
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
            coreCompetencies: toLines(document.getElementById('csComp').value),
            education: document.getElementById('csEdu').value.trim(),
            socials: {
              linkedin: document.getElementById('csLinkedIn').value.trim(),
              twitter: document.getElementById('csTwitter').value.trim(),
              instagram: document.getElementById('csInsta').value.trim(),
              email: document.getElementById('csEmail').value.trim(),
              phone: document.getElementById('csPhone').value.trim(),
            },
            order: staffList.length + 1,
            isActive: true,
          };

          await apiFetch('/api/staff', { method: 'POST', body: JSON.stringify(payload) });
          staffList = await apiFetch('/api/staff');
          renderFilters();
          renderGrid();
          backdrop.classList.remove('open');
          showToast('New staff profile card created!');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });

      backdrop.classList.add('open');
    }

    document
      .getElementById('createStaffProfileBtn')
      ?.addEventListener('click', openCreateStaffModal);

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
