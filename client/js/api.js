/* ==========================================================================
   JP Rocks International — Shared API, Theme & Animation Utilities
   ========================================================================== */

(function (global) {
  const API_BASE =
    window.location.protocol === 'file:'
      ? 'https://jprocks.onrender.com'
      : window.location.origin;

  function isVideoMedia(url, explicitType = '') {
    if (explicitType === 'video') return true;
    if (!url) return false;
    const clean = String(url).split('?')[0].toLowerCase();
    return (
      clean.includes('/video/upload/') ||
      /\.(mp4|webm|mov|m4v|ogg)$/i.test(clean)
    );
  }

  function optimizeCloudinaryUrl(url, options = {}) {
    if (!url || typeof url !== 'string') return '';
    if (!url.includes('res.cloudinary.com/')) return url;

    // Avoid double-injecting transformations if already present after /upload/
    const marker = '/upload/';
    const idx = url.indexOf(marker);
    if (idx === -1) return url;

    const after = url.slice(idx + marker.length);
    if (/^(f_|q_|w_|c_|so_)/.test(after)) {
      return url;
    }

    const parts = ['f_auto', 'q_auto'];
    if (options.width) parts.push(`w_${options.width}`, 'c_limit');
    return `${url.slice(0, idx + marker.length)}${parts.join(',')}/${after}`;
  }

  function getVideoPosterUrl(videoUrl, explicitPoster = '') {
    if (explicitPoster) return resolveAssetUrl(explicitPoster);
    if (!videoUrl || !videoUrl.includes('res.cloudinary.com/')) return '';
    const marker = '/video/upload/';
    const idx = videoUrl.indexOf(marker);
    if (idx === -1) return '';
    const base = `${videoUrl.slice(0, idx + marker.length)}so_auto,f_jpg,q_auto/${videoUrl.slice(
      idx + marker.length
    )}`;
    return base.replace(/\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i, '.jpg');
  }

  function resolveAssetUrl(url, options = {}) {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return optimizeCloudinaryUrl(url, options);
    }
    if (url.startsWith('data:')) {
      return url;
    }
    if (url.startsWith('/uploads') && window.location.origin !== API_BASE) {
      return `${API_BASE}${url}`;
    }
    return url;
  }

  function getCategoryFallbackImage(category = '') {
    const c = String(category).toLowerCase();
    if (c.includes('turkey') || c.includes('door')) return '/assets/images/hero-turkey-door.svg';
    if (c.includes('tile')) return '/assets/images/hero-tiles.svg';
    if (c.includes('solar')) return '/assets/images/hero-solar-power.svg';
    if (c.includes('real estate') || c.includes('property')) return '/assets/images/hero-real-estate.svg';
    if (c.includes('shower') || c.includes('accessor')) return '/assets/images/product-shower-mixer.svg';
    if (c.includes('tub')) return '/assets/images/product-bathtub.svg';
    if (c.includes('staff')) return '/assets/images/staff-declan.svg';
    return '/assets/images/hero-empolo-bathroom.svg';
  }

  function renderMediaElement(opts = {}) {
    const {
      url = '',
      videoUrl = '',
      posterUrl = '',
      mediaType = '',
      category = '',
      alt = 'JP Rocks International',
      className = '',
      style = '',
      autoplay = true,
      controls = false,
      muted = true,
      loop = true,
      width = 1400,
    } = opts;

    const effectiveUrl = videoUrl && (mediaType === 'video' || !url) ? videoUrl : url;
    const isVid = isVideoMedia(effectiveUrl, mediaType);
    const fallbackUrl = getCategoryFallbackImage(category);

    if (isVid) {
      const optimizedVid = resolveAssetUrl(effectiveUrl);
      const poster = getVideoPosterUrl(effectiveUrl, posterUrl) || fallbackUrl;
      return `<video
        class="${escapeHtml(className)}"
        style="${escapeHtml(style)}"
        src="${escapeHtml(optimizedVid)}"
        poster="${escapeHtml(poster)}"
        ${autoplay ? 'autoplay' : ''}
        ${muted ? 'muted' : ''}
        ${loop ? 'loop' : ''}
        ${controls ? 'controls' : ''}
        playsinline
        preload="metadata"
      ></video>`;
    }

    return `<img
      class="${escapeHtml(className)}"
      style="${escapeHtml(style)}"
      src="${escapeHtml(resolveAssetUrl(effectiveUrl, { width }) || fallbackUrl)}"
      alt="${escapeHtml(alt)}"
      loading="lazy"
      onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${escapeHtml(fallbackUrl)}';}"
    />`;
  }

  async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem('jprocks_admin_token');
    const headers = { ...(options.headers || {}) };

    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Request failed (${res.status})`);
    }
    return data;
  }

  let cachedSite = null;
  async function getSiteContent(forceRefresh = false) {
    if (cachedSite && !forceRefresh) return cachedSite;
    cachedSite = await apiFetch('/api/site');
    applyBrandColors(cachedSite.brand);
    return cachedSite;
  }

  function applyBrandColors(brand) {
    if (!brand) return;
    const root = document.documentElement;
    if (brand.primaryColor) {
      root.style.setProperty('--wine', brand.primaryColor);
    }
    if (brand.accentColor) {
      root.style.setProperty('--gold', brand.accentColor);
    }
  }

  function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      setTimeout(() => toast.remove(), 300);
    }, 3600);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initScrollReveals() {
    const els = document.querySelectorAll('[data-reveal]:not(.revealed)');
    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute('data-delay');
            if (delay) {
              entry.target.style.transitionDelay = `${delay}ms`;
            }
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    els.forEach((el) => observer.observe(el));
  }

  function animateCounter(el, targetVal, suffix = '') {
    const numeric = parseInt(String(targetVal).replace(/[^0-9]/g, ''), 10);
    if (Number.isNaN(numeric)) {
      el.textContent = `${targetVal}${suffix}`;
      return;
    }
    // Years like 2014 count up quickly from 1995 for tasteful motion
    const startVal = numeric > 1900 && numeric < 2100 ? numeric - 24 : 0;
    const duration = 1200;
    const startTime = performance.now();

    function frame(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (numeric - startVal) * eased);
      el.textContent = `${current.toLocaleString()}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(frame);
      }
    }
    requestAnimationFrame(frame);
  }

  const ICONS = {
    linkedin:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>',
    twitter:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    instagram:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    mail:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    phone:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    arrowRight:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    chevronDown:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>',
    search:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  };

  global.JPRocks = {
    API_BASE,
    apiFetch,
    getSiteContent,
    resolveAssetUrl,
    getCategoryFallbackImage,
    isVideoMedia,
    optimizeCloudinaryUrl,
    getVideoPosterUrl,
    renderMediaElement,
    showToast,
    escapeHtml,
    initScrollReveals,
    animateCounter,
    ICONS,
  };
})(window);
