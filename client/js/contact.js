/* ==========================================================================
   JP Rocks International — Contact Page Controller
   ========================================================================== */

(async function initContactPage() {
  const { apiFetch, getSiteContent, escapeHtml, showToast, initScrollReveals } = window.JPRocks;
  const { renderHeader, renderFooter } = window.JPRocksUI;

  try {
    const site = await getSiteContent();
    renderHeader(site, 'contact');
    renderFooter(site);

    const banner = site.pageBanners?.contact || {};
    document.getElementById('contactBannerTitle').textContent = banner.title || 'Contact & Showrooms';
    document.getElementById('contactBannerSubtitle').textContent = banner.subtitle || '';

    const contact = site.contact || {};
    document.getElementById('contactHours').textContent = contact.workingHours || '';
    document.getElementById('contactPhones').textContent = [
      contact.phonePrimary,
      contact.phoneSecondary,
    ]
      .filter(Boolean)
      .join('  •  ');
    document.getElementById('contactEmails').textContent = [contact.email, contact.salesEmail]
      .filter(Boolean)
      .join('  •  ');

    const locationsGrid = document.getElementById('locationsGrid');
    locationsGrid.innerHTML = (contact.locations || [])
      .map(
        (loc, idx) => `
        <article class="card" style="padding:1.85rem; border-top:4px solid ${
          loc.isHeadOffice ? 'var(--wine)' : 'var(--gold)'
        };" data-reveal="up" data-delay="${idx * 85}">
          <span class="staff-tag" style="background:var(--wine-tint); color:var(--wine); border-color:var(--wine-soft);">
            ${loc.isHeadOffice ? 'Corporate Head Office' : 'Regional Hub'}
          </span>
          <h3 class="heading-md" style="margin-top:0.85rem;">${escapeHtml(loc.city)}</h3>
          <p style="font-weight:700; color:var(--wine); font-size:0.9rem; margin:0 0 0.5rem;">
            ${escapeHtml(loc.title)}
          </p>
          <p style="color:var(--text-secondary); font-size:0.91rem; margin:0 0 1rem;">
            ${escapeHtml(loc.address)}
          </p>
          <div style="font-size:0.86rem; color:var(--text-muted); display:grid; gap:0.25rem;">
            ${loc.phone ? `<span>Tel: ${escapeHtml(loc.phone)}</span>` : ''}
            ${loc.email ? `<span>Email: ${escapeHtml(loc.email)}</span>` : ''}
          </div>
        </article>
      `
      )
      .join('');

    const form = document.getElementById('contactPageForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        await apiFetch('/api/inquiries', {
          method: 'POST',
          body: JSON.stringify({
            name: fd.get('name'),
            email: fd.get('email'),
            phone: fd.get('phone'),
            company: fd.get('company'),
            category: fd.get('category'),
            location: fd.get('location'),
            subject: `${fd.get('category')} Inquiry`,
            message: fd.get('message'),
          }),
        });
        showToast('Inquiry submitted successfully! Our team will contact you shortly.');
        form.reset();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    initScrollReveals();
  } catch (err) {
    console.error('[Contact Page Error]', err);
  }
})();
