/* ==========================================================================
   JP Rocks International — About Us Page Controller
   ========================================================================== */

(async function initAboutPage() {
  const { getSiteContent, escapeHtml, resolveAssetUrl, initScrollReveals } = window.JPRocks;
  const { renderHeader, renderFooter } = window.JPRocksUI;

  try {
    const site = await getSiteContent();
    renderHeader(site, 'about');
    renderFooter(site);

    const banner = site.pageBanners?.about || {};
    document.getElementById('aboutBannerTitle').textContent = banner.title || 'About JP Rocks International';
    document.getElementById('aboutBannerSubtitle').textContent = banner.subtitle || '';

    document.getElementById('aboutHeadline').textContent = site.about?.headline || '';
    document.getElementById('aboutIntroContainer').innerHTML = String(site.about?.intro || '')
      .split('\n\n')
      .filter(Boolean)
      .map((p) => `<p style="margin:0;">${escapeHtml(p)}</p>`)
      .join('');

    document.getElementById('storyTitle').textContent = site.about?.storyTitle || 'Our Story';
    document.getElementById('storyParagraphs').innerHTML = (site.about?.storyParagraphs || [])
      .map((p) => `<p style="margin:0;">${escapeHtml(p)}</p>`)
      .join('');

    // Mission, Vision & Core Values
    const mvv = site.missionVisionValues || {};
    document.getElementById('missionTitle').textContent = mvv.missionTitle || 'Mission';
    document.getElementById('missionText').textContent = mvv.missionText || '';
    document.getElementById('visionTitle').textContent = mvv.visionTitle || 'Vision';
    document.getElementById('visionText').textContent = mvv.visionText || '';

    document.getElementById('coreValuesGrid').innerHTML = (mvv.coreValues || [])
      .map(
        (v, idx) => `
        <article class="card" style="padding:1.65rem;" data-reveal="up" data-delay="${idx * 75}">
          <span style="font-family:var(--font-display); font-size:1.75rem; font-weight:700; color:var(--wine);">0${
            idx + 1
          }</span>
          <h3 class="heading-md" style="font-size:1.25rem; margin-top:0.35rem;">${escapeHtml(v.title)}</h3>
          <p style="color:var(--text-secondary); font-size:0.91rem; margin:0;">${escapeHtml(
            v.description
          )}</p>
        </article>
      `
      )
      .join('');

    // MD Message
    document.getElementById('aboutMdTitle').textContent =
      site.about?.mdQuoteTitle || 'Message from the MD/CEO';
    document.getElementById('aboutMdQuote').textContent = `“${site.about?.mdQuote || ''}”`;
    document.getElementById('aboutMdAuthor').textContent = site.about?.mdQuoteAuthor || '';
    document.getElementById('aboutMdRole').textContent = site.about?.mdQuoteRole || '';
    if (site.about?.mdImageUrl) {
      document.getElementById('aboutMdImg').src = resolveAssetUrl(site.about.mdImageUrl);
    }

    // Who We Serve & Why Choose Us
    document.getElementById('whoWeServeList').innerHTML = (site.whoWeServe || [])
      .map(
        (item) => `
        <div class="card" style="padding:1.25rem 1.4rem;">
          <strong style="color:var(--wine); display:block; margin-bottom:0.2rem;">${escapeHtml(
            item.title
          )}</strong>
          <span style="font-size:0.91rem; color:var(--text-secondary);">${escapeHtml(
            item.description
          )}</span>
        </div>
      `
      )
      .join('');

    document.getElementById('whyChooseList').innerHTML = (site.whyChooseUs || [])
      .map(
        (item) => `
        <div class="card" style="padding:1.25rem 1.4rem;">
          <strong style="color:var(--wine); display:block; margin-bottom:0.2rem;">${escapeHtml(
            item.title
          )}</strong>
          <span style="font-size:0.91rem; color:var(--text-secondary);">${escapeHtml(
            item.description
          )}</span>
        </div>
      `
      )
      .join('');

    initScrollReveals();
  } catch (err) {
    console.error('[About Init Error]', err);
  }
})();
