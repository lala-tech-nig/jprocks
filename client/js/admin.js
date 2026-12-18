/* ==========================================================================
   JP Rocks International — Full CMS Admin Control Portal
   ========================================================================== */

(function initAdminPortal() {
  const {
    apiFetch,
    resolveAssetUrl,
    isVideoMedia,
    renderMediaElement,
    showToast,
    escapeHtml,
  } = window.JPRocks;

  const loginView = document.getElementById('adminLoginView');
  const dashboardView = document.getElementById('adminDashboardView');
  const loginForm = document.getElementById('adminLoginForm');
  const contentArea = document.getElementById('adminContentArea');
  const tabTitleEl = document.getElementById('adminTabTitle');
  const topActionsEl = document.getElementById('adminTopActions');
  const userLabelEl = document.getElementById('adminUserLabel');
  const cloudinaryBadgeEl = document.getElementById('cloudinaryStatusBadge');

  const modalBackdrop = document.getElementById('adminModalBackdrop');
  const modalBody = document.getElementById('adminModalBody');
  document.getElementById('adminModalClose').addEventListener('click', closeAdminModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeAdminModal();
  });

  function openAdminModal(html) {
    modalBody.innerHTML = html;
    modalBackdrop.classList.add('open');
  }
  function closeAdminModal() {
    modalBackdrop.classList.remove('open');
  }

  let currentTab = 'overview';
  let state = {
    admin: null,
    site: null,
    products: [],
    staff: [],
    partners: [],
    gallery: [],
    mediaLibrary: [],
    cloudinaryStatus: { configured: false, cloudName: '' },
    inquiries: [],
    summary: null,
  };

  /* ========================================================================
     Auth Lifecycle
     ======================================================================== */
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: document.getElementById('loginEmail').value.trim(),
          password: document.getElementById('loginPassword').value,
        }),
      });
      localStorage.setItem('jprocks_admin_token', data.token);
      state.admin = data.admin;
      showToast('Welcome back to JP Rocks CMS!');
      await bootDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('adminLogoutBtn').addEventListener('click', () => {
    localStorage.removeItem('jprocks_admin_token');
    dashboardView.style.display = 'none';
    loginView.style.display = 'grid';
    showToast('Signed out.');
  });

  async function checkSession() {
    const token = localStorage.getItem('jprocks_admin_token');
    if (!token) return;
    try {
      state.admin = await apiFetch('/api/auth/me');
      await bootDashboard();
    } catch {
      localStorage.removeItem('jprocks_admin_token');
    }
  }

  async function refreshAllData() {
    const [site, products, staff, partners, gallery, inquiries, summary, mediaLibrary, cloudStatus] =
      await Promise.all([
        apiFetch('/api/site'),
        apiFetch('/api/products'),
        apiFetch('/api/staff?includeInactive=true'),
        apiFetch('/api/partners?includeInactive=true'),
        apiFetch('/api/gallery'),
        apiFetch('/api/inquiries'),
        apiFetch('/api/site/dashboard/summary'),
        apiFetch('/api/upload/library'),
        apiFetch('/api/upload/status'),
      ]);
    state.site = site;
    state.products = products;
    state.staff = staff;
    state.partners = partners;
    state.gallery = gallery;
    state.inquiries = inquiries;
    state.summary = summary;
    state.mediaLibrary = mediaLibrary;
    state.cloudinaryStatus = cloudStatus;

    if (cloudinaryBadgeEl) {
      if (cloudStatus.configured) {
        cloudinaryBadgeEl.className = 'cloudinary-badge ok';
        cloudinaryBadgeEl.textContent = `Cloudinary Connected (${cloudStatus.cloudName})`;
      } else {
        cloudinaryBadgeEl.className = 'cloudinary-badge warn';
        cloudinaryBadgeEl.textContent = 'Cloudinary Not Configured (.env)';
      }
    }
  }

  async function bootDashboard() {
    loginView.style.display = 'none';
    dashboardView.style.display = 'grid';
    userLabelEl.textContent = `Signed in as ${state.admin?.email || 'Admin'}`;
    await refreshAllData();
    switchTab(currentTab);
  }

  document.getElementById('adminNav').addEventListener('click', (e) => {
    const btn = e.target.closest('.admin-nav-btn');
    if (!btn) return;
    switchTab(btn.dataset.tab);
  });

  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.admin-nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    topActionsEl.innerHTML = '';

    const titles = {
      overview: 'Dashboard Overview',
      brand: 'Brand, Contact & Locations',
      hero: 'Hero Product Carousel',
      about: 'About Us, Story & Page Banners',
      offerings: 'Mission, Vision, Values & Offerings',
      products: 'Products Catalog CMS',
      staff: 'Staff & Executive Profiles',
      partners: 'Strategic Partners',
      gallery: 'Showroom & Gallery',
      media: 'Cloudinary Media Library',
      inquiries: 'Customer Inquiries Inbox',
      security: 'Admin Security',
    };
    tabTitleEl.textContent = titles[tab] || 'CMS Control';

    const renderers = {
      overview: renderOverviewTab,
      brand: renderBrandTab,
      hero: renderHeroTab,
      about: renderAboutTab,
      offerings: renderOfferingsTab,
      products: renderProductsTab,
      staff: renderStaffTab,
      partners: renderPartnersTab,
      gallery: renderGalleryTab,
      media: renderMediaTab,
      inquiries: renderInquiriesTab,
      security: renderSecurityTab,
    };
    renderers[tab]?.();
  }

  /* ========================================================================
     Shared Cloudinary Upload, Preview & Media Library Picker Helpers
     ======================================================================== */
  async function handleMediaUpload(fileInput, targetUrlInput, folder = 'general') {
    const file = fileInput.files?.[0];
    if (!file) return;
    const labelEl = fileInput.closest('label');
    const originalLabel = labelEl ? labelEl.childNodes[0].textContent : '';
    if (labelEl) labelEl.childNodes[0].textContent = 'Uploading... ';

    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', folder);

    try {
      const asset = await apiFetch('/api/upload', { method: 'POST', body: fd });
      targetUrlInput.value = asset.url;
      targetUrlInput.dispatchEvent(new Event('input', { bubbles: true }));
      state.mediaLibrary = [asset, ...state.mediaLibrary.filter((a) => a._id !== asset._id)];
      showToast(
        `${asset.resourceType === 'video' ? 'Video' : 'Image'} uploaded to Cloudinary!`
      );
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      if (labelEl) labelEl.childNodes[0].textContent = originalLabel;
      fileInput.value = '';
    }
  }

  function updateInlinePreview(inputEl) {
    const previewBox = inputEl
      .closest('.form-group')
      ?.querySelector('.inline-media-preview');
    if (!previewBox) return;
    const val = inputEl.value.trim();
    if (!val) {
      previewBox.style.display = 'none';
      previewBox.innerHTML = '';
      return;
    }
    previewBox.style.display = 'block';
    previewBox.innerHTML = renderMediaElement({
      url: val,
      autoplay: false,
      controls: isVideoMedia(val),
      muted: true,
      width: 400,
    });
  }

  function openMediaPicker(onSelectAsset) {
    const prevContent = modalBody.innerHTML;
    const wasModalOpen = modalBackdrop.classList.contains('open');

    const pickerBackdrop = document.createElement('div');
    pickerBackdrop.className = 'modal-backdrop open';
    pickerBackdrop.style.zIndex = '2500';
    pickerBackdrop.innerHTML = `
      <div class="modal-dialog" style="max-width:860px; padding:1.75rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
          <h3 class="heading-md" style="margin:0;">Select from Cloudinary Media Library</h3>
          <button type="button" class="modal-close" style="position:static; margin:0;" id="closePickerBtn">&times;</button>
        </div>
        ${
          state.mediaLibrary.length
            ? `<div class="media-library-grid">
                ${state.mediaLibrary
                  .map(
                    (asset) => `
                    <div class="media-asset-card" style="cursor:pointer;" data-url="${escapeHtml(
                      asset.url
                    )}" data-type="${escapeHtml(asset.resourceType)}">
                      <div class="media-asset-preview">
                        <img src="${escapeHtml(asset.thumbnailUrl || asset.url)}" alt="${escapeHtml(
                      asset.title || ''
                    )}" />
                        <span class="media-video-pill" style="top:0.5rem; right:0.5rem;">${escapeHtml(
                          asset.resourceType.toUpperCase()
                        )}</span>
                      </div>
                      <div class="media-asset-meta">
                        <strong style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(
                          asset.title || asset.publicId
                        )}</strong>
                        <span style="color:var(--text-muted);">${escapeHtml(asset.folder)}</span>
                      </div>
                    </div>`
                  )
                  .join('')}
              </div>`
            : `<p style="color:var(--text-muted);">No assets uploaded to Cloudinary yet. Upload an image or video first, or paste a Cloudinary URL directly.</p>`
        }
      </div>
    `;
    document.body.appendChild(pickerBackdrop);

    const closePicker = () => pickerBackdrop.remove();
    pickerBackdrop.querySelector('#closePickerBtn').addEventListener('click', closePicker);
    pickerBackdrop.addEventListener('click', (e) => {
      if (e.target === pickerBackdrop) closePicker();
    });
    pickerBackdrop.querySelectorAll('.media-asset-card').forEach((card) => {
      card.addEventListener('click', () => {
        onSelectAsset(card.dataset.url, card.dataset.type);
        closePicker();
      });
    });

    if (!wasModalOpen && prevContent) {
      // no-op
    }
  }

  function wireUploadWidgets(root = document) {
    root.querySelectorAll('[data-upload-for]').forEach((fileInput) => {
      fileInput.addEventListener('change', () => {
        const targetSelector = fileInput.getAttribute('data-upload-for');
        const folder = fileInput.getAttribute('data-folder') || 'general';
        const target = root.querySelector(targetSelector);
        if (target) handleMediaUpload(fileInput, target, folder);
      });
    });

    root.querySelectorAll('[data-pick-for]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = root.querySelector(btn.getAttribute('data-pick-for'));
        if (!target) return;
        openMediaPicker((url) => {
          target.value = url;
          target.dispatchEvent(new Event('input', { bubbles: true }));
        });
      });
    });

    root.querySelectorAll('[data-media-preview-input]').forEach((inp) => {
      updateInlinePreview(inp);
      inp.addEventListener('input', () => updateInlinePreview(inp));
    });
  }

  function uploadFieldMarkup(id, label, value = '', options = {}) {
    const folder = options.folder || 'general';
    const accept = options.accept || 'image/*,video/*';
    const buttonText = options.buttonText || 'Upload Image / Video';

    return `
      <div class="form-group full">
        <label>${escapeHtml(label)}</label>
        <div class="upload-row">
          <input type="text" class="form-control" id="${escapeHtml(id)}" data-media-preview-input value="${escapeHtml(
      value
    )}" placeholder="https://res.cloudinary.com/... or /assets/images/..." />
          <label class="btn btn-outline btn-sm" style="margin:0; cursor:pointer;">
            ${escapeHtml(buttonText)}
            <input type="file" accept="${escapeHtml(accept)}" hidden data-upload-for="#${escapeHtml(
      id
    )}" data-folder="${escapeHtml(folder)}" />
          </label>
          <button type="button" class="btn btn-outline btn-sm" data-pick-for="#${escapeHtml(id)}">
            Library
          </button>
        </div>
        <div class="inline-media-preview" style="display:none;"></div>
      </div>
    `;
  }

  async function saveSitePatch(patch, successMsg = 'Changes saved to database!') {
    state.site = await apiFetch('/api/site', {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    showToast(successMsg);
  }

  const linesToArr = (str) =>
    String(str || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  const arrToLines = (arr) => (Array.isArray(arr) ? arr.join('\n') : '');

  /* ========================================================================
     1. Overview Tab
     ======================================================================== */
  function renderOverviewTab() {
    const c = state.summary?.counts || {};
    const recent = state.summary?.recentInquiries || [];

    contentArea.innerHTML = `
      <div class="grid-4" style="margin-bottom:1.5rem;">
        <div class="stat-card"><span class="stat-value">${c.products ?? 0}</span><span class="stat-label">Products Listed</span></div>
        <div class="stat-card"><span class="stat-value">${c.staff ?? 0}</span><span class="stat-label">Staff Profiles</span></div>
        <div class="stat-card"><span class="stat-value">${c.partners ?? 0}</span><span class="stat-label">Partners</span></div>
        <div class="stat-card"><span class="stat-value">${c.newInquiries ?? 0}</span><span class="stat-label">Unread Inquiries (${c.inquiries ?? 0} total)</span></div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel-header">
          <h3 class="heading-md" style="margin:0;">Recent Customer Inquiries</h3>
          <button class="btn btn-outline btn-sm" id="goInquiriesBtn">Open Full Inbox</button>
        </div>
        ${
          recent.length
            ? `<div class="admin-table-wrap">
                <table class="admin-table">
                  <thead><tr><th>Client</th><th>Subject / Interest</th><th>Hub</th><th>Status</th></tr></thead>
                  <tbody>
                    ${recent
                      .map(
                        (inq) => `
                        <tr>
                          <td><strong>${escapeHtml(inq.name)}</strong><br/><span style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(
                          inq.email
                        )}</span></td>
                          <td>${escapeHtml(inq.subject || inq.category)}</td>
                          <td>${escapeHtml(inq.location || '—')}</td>
                          <td><span class="status-pill ${escapeHtml(inq.status)}">${escapeHtml(
                          inq.status
                        )}</span></td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
            : `<p style="color:var(--text-muted); margin:0;">No inquiries received yet.</p>`
        }
      </div>
    `;

    document.getElementById('goInquiriesBtn')?.addEventListener('click', () => switchTab('inquiries'));
  }

  /* ========================================================================
     2. Brand, Contact & Locations Tab
     ======================================================================== */
  function renderBrandTab() {
    const b = state.site.brand || {};
    const c = state.site.contact || {};
    const s = state.site.socials || {};
    const f = state.site.footer || {};
    const locations = JSON.parse(JSON.stringify(c.locations || []));

    contentArea.innerHTML = `
      <form id="brandContactForm" class="admin-panel">
        <div class="admin-panel-header">
          <h3 class="heading-md" style="margin:0;">Brand Identity &amp; Theme Colors</h3>
          <button type="submit" class="btn btn-primary btn-sm">Save Brand &amp; Contact</button>
        </div>
        <div class="form-grid">
          <div class="form-group"><label>Company Name</label><input class="form-control" id="bName" value="${escapeHtml(b.companyName)}" /></div>
          <div class="form-group"><label>Founded Year</label><input class="form-control" type="number" id="bYear" value="${escapeHtml(b.foundedYear || 2014)}" /></div>
          <div class="form-group full"><label>Tagline</label><input class="form-control" id="bTagline" value="${escapeHtml(b.tagline)}" /></div>
          <div class="form-group"><label>Brand Primary Color (Wine)</label><input class="form-control" type="color" id="bPrimary" value="${escapeHtml(b.primaryColor || '#721C24')}" style="height:44px;" /></div>
          <div class="form-group"><label>Accent Color (Gold)</label><input class="form-control" type="color" id="bAccent" value="${escapeHtml(b.accentColor || '#C59B48')}" style="height:44px;" /></div>
          ${uploadFieldMarkup('bLogoUrl', 'Custom Logo Image URL (leave blank for built-in monogram)', b.logoUrl || '', { folder: 'brand', accept: 'image/*' })}
        </div>

        <h3 class="heading-md" style="margin:2rem 0 1rem;">Contact Details &amp; Social Media</h3>
        <div class="form-grid">
          <div class="form-group"><label>General Email</label><input class="form-control" id="cEmail" value="${escapeHtml(c.email)}" /></div>
          <div class="form-group"><label>Sales Email</label><input class="form-control" id="cSalesEmail" value="${escapeHtml(c.salesEmail)}" /></div>
          <div class="form-group"><label>Primary Phone</label><input class="form-control" id="cPhone1" value="${escapeHtml(c.phonePrimary)}" /></div>
          <div class="form-group"><label>Secondary Phone</label><input class="form-control" id="cPhone2" value="${escapeHtml(c.phoneSecondary)}" /></div>
          <div class="form-group"><label>WhatsApp Number</label><input class="form-control" id="cWhatsapp" value="${escapeHtml(c.whatsapp)}" /></div>
          <div class="form-group"><label>Working Hours</label><input class="form-control" id="cHours" value="${escapeHtml(c.workingHours)}" /></div>
          <div class="form-group"><label>LinkedIn URL</label><input class="form-control" id="sLinkedin" value="${escapeHtml(s.linkedin)}" /></div>
          <div class="form-group"><label>Instagram URL</label><input class="form-control" id="sInstagram" value="${escapeHtml(s.instagram)}" /></div>
          <div class="form-group"><label>X / Twitter URL</label><input class="form-control" id="sTwitter" value="${escapeHtml(s.twitter)}" /></div>
          <div class="form-group"><label>Facebook URL</label><input class="form-control" id="sFacebook" value="${escapeHtml(s.facebook)}" /></div>
        </div>

        <h3 class="heading-md" style="margin:2rem 0 1rem;">Showroom &amp; Branch Locations</h3>
        <div id="locationsRepeater"></div>
        <button type="button" class="btn btn-outline btn-sm" id="addLocationBtn">+ Add Showroom Location</button>

        <h3 class="heading-md" style="margin:2rem 0 1rem;">Footer Content</h3>
        <div class="form-grid">
          <div class="form-group full"><label>Footer Summary Text</label><textarea class="form-control" id="fSummary" style="min-height:80px;">${escapeHtml(f.summaryText)}</textarea></div>
          <div class="form-group full"><label>Copyright Text</label><input class="form-control" id="fCopy" value="${escapeHtml(f.copyrightText)}" /></div>
        </div>

        <div style="margin-top:1.5rem; display:flex; justify-content:flex-end;">
          <button type="submit" class="btn btn-primary">Save All Brand &amp; Contact Settings</button>
        </div>
      </form>
    `;

    const rep = document.getElementById('locationsRepeater');
    function drawLocations() {
      rep.innerHTML = locations
        .map(
          (loc, i) => `
          <div class="repeater-item">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
              <strong>Location #${i + 1}</strong>
              <button type="button" class="btn btn-danger btn-sm remove-loc-btn" data-idx="${i}">Remove</button>
            </div>
            <div class="form-grid">
              <div class="form-group"><label>City</label><input class="form-control loc-city" data-idx="${i}" value="${escapeHtml(loc.city)}" /></div>
              <div class="form-group"><label>Branch Title</label><input class="form-control loc-title" data-idx="${i}" value="${escapeHtml(loc.title)}" /></div>
              <div class="form-group full"><label>Address</label><input class="form-control loc-addr" data-idx="${i}" value="${escapeHtml(loc.address)}" /></div>
              <div class="form-group"><label>Phone</label><input class="form-control loc-phone" data-idx="${i}" value="${escapeHtml(loc.phone)}" /></div>
              <div class="form-group"><label>Email</label><input class="form-control loc-email" data-idx="${i}" value="${escapeHtml(loc.email)}" /></div>
            </div>
          </div>
        `
        )
        .join('');

      rep.querySelectorAll('.remove-loc-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncLocationsFromDom();
          locations.splice(Number(btn.dataset.idx), 1);
          drawLocations();
        });
      });
    }

    function syncLocationsFromDom() {
      rep.querySelectorAll('.repeater-item').forEach((card, i) => {
        locations[i] = {
          ...locations[i],
          city: card.querySelector('.loc-city').value,
          title: card.querySelector('.loc-title').value,
          address: card.querySelector('.loc-addr').value,
          phone: card.querySelector('.loc-phone').value,
          email: card.querySelector('.loc-email').value,
        };
      });
    }

    document.getElementById('addLocationBtn').addEventListener('click', () => {
      syncLocationsFromDom();
      locations.push({ city: 'New City', title: 'Branch Showroom', address: '', phone: '', email: '' });
      drawLocations();
    });

    drawLocations();
    wireUploadWidgets(contentArea);

    document.getElementById('brandContactForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      syncLocationsFromDom();
      try {
        await saveSitePatch({
          brand: {
            companyName: document.getElementById('bName').value.trim(),
            shortName: 'JP ROCKS',
            tagline: document.getElementById('bTagline').value.trim(),
            foundedYear: Number(document.getElementById('bYear').value) || 2014,
            logoUrl: document.getElementById('bLogoUrl').value.trim(),
            primaryColor: document.getElementById('bPrimary').value,
            secondaryColor: '#FFFFFF',
            accentColor: document.getElementById('bAccent').value,
          },
          contact: {
            email: document.getElementById('cEmail').value.trim(),
            salesEmail: document.getElementById('cSalesEmail').value.trim(),
            phonePrimary: document.getElementById('cPhone1').value.trim(),
            phoneSecondary: document.getElementById('cPhone2').value.trim(),
            whatsapp: document.getElementById('cWhatsapp').value.trim(),
            workingHours: document.getElementById('cHours').value.trim(),
            locations,
          },
          socials: {
            linkedin: document.getElementById('sLinkedin').value.trim(),
            instagram: document.getElementById('sInstagram').value.trim(),
            twitter: document.getElementById('sTwitter').value.trim(),
            facebook: document.getElementById('sFacebook').value.trim(),
          },
          footer: {
            summaryText: document.getElementById('fSummary').value.trim(),
            copyrightText: document.getElementById('fCopy').value.trim(),
          },
        });
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  /* ========================================================================
     3. Hero Product Carousel Tab
     ======================================================================== */
  function renderHeroTab() {
    const slides = JSON.parse(JSON.stringify(state.site.heroSlides || []));
    const interval = state.site.heroSettings?.autoplayIntervalMs || 5500;
    const bm = state.site.brandMarquee || {};
    const ms = state.site.mediaShowcase || {};

    const serializeBrands = (arr) =>
      (arr || []).map((b) => `${b.name} :: ${b.category || ''} :: ${b.logoUrl} :: ${b.href || '/products.html'}`).join('\n');
    const parseBrands = (text) =>
      linesToArr(text).map((line) => {
        const [name, category, logoUrl, href] = line.split('::').map((x) => (x || '').trim());
        return { name, category, logoUrl: logoUrl || '/assets/logos/empolo.svg', href: href || '/products.html' };
      });
    const serializeReels = (arr) =>
      (arr || []).map((r) => `${r.title} :: ${r.tag || ''} :: ${r.mediaType || 'image'} :: ${r.mediaUrl} :: ${r.subtitle || ''} :: ${r.linkUrl || '/products.html'}`).join('\n');
    const parseReels = (text) =>
      linesToArr(text).map((line) => {
        const [title, tag, mediaType, mediaUrl, subtitle, linkUrl] = line.split('::').map((x) => (x || '').trim());
        return {
          title,
          tag,
          mediaType: mediaType === 'video' ? 'video' : 'image',
          mediaUrl,
          subtitle,
          linkUrl: linkUrl || '/products.html',
        };
      });

    contentArea.innerHTML = `
      <form id="heroSlidesForm" class="admin-panel">
        <div class="admin-panel-header">
          <h3 class="heading-md" style="margin:0;">Hero Product Carousel Slides</h3>
          <div style="display:flex; gap:0.6rem;">
            <button type="button" class="btn btn-outline btn-sm" id="addSlideBtn">+ Add Slide</button>
            <button type="submit" class="btn btn-primary btn-sm">Save Carousel &amp; Media</button>
          </div>
        </div>
        <div class="form-group" style="max-width:280px; margin-bottom:1.25rem;">
          <label>Autoplay Interval (ms)</label>
          <input type="number" class="form-control" id="heroInterval" value="${interval}" min="2000" step="500" />
        </div>
        <div id="slidesRepeater"></div>

        <h3 class="heading-md" style="margin:2rem 0 0.75rem;">Parallel Sliding Brand Logos Marquee (Below 2500+ Stats)</h3>
        <div class="form-grid">
          <div class="form-group"><label>Marquee Title</label><input class="form-control" id="bmTitle" value="${escapeHtml(bm.title || 'Brands We Work With')}" /></div>
          <div class="form-group"><label>Marquee Eyebrow</label><input class="form-control" id="bmEyebrow" value="${escapeHtml(bm.eyebrow || 'Global Supply & OEM Network')}" /></div>
          <div class="form-group full"><label>Top Row Brands (one per line: Name :: Category :: LogoURL :: LinkURL)</label><textarea class="form-control" id="bmTop" style="min-height:105px;">${escapeHtml(serializeBrands(bm.topRowBrands))}</textarea></div>
          <div class="form-group full"><label>Bottom Row Brands (one per line: Name :: Category :: LogoURL :: LinkURL)</label><textarea class="form-control" id="bmBottom" style="min-height:105px;">${escapeHtml(serializeBrands(bm.bottomRowBrands))}</textarea></div>
        </div>

        <h3 class="heading-md" style="margin:2rem 0 0.75rem;">Home Visual Experience Reels (Images &amp; Videos)</h3>
        <div class="form-grid">
          <div class="form-group"><label>Showcase Title</label><input class="form-control" id="msTitle" value="${escapeHtml(ms.title || '')}" /></div>
          <div class="form-group"><label>Showcase Subtitle</label><input class="form-control" id="msSubtitle" value="${escapeHtml(ms.subtitle || '')}" /></div>
          <div class="form-group full"><label>Reels (one per line: Title :: Tag :: image|video :: MediaURL :: Subtitle :: LinkURL)</label><textarea class="form-control" id="msReels" style="min-height:115px;">${escapeHtml(serializeReels(ms.reels))}</textarea></div>
        </div>
      </form>
    `;

    const rep = document.getElementById('slidesRepeater');
    function drawSlides() {
      rep.innerHTML = slides
        .map(
          (sl, i) => `
          <div class="repeater-item">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
              <strong>Slide #${i + 1}: ${escapeHtml(sl.title || 'New Slide')}</strong>
              <button type="button" class="btn btn-danger btn-sm remove-slide-btn" data-idx="${i}">Remove</button>
            </div>
            <div class="form-grid">
              <div class="form-group"><label>Slide Title</label><input class="form-control sl-title" value="${escapeHtml(sl.title)}" /></div>
              <div class="form-group"><label>Subtitle / Division</label><input class="form-control sl-sub" value="${escapeHtml(sl.subtitle)}" /></div>
              <div class="form-group"><label>Category Tag</label><input class="form-control sl-cat" value="${escapeHtml(sl.category)}" /></div>
              <div class="form-group"><label>Badge</label><input class="form-control sl-badge" value="${escapeHtml(sl.badge)}" /></div>
              <div class="form-group"><label>Media Type</label>
                <select class="form-control sl-type">
                  <option value="image" ${sl.mediaType !== 'video' ? 'selected' : ''}>Cloudinary Image</option>
                  <option value="video" ${sl.mediaType === 'video' ? 'selected' : ''}>Cloudinary Video</option>
                </select>
              </div>
              <div class="form-group"><label>CTA Button Text</label><input class="form-control sl-cta-text" value="${escapeHtml(sl.ctaText || 'Explore Products')}" /></div>
              <div class="form-group full"><label>Description</label><textarea class="form-control sl-desc" style="min-height:70px;">${escapeHtml(sl.description)}</textarea></div>
              <div class="form-group full"><label>CTA Link</label><input class="form-control sl-cta-link" value="${escapeHtml(sl.ctaLink || '/products.html')}" /></div>
              ${uploadFieldMarkup(`slImg_${i}`, 'Slide Image / Poster URL (Cloudinary)', sl.imageUrl || '', { folder: 'carousel' })}
              ${uploadFieldMarkup(`slVid_${i}`, 'Slide Video URL (optional, when Media Type = Video)', sl.videoUrl || '', { folder: 'carousel', accept: 'video/*,image/*', buttonText: 'Upload Video' })}
            </div>
          </div>
        `
        )
        .join('');

      wireUploadWidgets(rep);
      rep.querySelectorAll('.remove-slide-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncSlidesFromDom();
          slides.splice(Number(btn.dataset.idx), 1);
          drawSlides();
        });
      });
    }

    function syncSlidesFromDom() {
      rep.querySelectorAll('.repeater-item').forEach((card, i) => {
        slides[i] = {
          ...slides[i],
          title: card.querySelector('.sl-title').value,
          subtitle: card.querySelector('.sl-sub').value,
          category: card.querySelector('.sl-cat').value,
          badge: card.querySelector('.sl-badge').value,
          description: card.querySelector('.sl-desc').value,
          ctaText: card.querySelector('.sl-cta-text').value,
          ctaLink: card.querySelector('.sl-cta-link').value,
          mediaType: card.querySelector('.sl-type').value,
          imageUrl: card.querySelector(`#slImg_${i}`).value,
          videoUrl: card.querySelector(`#slVid_${i}`).value,
          posterUrl: card.querySelector(`#slImg_${i}`).value,
          order: i + 1,
          isActive: true,
        };
      });
    }

    document.getElementById('addSlideBtn').addEventListener('click', () => {
      syncSlidesFromDom();
      slides.push({
        title: 'New Product Spotlight',
        subtitle: 'JP Rocks Collection',
        category: 'Sanitary Wares',
        badge: 'Featured',
        description: '',
        imageUrl: '/assets/images/hero-empolo-bathroom.svg',
        ctaText: 'Explore Products',
        ctaLink: '/products.html',
      });
      drawSlides();
    });

    drawSlides();

    document.getElementById('heroSlidesForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      syncSlidesFromDom();
      try {
        await saveSitePatch({
          heroSettings: {
            ...state.site.heroSettings,
            autoplayIntervalMs: Number(document.getElementById('heroInterval').value) || 5500,
          },
          heroSlides: slides,
          brandMarquee: {
            ...bm,
            title: document.getElementById('bmTitle').value.trim(),
            eyebrow: document.getElementById('bmEyebrow').value.trim(),
            topRowBrands: parseBrands(document.getElementById('bmTop').value),
            bottomRowBrands: parseBrands(document.getElementById('bmBottom').value),
          },
          mediaShowcase: {
            ...ms,
            title: document.getElementById('msTitle').value.trim(),
            subtitle: document.getElementById('msSubtitle').value.trim(),
            reels: parseReels(document.getElementById('msReels').value),
          },
        });
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  /* ========================================================================
     4. About Us, Our Story, MD Quote & Page Banners
     ======================================================================== */
  function renderAboutTab() {
    const ab = state.site.about || {};
    const pb = state.site.pageBanners || {};

    contentArea.innerHTML = `
      <form id="aboutCmsForm" class="admin-panel">
        <div class="admin-panel-header">
          <h3 class="heading-md" style="margin:0;">Company Profile, Our Story &amp; MD/CEO Message</h3>
          <button type="submit" class="btn btn-primary btn-sm">Save About &amp; Banners</button>
        </div>

        <div class="form-grid">
          <div class="form-group full"><label>About Section Headline</label><input class="form-control" id="abHeadline" value="${escapeHtml(ab.headline)}" /></div>
          <div class="form-group full"><label>About Us Introduction (separate paragraphs with blank line)</label><textarea class="form-control" id="abIntro" style="min-height:140px;">${escapeHtml(ab.intro)}</textarea></div>
          <div class="form-group full"><label>Our Story Title</label><input class="form-control" id="abStoryTitle" value="${escapeHtml(ab.storyTitle)}" /></div>
          <div class="form-group full"><label>Our Story Paragraphs (one paragraph per line)</label><textarea class="form-control" id="abStoryParas" style="min-height:150px;">${escapeHtml(arrToLines(ab.storyParagraphs))}</textarea></div>
          <div class="form-group full"><label>Leadership Overview Summary</label><textarea class="form-control" id="abLeadSummary" style="min-height:110px;">${escapeHtml(ab.leadershipSummary)}</textarea></div>
          <div class="form-group"><label>MD/CEO Message Title</label><input class="form-control" id="abMdTitle" value="${escapeHtml(ab.mdQuoteTitle)}" /></div>
          <div class="form-group"><label>MD/CEO Author Name</label><input class="form-control" id="abMdAuthor" value="${escapeHtml(ab.mdQuoteAuthor)}" /></div>
          <div class="form-group full"><label>MD/CEO Role</label><input class="form-control" id="abMdRole" value="${escapeHtml(ab.mdQuoteRole)}" /></div>
          <div class="form-group full"><label>MD/CEO Quote Message</label><textarea class="form-control" id="abMdQuote" style="min-height:130px;">${escapeHtml(ab.mdQuote)}</textarea></div>
          ${uploadFieldMarkup('abMdImg', 'MD/CEO Portrait Image', ab.mdImageUrl || '', { folder: 'staff', accept: 'image/*' })}
          <div class="form-group"><label>Home Showroom Media Type</label>
            <select class="form-control" id="abShowType">
              <option value="image" ${ab.showroomMediaType !== 'video' ? 'selected' : ''}>Image</option>
              <option value="video" ${ab.showroomMediaType === 'video' ? 'selected' : ''}>Video Walkthrough</option>
            </select>
          </div>
          ${uploadFieldMarkup('abShowMedia', 'Home Showroom Showcase Image or Video (Cloudinary)', ab.showroomMediaUrl || '/assets/images/showroom-lagos.svg', { folder: 'gallery' })}
        </div>

        <h3 class="heading-md" style="margin:2rem 0 1rem;">Page Banner Titles &amp; Subtitles</h3>
        <div class="form-grid">
          ${['about', 'products', 'partners', 'gallery', 'staff', 'contact']
            .map(
              (pg) => `
              <div class="form-group"><label>${pg.toUpperCase()} Banner Title</label><input class="form-control pb-title" data-pg="${pg}" value="${escapeHtml(pb[pg]?.title || '')}" /></div>
              <div class="form-group"><label>${pg.toUpperCase()} Banner Subtitle</label><input class="form-control pb-sub" data-pg="${pg}" value="${escapeHtml(pb[pg]?.subtitle || '')}" /></div>
            `
            )
            .join('')}
        </div>

        <div style="margin-top:1.5rem; display:flex; justify-content:flex-end;">
          <button type="submit" class="btn btn-primary">Save About &amp; Banners</button>
        </div>
      </form>
    `;

    wireUploadWidgets(contentArea);

    document.getElementById('aboutCmsForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pageBanners = {};
      document.querySelectorAll('.pb-title').forEach((el) => {
        const pg = el.dataset.pg;
        const sub = document.querySelector(`.pb-sub[data-pg="${pg}"]`).value;
        pageBanners[pg] = { title: el.value, subtitle: sub };
      });

      try {
        await saveSitePatch({
          about: {
            headline: document.getElementById('abHeadline').value.trim(),
            intro: document.getElementById('abIntro').value.trim(),
            storyTitle: document.getElementById('abStoryTitle').value.trim(),
            storyParagraphs: linesToArr(document.getElementById('abStoryParas').value),
            leadershipSummary: document.getElementById('abLeadSummary').value.trim(),
            mdQuoteTitle: document.getElementById('abMdTitle').value.trim(),
            mdQuoteAuthor: document.getElementById('abMdAuthor').value.trim(),
            mdQuoteRole: document.getElementById('abMdRole').value.trim(),
            mdQuote: document.getElementById('abMdQuote').value.trim(),
            mdImageUrl: document.getElementById('abMdImg').value.trim(),
            showroomMediaType: document.getElementById('abShowType').value,
            showroomMediaUrl: document.getElementById('abShowMedia').value.trim(),
          },
          pageBanners,
        });
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  /* ========================================================================
     5. Mission, Vision, Values, Offerings, Who We Serve, Why Choose Us & Stats
     ======================================================================== */
  function renderOfferingsTab() {
    const mvv = JSON.parse(JSON.stringify(state.site.missionVisionValues || {}));
    const stats = JSON.parse(JSON.stringify(state.site.stats || []));
    const who = JSON.parse(JSON.stringify(state.site.whoWeServe || []));
    const why = JSON.parse(JSON.stringify(state.site.whyChooseUs || []));
    const offerings = JSON.parse(JSON.stringify(state.site.offerings || []));

    const serializeSimpleCards = (arr) =>
      (arr || []).map((x) => `${x.title} :: ${x.description}`).join('\n');
    const parseSimpleCards = (text) =>
      linesToArr(text).map((line) => {
        const [title, ...rest] = line.split('::');
        return { title: (title || '').trim(), description: rest.join('::').trim() };
      });

    contentArea.innerHTML = `
      <form id="mvvOfferingsForm" class="admin-panel">
        <div class="admin-panel-header">
          <h3 class="heading-md" style="margin:0;">Mission, Vision, Values, Offerings &amp; Stats</h3>
          <button type="submit" class="btn btn-primary btn-sm">Save All Settings</button>
        </div>

        <h4 class="heading-md" style="font-size:1.15rem; margin:0 0 0.85rem; color:var(--wine);">What We Offer (Core Business Divisions)</h4>
        <div id="offeringsRepeater">
          ${offerings
            .map(
              (off, idx) => `
              <div class="repeater-item">
                <div class="form-grid">
                  <div class="form-group"><label>Number</label><input class="form-control off-num" data-idx="${idx}" value="${escapeHtml(off.number || `0${idx + 1}`)}" /></div>
                  <div class="form-group"><label>Division Title</label><input class="form-control off-title" data-idx="${idx}" value="${escapeHtml(off.title || '')}" /></div>
                  <div class="form-group full"><label>Summary</label><input class="form-control off-sum" data-idx="${idx}" value="${escapeHtml(off.summary || '')}" /></div>
                  <div class="form-group full">
                    <label>Offerings Items (Format per line: Item Name :: Description)</label>
                    <textarea class="form-control off-items" data-idx="${idx}" style="min-height:95px;">${escapeHtml(
                      (off.items || []).map((it) => `${it.name} :: ${it.description}`).join('\n')
                    )}</textarea>
                  </div>
                </div>
              </div>`
            )
            .join('')}
        </div>

        <h4 class="heading-md" style="font-size:1.15rem; margin:1.75rem 0 0.85rem; color:var(--wine);">Mission, Vision &amp; Values</h4>
        <div class="form-grid">
          <div class="form-group full"><label>Mission Statement</label><textarea class="form-control" id="mText" style="min-height:85px;">${escapeHtml(mvv.missionText)}</textarea></div>
          <div class="form-group full"><label>Vision Statement</label><textarea class="form-control" id="vText" style="min-height:85px;">${escapeHtml(mvv.visionText)}</textarea></div>
          <div class="form-group full">
            <label>Core Values (Format per line: Title :: Description)</label>
            <textarea class="form-control" id="cvLines" style="min-height:115px;">${escapeHtml(serializeSimpleCards(mvv.coreValues))}</textarea>
          </div>
          <div class="form-group full">
            <label>Who We Serve (Format per line: Title :: Description)</label>
            <textarea class="form-control" id="whoLines" style="min-height:125px;">${escapeHtml(serializeSimpleCards(who))}</textarea>
          </div>
          <div class="form-group full">
            <label>Why Choose JP Rocks (Format per line: Title :: Description)</label>
            <textarea class="form-control" id="whyLines" style="min-height:125px;">${escapeHtml(serializeSimpleCards(why))}</textarea>
          </div>
          <div class="form-group full">
            <label>Home Stats Counters (Format per line: Label :: Value :: Suffix)</label>
            <textarea class="form-control" id="statsLines" style="min-height:105px;">${escapeHtml(
              stats.map((s) => `${s.label} :: ${s.value} :: ${s.suffix || ''}`).join('\n')
            )}</textarea>
          </div>
        </div>

        <div style="margin-top:1.5rem; display:flex; justify-content:flex-end;">
          <button type="submit" class="btn btn-primary">Save Mission &amp; Offerings</button>
        </div>
      </form>
    `;

    document.getElementById('mvvOfferingsForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const updatedOfferings = Array.from(document.querySelectorAll('#offeringsRepeater .repeater-item')).map(
        (card, idx) => ({
          number: card.querySelector('.off-num').value.trim() || `0${idx + 1}`,
          title: card.querySelector('.off-title').value.trim(),
          summary: card.querySelector('.off-sum').value.trim(),
          imageUrl: offerings[idx]?.imageUrl || '',
          items: linesToArr(card.querySelector('.off-items').value).map((line) => {
            const [name, ...rest] = line.split('::');
            return { name: (name || '').trim(), description: rest.join('::').trim() };
          }),
        })
      );
      const parsedStats = linesToArr(document.getElementById('statsLines').value).map((line) => {
        const [label, value, suffix] = line.split('::').map((x) => (x || '').trim());
        return { label, value, suffix: suffix || '' };
      });
      try {
        await saveSitePatch({
          offerings: updatedOfferings,
          missionVisionValues: {
            missionTitle: 'Mission',
            missionText: document.getElementById('mText').value.trim(),
            visionTitle: 'Vision',
            visionText: document.getElementById('vText').value.trim(),
            coreValues: parseSimpleCards(document.getElementById('cvLines').value),
          },
          whoWeServe: parseSimpleCards(document.getElementById('whoLines').value),
          whyChooseUs: parseSimpleCards(document.getElementById('whyLines').value),
          stats: parsedStats,
        });
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  /* ========================================================================
     6. Products Catalog CMS
     ======================================================================== */
  function renderProductsTab() {
    topActionsEl.innerHTML = `<button class="btn btn-primary btn-sm" id="addProductBtn">+ Add New Product</button>`;
    document.getElementById('addProductBtn').addEventListener('click', () => openProductEditor(null));

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr><th>Image</th><th>Product</th><th>Category</th><th>Hero / Featured</th><th>Price Label</th><th>Actions</th></tr>
            </thead>
            <tbody>
              ${state.products
                .map(
                  (p) => `
                  <tr>
                    <td><img class="admin-thumb" src="${escapeHtml(resolveAssetUrl(p.imageUrl))}" alt="${escapeHtml(p.name)}" /></td>
                    <td><strong>${escapeHtml(p.name)}</strong><br/><span style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(p.brand)} ${p.sku ? `• ${escapeHtml(p.sku)}` : ''}</span></td>
                    <td>${escapeHtml(p.category)}</td>
                    <td>${p.featuredInHero ? 'Hero ' : ''}${p.isFeatured ? '• Featured' : ''}</td>
                    <td>${escapeHtml(p.priceLabel || 'Request Quote')}</td>
                    <td style="white-space:nowrap;">
                      <button class="btn btn-outline btn-sm edit-prod-btn" data-id="${p._id}">Edit</button>
                      <button class="btn btn-danger btn-sm del-prod-btn" data-id="${p._id}">Delete</button>
                    </td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('.edit-prod-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = state.products.find((p) => p._id === btn.dataset.id);
        openProductEditor(found);
      });
    });

    contentArea.querySelectorAll('.del-prod-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this product permanently?')) return;
        try {
          await apiFetch(`/api/products/${btn.dataset.id}`, { method: 'DELETE' });
          state.products = state.products.filter((p) => p._id !== btn.dataset.id);
          showToast('Product deleted.');
          renderProductsTab();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  function openProductEditor(product) {
    const isEdit = Boolean(product);
    const p = product || {};
    const CATEGORIES = [
      'Sanitary Wares',
      'Empolo Products',
      'Bathroom Accessories',
      'Turkey Doors',
      'Tiles',
      'Solar Power Solutions',
      'Real Estate Development',
    ];
    const specsText = (p.specifications || []).map((s) => `${s.label} :: ${s.value}`).join('\n');

    openAdminModal(`
      <h2 class="heading-md">${isEdit ? 'Edit Product' : 'Create New Product'}</h2>
      <form id="productEditorForm" class="form-grid">
        <div class="form-group full"><label>Product Name *</label><input class="form-control" id="pName" required value="${escapeHtml(p.name || '')}" /></div>
        <div class="form-group"><label>Category *</label>
          <select class="form-control" id="pCat">
            ${CATEGORIES.map((c) => `<option value="${c}" ${p.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>Brand</label><input class="form-control" id="pBrand" value="${escapeHtml(p.brand || 'Empolo')}" /></div>
        <div class="form-group"><label>SKU / Code</label><input class="form-control" id="pSku" value="${escapeHtml(p.sku || '')}" /></div>
        <div class="form-group"><label>Tier</label>
          <select class="form-control" id="pTier">
            ${['Flagship', 'Luxury', 'Commercial', 'Residential', 'Estate']
              .map((t) => `<option value="${t}" ${p.tier === t ? 'selected' : ''}>${t}</option>`)
              .join('')}
          </select>
        </div>
        <div class="form-group"><label>Origin Country</label><input class="form-control" id="pOrigin" value="${escapeHtml(p.originCountry || 'Global Certified')}" /></div>
        <div class="form-group"><label>Dimensions</label><input class="form-control" id="pDim" value="${escapeHtml(p.dimensions || '')}" placeholder="e.g. 1200 x 600 x 9 mm" /></div>
        <div class="form-group"><label>Warranty</label><input class="form-control" id="pWarranty" value="${escapeHtml(p.warranty || '5-Year Warranty')}" /></div>
        <div class="form-group"><label>Price / Quote Label</label><input class="form-control" id="pPrice" value="${escapeHtml(p.priceLabel || 'Request Quote')}" /></div>
        <div class="form-group"><label>Badge</label><input class="form-control" id="pBadge" value="${escapeHtml(p.badge || '')}" placeholder="e.g. Flagship Empolo" /></div>
        <div class="form-group"><label>Display Order</label><input class="form-control" type="number" id="pOrder" value="${p.order ?? 0}" /></div>
        <div class="form-group"><label>Tags (comma-separated)</label><input class="form-control" id="pTags" value="${escapeHtml((p.tags || []).join(', '))}" /></div>
        ${uploadFieldMarkup('pImg', 'Primary Product Image / Video Poster (Cloudinary) *', p.imageUrl || '/assets/images/hero-empolo-bathroom.svg', { folder: 'products' })}
        ${uploadFieldMarkup('pVid', 'Product Demo Video URL (Cloudinary Video, optional)', p.videoUrl || '', { folder: 'products', accept: 'video/*', buttonText: 'Upload Video' })}
        <div class="form-group full"><label>Additional Gallery Images / Videos (one Cloudinary URL per line)</label><textarea class="form-control" id="pGallery" style="min-height:70px;" placeholder="https://res.cloudinary.com/...">${escapeHtml(arrToLines(p.galleryImages))}</textarea></div>
        <div class="form-group full"><label>Short Description *</label><textarea class="form-control" id="pShort" required style="min-height:70px;">${escapeHtml(p.shortDescription || '')}</textarea></div>
        <div class="form-group full"><label>Full Description</label><textarea class="form-control" id="pFull" style="min-height:95px;">${escapeHtml(p.description || '')}</textarea></div>
        <div class="form-group full"><label>Specifications (one per line: Label :: Value)</label><textarea class="form-control" id="pSpecs" style="min-height:85px;">${escapeHtml(specsText)}</textarea></div>
        <div class="form-group full"><label>Key Features (one per line)</label><textarea class="form-control" id="pFeats" style="min-height:80px;">${escapeHtml(arrToLines(p.features))}</textarea></div>
        <div class="form-group full checkbox-row">
          <label><input type="checkbox" id="pFeatured" ${p.isFeatured ? 'checked' : ''} /> Featured on Home</label>
          <label><input type="checkbox" id="pHero" ${p.featuredInHero ? 'checked' : ''} /> Eligible for Hero Carousel</label>
          <label><input type="checkbox" id="pStock" ${p.inStock !== false ? 'checked' : ''} /> In Stock</label>
        </div>
        <div class="form-group full" style="display:flex; justify-content:flex-end; gap:0.75rem; margin-top:0.5rem;">
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save Product Changes' : 'Create Product'}</button>
        </div>
      </form>
    `);

    wireUploadWidgets(modalBody);

    document.getElementById('productEditorForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const specifications = linesToArr(document.getElementById('pSpecs').value).map((line) => {
        const [label, ...rest] = line.split('::');
        return { label: (label || '').trim(), value: rest.join('::').trim() };
      });
      const payload = {
        name: document.getElementById('pName').value.trim(),
        category: document.getElementById('pCat').value,
        brand: document.getElementById('pBrand').value.trim(),
        sku: document.getElementById('pSku').value.trim(),
        tier: document.getElementById('pTier').value,
        originCountry: document.getElementById('pOrigin').value.trim(),
        dimensions: document.getElementById('pDim').value.trim(),
        warranty: document.getElementById('pWarranty').value.trim(),
        tags: String(document.getElementById('pTags').value || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        priceLabel: document.getElementById('pPrice').value.trim(),
        badge: document.getElementById('pBadge').value.trim(),
        order: Number(document.getElementById('pOrder').value) || 0,
        imageUrl: document.getElementById('pImg').value.trim(),
        videoUrl: document.getElementById('pVid').value.trim(),
        mediaType: document.getElementById('pVid').value.trim() ? 'video' : 'image',
        galleryImages: linesToArr(document.getElementById('pGallery').value),
        shortDescription: document.getElementById('pShort').value.trim(),
        description: document.getElementById('pFull').value.trim(),
        specifications,
        features: linesToArr(document.getElementById('pFeats').value),
        isFeatured: document.getElementById('pFeatured').checked,
        featuredInHero: document.getElementById('pHero').checked,
        inStock: document.getElementById('pStock').checked,
      };

      try {
        if (isEdit) {
          await apiFetch(`/api/products/${p._id}`, { method: 'PUT', body: JSON.stringify(payload) });
          showToast('Product updated!');
        } else {
          await apiFetch('/api/products', { method: 'POST', body: JSON.stringify(payload) });
          showToast('Product created!');
        }
        state.products = await apiFetch('/api/products');
        closeAdminModal();
        renderProductsTab();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  /* ========================================================================
     7. Staff & Executive Profiles CMS
     ======================================================================== */
  function renderStaffTab() {
    topActionsEl.innerHTML = `<button class="btn btn-primary btn-sm" id="addStaffBtn">+ Add Staff Profile</button>`;
    document.getElementById('addStaffBtn').addEventListener('click', () => openStaffEditor(null));

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Photo</th><th>Name &amp; Role</th><th>Department</th><th>Order</th><th>Actions</th></tr></thead>
            <tbody>
              ${state.staff
                .map(
                  (m) => `
                  <tr>
                    <td><img class="admin-thumb" src="${escapeHtml(resolveAssetUrl(m.imageUrl || '/assets/images/staff-declan.svg'))}" alt="${escapeHtml(m.name)}" /></td>
                    <td><strong>${escapeHtml(m.name)}</strong><br/><span style="font-size:0.8rem; color:var(--wine);">${escapeHtml(m.role)}</span></td>
                    <td>${escapeHtml(m.department)}</td>
                    <td>${m.order ?? 0}</td>
                    <td style="white-space:nowrap;">
                      <button class="btn btn-outline btn-sm edit-staff-btn" data-id="${m._id}">Edit</button>
                      <button class="btn btn-danger btn-sm del-staff-btn" data-id="${m._id}">Delete</button>
                    </td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('.edit-staff-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = state.staff.find((m) => m._id === btn.dataset.id);
        openStaffEditor(found);
      });
    });

    contentArea.querySelectorAll('.del-staff-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this staff profile?')) return;
        try {
          await apiFetch(`/api/staff/${btn.dataset.id}`, { method: 'DELETE' });
          state.staff = state.staff.filter((m) => m._id !== btn.dataset.id);
          showToast('Staff profile deleted.');
          renderStaffTab();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  function openStaffEditor(member) {
    const isEdit = Boolean(member);
    const m = member || {};
    const soc = m.socials || {};

    openAdminModal(`
      <h2 class="heading-md">${isEdit ? 'Edit Staff Profile' : 'Add Staff Profile'}</h2>
      <form id="staffEditorForm" class="form-grid">
        <div class="form-group"><label>Full Name *</label><input class="form-control" id="stName" required value="${escapeHtml(m.name || '')}" /></div>
        <div class="form-group"><label>Role / Title *</label><input class="form-control" id="stRole" required value="${escapeHtml(m.role || '')}" /></div>
        <div class="form-group"><label>Department</label><input class="form-control" id="stDept" value="${escapeHtml(m.department || 'Executive Leadership')}" /></div>
        <div class="form-group"><label>Card Badge</label><input class="form-control" id="stBadge" value="${escapeHtml(m.badge || 'Leadership')}" /></div>
        <div class="form-group"><label>Display Order</label><input class="form-control" type="number" id="stOrder" value="${m.order ?? 1}" /></div>
        <div class="form-group"><label>Education / Credentials</label><input class="form-control" id="stEdu" value="${escapeHtml(m.education || '')}" /></div>
        ${uploadFieldMarkup('stImg', 'Portrait Photo URL / Upload', m.imageUrl || '/assets/images/staff-declan.svg', { folder: 'staff', accept: 'image/*' })}
        <div class="form-group full"><label>Short Bio (shown on card) *</label><textarea class="form-control" id="stShort" required style="min-height:70px;">${escapeHtml(m.shortBio || '')}</textarea></div>
        <div class="form-group full"><label>Full Bio Paragraphs (one paragraph per line)</label><textarea class="form-control" id="stFull" style="min-height:110px;">${escapeHtml(arrToLines(m.fullBio))}</textarea></div>
        <div class="form-group full"><label>Core Competencies (one per line)</label><textarea class="form-control" id="stComp" style="min-height:85px;">${escapeHtml(arrToLines(m.coreCompetencies))}</textarea></div>
        <div class="form-group full"><label>Key Responsibilities (one per line)</label><textarea class="form-control" id="stResp" style="min-height:85px;">${escapeHtml(arrToLines(m.keyResponsibilities))}</textarea></div>
        <div class="form-group full"><label>Experience Highlights (one per line)</label><textarea class="form-control" id="stExp" style="min-height:75px;">${escapeHtml(arrToLines(m.experienceHighlights))}</textarea></div>
        <div class="form-group full"><label>Leadership Approach</label><textarea class="form-control" id="stApproach" style="min-height:65px;">${escapeHtml(m.leadershipApproach || '')}</textarea></div>
        <div class="form-group full"><label>Leadership Philosophy / Quote</label><textarea class="form-control" id="stPhil" style="min-height:65px;">${escapeHtml(m.leadershipPhilosophy || '')}</textarea></div>

        <div class="form-group"><label>LinkedIn URL</label><input class="form-control" id="stLi" value="${escapeHtml(soc.linkedin || '')}" /></div>
        <div class="form-group"><label>X / Twitter URL</label><input class="form-control" id="stTw" value="${escapeHtml(soc.twitter || '')}" /></div>
        <div class="form-group"><label>Instagram URL</label><input class="form-control" id="stIg" value="${escapeHtml(soc.instagram || '')}" /></div>
        <div class="form-group"><label>Direct Email</label><input class="form-control" id="stEmail" value="${escapeHtml(soc.email || '')}" /></div>
        <div class="form-group"><label>Direct Phone</label><input class="form-control" id="stPhone" value="${escapeHtml(soc.phone || '')}" /></div>
        <div class="form-group checkbox-row"><label><input type="checkbox" id="stActive" ${m.isActive !== false ? 'checked' : ''} /> Visible on Website</label></div>

        <div class="form-group full" style="display:flex; justify-content:flex-end;">
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save Staff Profile' : 'Create Staff Profile'}</button>
        </div>
      </form>
    `);

    wireUploadWidgets(modalBody);

    document.getElementById('staffEditorForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('stName').value.trim(),
        role: document.getElementById('stRole').value.trim(),
        department: document.getElementById('stDept').value.trim(),
        badge: document.getElementById('stBadge').value.trim(),
        order: Number(document.getElementById('stOrder').value) || 0,
        education: document.getElementById('stEdu').value.trim(),
        imageUrl: document.getElementById('stImg').value.trim(),
        shortBio: document.getElementById('stShort').value.trim(),
        fullBio: linesToArr(document.getElementById('stFull').value),
        coreCompetencies: linesToArr(document.getElementById('stComp').value),
        keyResponsibilities: linesToArr(document.getElementById('stResp').value),
        experienceHighlights: linesToArr(document.getElementById('stExp').value),
        leadershipApproach: document.getElementById('stApproach').value.trim(),
        leadershipPhilosophy: document.getElementById('stPhil').value.trim(),
        socials: {
          linkedin: document.getElementById('stLi').value.trim(),
          twitter: document.getElementById('stTw').value.trim(),
          instagram: document.getElementById('stIg').value.trim(),
          email: document.getElementById('stEmail').value.trim(),
          phone: document.getElementById('stPhone').value.trim(),
        },
        isActive: document.getElementById('stActive').checked,
      };

      try {
        if (isEdit) {
          await apiFetch(`/api/staff/${m._id}`, { method: 'PUT', body: JSON.stringify(payload) });
          showToast('Staff profile updated!');
        } else {
          await apiFetch('/api/staff', { method: 'POST', body: JSON.stringify(payload) });
          showToast('Staff profile added!');
        }
        state.staff = await apiFetch('/api/staff?includeInactive=true');
        closeAdminModal();
        renderStaffTab();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  /* ========================================================================
     8. Partners CMS
     ======================================================================== */
  function renderPartnersTab() {
    topActionsEl.innerHTML = `<button class="btn btn-primary btn-sm" id="addPartnerBtn">+ Add Partner</button>`;
    document.getElementById('addPartnerBtn').addEventListener('click', () => openPartnerEditor(null));

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Partner Name</th><th>Category</th><th>Origin</th><th>Actions</th></tr></thead>
            <tbody>
              ${state.partners
                .map(
                  (pt) => `
                  <tr>
                    <td><strong>${escapeHtml(pt.name)}</strong></td>
                    <td>${escapeHtml(pt.category)}</td>
                    <td>${escapeHtml(pt.country)}</td>
                    <td style="white-space:nowrap;">
                      <button class="btn btn-outline btn-sm edit-pt-btn" data-id="${pt._id}">Edit</button>
                      <button class="btn btn-danger btn-sm del-pt-btn" data-id="${pt._id}">Delete</button>
                    </td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('.edit-pt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = state.partners.find((x) => x._id === btn.dataset.id);
        openPartnerEditor(found);
      });
    });

    contentArea.querySelectorAll('.del-pt-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this partner?')) return;
        await apiFetch(`/api/partners/${btn.dataset.id}`, { method: 'DELETE' });
        state.partners = state.partners.filter((x) => x._id !== btn.dataset.id);
        showToast('Partner removed.');
        renderPartnersTab();
      });
    });
  }

  function openPartnerEditor(partner) {
    const isEdit = Boolean(partner);
    const pt = partner || {};

    openAdminModal(`
      <h2 class="heading-md">${isEdit ? 'Edit Partner' : 'Add Partner'}</h2>
      <form id="partnerEditorForm" class="form-grid">
        <div class="form-group"><label>Partner Name *</label><input class="form-control" id="ptName" required value="${escapeHtml(pt.name || '')}" /></div>
        <div class="form-group"><label>Category</label><input class="form-control" id="ptCat" value="${escapeHtml(pt.category || '')}" /></div>
        <div class="form-group"><label>Partnership Tier</label><input class="form-control" id="ptTier" value="${escapeHtml(pt.partnershipTier || 'Strategic Partner')}" /></div>
        <div class="form-group"><label>Partner Since (Year)</label><input class="form-control" id="ptSince" value="${escapeHtml(pt.partnerSince || '2018')}" /></div>
        <div class="form-group"><label>Country / Region</label><input class="form-control" id="ptCountry" value="${escapeHtml(pt.country || '')}" /></div>
        <div class="form-group"><label>Headquarters</label><input class="form-control" id="ptHq" value="${escapeHtml(pt.headquarters || '')}" /></div>
        <div class="form-group full"><label>Website URL</label><input class="form-control" id="ptWeb" value="${escapeHtml(pt.websiteUrl || '')}" /></div>
        ${uploadFieldMarkup('ptLogo', 'Partner Logo URL / Upload', pt.logoUrl || '', { folder: 'partners', accept: 'image/*' })}
        <div class="form-group full"><label>Description *</label><textarea class="form-control" id="ptDesc" required style="min-height:95px;">${escapeHtml(pt.description || '')}</textarea></div>
        <div class="form-group full"><label>Partnership Scope Highlights (one per line)</label><textarea class="form-control" id="ptHighlights" style="min-height:85px;">${escapeHtml(arrToLines(pt.highlights))}</textarea></div>
        <div class="form-group full"><label>Supplied Product Lines (comma-separated)</label><input class="form-control" id="ptLines" value="${escapeHtml((pt.productLines || []).join(', '))}" /></div>
        <div class="form-group full" style="display:flex; justify-content:flex-end;">
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save Partner' : 'Add Partner'}</button>
        </div>
      </form>
    `);

    wireUploadWidgets(modalBody);
    document.getElementById('partnerEditorForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('ptName').value.trim(),
        category: document.getElementById('ptCat').value.trim(),
        partnershipTier: document.getElementById('ptTier').value.trim(),
        partnerSince: document.getElementById('ptSince').value.trim(),
        country: document.getElementById('ptCountry').value.trim(),
        headquarters: document.getElementById('ptHq').value.trim(),
        websiteUrl: document.getElementById('ptWeb').value.trim(),
        logoUrl: document.getElementById('ptLogo').value.trim(),
        description: document.getElementById('ptDesc').value.trim(),
        highlights: linesToArr(document.getElementById('ptHighlights').value),
        productLines: String(document.getElementById('ptLines').value || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      try {
        if (isEdit) {
          await apiFetch(`/api/partners/${pt._id}`, { method: 'PUT', body: JSON.stringify(payload) });
          showToast('Partner updated!');
        } else {
          await apiFetch('/api/partners', { method: 'POST', body: JSON.stringify(payload) });
          showToast('Partner added!');
        }
        state.partners = await apiFetch('/api/partners?includeInactive=true');
        closeAdminModal();
        renderPartnersTab();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  /* ========================================================================
     9. Showroom & Gallery CMS
     ======================================================================== */
  function renderGalleryTab() {
    topActionsEl.innerHTML = `<button class="btn btn-primary btn-sm" id="addGalleryBtn">+ Add Gallery Photo</button>`;
    document.getElementById('addGalleryBtn').addEventListener('click', () => openGalleryEditor(null));

    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Image</th><th>Title</th><th>Category</th><th>Location</th><th>Actions</th></tr></thead>
            <tbody>
              ${state.gallery
                .map(
                  (g) => `
                  <tr>
                    <td><img class="admin-thumb" src="${escapeHtml(resolveAssetUrl(g.imageUrl))}" alt="${escapeHtml(g.title)}" /></td>
                    <td><strong>${escapeHtml(g.title)}</strong></td>
                    <td>${escapeHtml(g.category)}</td>
                    <td>${escapeHtml(g.location)}</td>
                    <td style="white-space:nowrap;">
                      <button class="btn btn-outline btn-sm edit-gal-btn" data-id="${g._id}">Edit</button>
                      <button class="btn btn-danger btn-sm del-gal-btn" data-id="${g._id}">Delete</button>
                    </td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('.edit-gal-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = state.gallery.find((x) => x._id === btn.dataset.id);
        openGalleryEditor(found);
      });
    });

    contentArea.querySelectorAll('.del-gal-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Remove this gallery item?')) return;
        await apiFetch(`/api/gallery/${btn.dataset.id}`, { method: 'DELETE' });
        state.gallery = state.gallery.filter((x) => x._id !== btn.dataset.id);
        showToast('Gallery item removed.');
        renderGalleryTab();
      });
    });
  }

  function openGalleryEditor(item) {
    const isEdit = Boolean(item);
    const g = item || {};
    const CATS = [
      'Lagos Showroom',
      'Owerri Showroom',
      'Port Harcourt Hub',
      'Sanitary & Empolo',
      'Turkey Doors',
      'Tiles & Finishes',
      'Solar Installations',
      'Real Estate Projects',
    ];

    openAdminModal(`
      <h2 class="heading-md">${isEdit ? 'Edit Gallery Item' : 'Add Gallery Item'}</h2>
      <form id="galleryEditorForm" class="form-grid">
        <div class="form-group full"><label>Title *</label><input class="form-control" id="galTitle" required value="${escapeHtml(g.title || '')}" /></div>
        <div class="form-group"><label>Category *</label>
          <select class="form-control" id="galCat">
            ${CATS.map((c) => `<option value="${c}" ${g.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>Location</label><input class="form-control" id="galLoc" value="${escapeHtml(g.location || 'Lagos, Nigeria')}" /></div>
        <div class="form-group"><label>Media Type</label>
          <select class="form-control" id="galType">
            <option value="image" ${g.mediaType !== 'video' ? 'selected' : ''}>Photo / Image</option>
            <option value="video" ${g.mediaType === 'video' ? 'selected' : ''}>Video Tour</option>
          </select>
        </div>
        ${uploadFieldMarkup('galImg', 'Image / Video Poster URL (Cloudinary) *', g.imageUrl || '/assets/images/showroom-lagos.svg', { folder: 'gallery' })}
        ${uploadFieldMarkup('galVid', 'Video URL (Cloudinary Video, when Media Type = Video)', g.videoUrl || '', { folder: 'gallery', accept: 'video/*', buttonText: 'Upload Video' })}
        <div class="form-group full"><label>Caption</label><textarea class="form-control" id="galCap" style="min-height:80px;">${escapeHtml(g.caption || '')}</textarea></div>
        <div class="form-group full" style="display:flex; justify-content:flex-end;">
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save Gallery Item' : 'Add to Gallery'}</button>
        </div>
      </form>
    `);

    wireUploadWidgets(modalBody);
    document.getElementById('galleryEditorForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        title: document.getElementById('galTitle').value.trim(),
        category: document.getElementById('galCat').value,
        location: document.getElementById('galLoc').value.trim(),
        mediaType: document.getElementById('galType').value,
        imageUrl: document.getElementById('galImg').value.trim(),
        videoUrl: document.getElementById('galVid').value.trim(),
        caption: document.getElementById('galCap').value.trim(),
      };
      try {
        if (isEdit) {
          await apiFetch(`/api/gallery/${g._id}`, { method: 'PUT', body: JSON.stringify(payload) });
          showToast('Gallery item updated!');
        } else {
          await apiFetch('/api/gallery', { method: 'POST', body: JSON.stringify(payload) });
          showToast('Gallery item added!');
        }
        state.gallery = await apiFetch('/api/gallery');
        closeAdminModal();
        renderGalleryTab();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  /* ========================================================================
     9b. Cloudinary Media Library Tab
     ======================================================================== */
  function renderMediaTab() {
    let filterType = 'all';

    const drawMedia = () => {
      const list =
        filterType === 'all'
          ? state.mediaLibrary
          : state.mediaLibrary.filter((a) => a.resourceType === filterType);

      contentArea.innerHTML = `
        <div class="admin-panel">
          <div class="admin-panel-header">
            <div>
              <h3 class="heading-md" style="margin:0;">Cloudinary Media Assets</h3>
              <span style="font-size:0.85rem; color:var(--text-muted);">Upload product, carousel, gallery, staff, or brand images and videos directly to Cloudinary.</span>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:0.65rem; align-items:center;">
              <select class="form-control" id="libFolderSel" style="width:auto; padding:0.45rem 0.75rem;">
                <option value="products">Folder: products</option>
                <option value="carousel">Folder: carousel</option>
                <option value="gallery">Folder: gallery</option>
                <option value="staff">Folder: staff</option>
                <option value="partners">Folder: partners</option>
                <option value="brand">Folder: brand</option>
              </select>
              <label class="btn btn-primary btn-sm" style="margin:0; cursor:pointer;">
                + Upload Image / Video
                <input type="file" id="libDirectUpload" accept="image/*,video/*" hidden />
              </label>
            </div>
          </div>

          <div class="filter-pills" style="margin-bottom:1.25rem;">
            <button class="filter-pill ${filterType === 'all' ? 'active' : ''}" data-type="all">All (${state.mediaLibrary.length})</button>
            <button class="filter-pill ${filterType === 'image' ? 'active' : ''}" data-type="image">Images</button>
            <button class="filter-pill ${filterType === 'video' ? 'active' : ''}" data-type="video">Videos</button>
          </div>

          ${
            list.length
              ? `<div class="media-library-grid">
                  ${list
                    .map(
                      (a) => `
                      <div class="media-asset-card">
                        <div class="media-asset-preview">
                          ${
                            a.resourceType === 'video'
                              ? `<video src="${escapeHtml(a.url)}" poster="${escapeHtml(
                                  a.thumbnailUrl || ''
                                )}" controls preload="metadata"></video>`
                              : `<img src="${escapeHtml(a.thumbnailUrl || a.url)}" alt="${escapeHtml(
                                  a.title || ''
                                )}" />`
                          }
                          <span class="media-video-pill" style="top:0.5rem; right:0.5rem;">${escapeHtml(
                            a.resourceType.toUpperCase()
                          )}</span>
                        </div>
                        <div class="media-asset-meta">
                          <strong style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(
                            a.title || a.publicId
                          )}</strong>
                          <span style="color:var(--text-muted);">${escapeHtml(a.folder)} • ${escapeHtml(
                        (a.format || '').toUpperCase()
                      )}</span>
                          <div style="display:flex; gap:0.45rem; margin-top:0.25rem;">
                            <button type="button" class="btn btn-outline btn-sm copy-media-url" data-url="${escapeHtml(
                              a.url
                            )}" style="flex:1;">Copy URL</button>
                            <button type="button" class="btn btn-danger btn-sm del-media-btn" data-id="${escapeHtml(
                              a._id
                            )}">Delete</button>
                          </div>
                        </div>
                      </div>`
                    )
                    .join('')}
                </div>`
              : `<p style="color:var(--text-muted); margin:0;">No Cloudinary media uploaded yet. Configure your Cloudinary credentials in <code>server/.env</code> and upload images or videos above.</p>`
          }
        </div>
      `;

      contentArea.querySelectorAll('.filter-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          filterType = btn.dataset.type;
          drawMedia();
        });
      });

      document.getElementById('libDirectUpload')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const fd = new FormData();
        fd.append('file', file);
        fd.append('folder', document.getElementById('libFolderSel').value);
        try {
          const asset = await apiFetch('/api/upload', { method: 'POST', body: fd });
          state.mediaLibrary = [asset, ...state.mediaLibrary.filter((x) => x._id !== asset._id)];
          showToast('Uploaded to Cloudinary!');
          drawMedia();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });

      contentArea.querySelectorAll('.copy-media-url').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await navigator.clipboard.writeText(btn.dataset.url);
          showToast('Cloudinary URL copied to clipboard!');
        });
      });

      contentArea.querySelectorAll('.del-media-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Delete this asset from Cloudinary and the library?')) return;
          try {
            await apiFetch(`/api/upload/${btn.dataset.id}`, { method: 'DELETE' });
            state.mediaLibrary = state.mediaLibrary.filter((x) => x._id !== btn.dataset.id);
            showToast('Deleted from Cloudinary.');
            drawMedia();
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      });
    };

    drawMedia();
  }

  /* ========================================================================
     10. Inquiries Inbox
     ======================================================================== */
  function renderInquiriesTab() {
    contentArea.innerHTML = `
      <div class="admin-panel">
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Date</th><th>Sender</th><th>Subject / Message</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${
                state.inquiries.length
                  ? state.inquiries
                      .map(
                        (inq) => `
                        <tr>
                          <td style="white-space:nowrap; font-size:0.82rem;">${new Date(
                            inq.createdAt
                          ).toLocaleDateString()}</td>
                          <td>
                            <strong>${escapeHtml(inq.name)}</strong><br/>
                            <span style="font-size:0.8rem;">${escapeHtml(inq.email)}</span><br/>
                            <span style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(
                              inq.phone || ''
                            )}</span>
                          </td>
                          <td>
                            <strong>${escapeHtml(inq.subject || inq.category)}</strong>
                            ${inq.location ? ` <span class="staff-tag">${escapeHtml(inq.location)}</span>` : ''}
                            <p style="margin:0.35rem 0 0; font-size:0.86rem; color:var(--text-secondary);">${escapeHtml(
                              inq.message
                            )}</p>
                          </td>
                          <td>
                            <select class="form-control inq-status-sel" data-id="${inq._id}" style="min-width:120px; padding:0.4rem;">
                              ${['new', 'read', 'resolved']
                                .map(
                                  (st) =>
                                    `<option value="${st}" ${inq.status === st ? 'selected' : ''}>${st}</option>`
                                )
                                .join('')}
                            </select>
                          </td>
                          <td>
                            <button class="btn btn-danger btn-sm del-inq-btn" data-id="${inq._id}">Delete</button>
                          </td>
                        </tr>`
                      )
                      .join('')
                  : '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No inquiries yet.</td></tr>'
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    contentArea.querySelectorAll('.inq-status-sel').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await apiFetch(`/api/inquiries/${sel.dataset.id}`, {
            method: 'PUT',
            body: JSON.stringify({ status: sel.value }),
          });
          showToast('Inquiry status updated.');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    contentArea.querySelectorAll('.del-inq-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this inquiry?')) return;
        await apiFetch(`/api/inquiries/${btn.dataset.id}`, { method: 'DELETE' });
        state.inquiries = state.inquiries.filter((i) => i._id !== btn.dataset.id);
        showToast('Inquiry deleted.');
        renderInquiriesTab();
      });
    });
  }

  /* ========================================================================
     11. Admin Account Security
     ======================================================================== */
  function renderSecurityTab() {
    contentArea.innerHTML = `
      <form id="changePasswordForm" class="admin-panel" style="max-width:540px;">
        <h3 class="heading-md">Change Admin Password</h3>
        <div style="display:grid; gap:1rem;">
          <div class="form-group"><label>Current Password</label><input type="password" class="form-control" id="curPass" required /></div>
          <div class="form-group"><label>New Password (min 6 characters)</label><input type="password" class="form-control" id="newPass" required minlength="6" /></div>
          <button type="submit" class="btn btn-primary" style="justify-self:start;">Update Password</button>
        </div>
      </form>
    `;

    document.getElementById('changePasswordForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await apiFetch('/api/auth/password', {
          method: 'PUT',
          body: JSON.stringify({
            currentPassword: document.getElementById('curPass').value,
            newPassword: document.getElementById('newPass').value,
          }),
        });
        showToast('Password updated successfully!');
        e.target.reset();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  checkSession();
})();
