(() => {
  'use strict';

  const COLOR_THEMES = ['orange', 'blue', 'green'];
  const COLOR_LABEL_KEYS = {
    orange: 'colorOrange',
    blue: 'colorBlue',
    green: 'colorGreen',
  };
  const DEFAULT_COLOR_THEME = 'blue';
  const PORTFOLIO_BASE_URL = 'https://vrosk-z.github.io/';

  const getI18n = () => {
    if (!window.__I18N__) {
      throw new Error('Missing client i18n bundle (window.__I18N__)');
    }
    return window.__I18N__;
  };

  let menuOpen = false;
  let langSwitchInFlight = false;
  let lastFaviconHref = '';
  let activeVtId = 0;
  const localeCache = new Map();

  function prefersReducedMotion() {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  }

  function runViewTransition(kind, update) {
    if (prefersReducedMotion() || typeof document.startViewTransition !== 'function') {
      update();
      return;
    }
    const root = document.documentElement;
    const vtId = ++activeVtId;
    root.dataset.vt = kind;
    root.classList.add('is-vt');
    const transition = document.startViewTransition(() => {
      update();
    });
    void transition.finished
      .catch(() => {
        // Ignore skipped view transitions triggered by rapid clicks.
      })
      .finally(() => {
        if (vtId === activeVtId) {
          root.classList.remove('is-vt');
          delete root.dataset.vt;
        }
      });
  }

  function buildFaviconHref(bg, fg) {
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">` +
      `<title>Argument</title>` +
      `<rect width="32" height="32" rx="6" fill="${bg}"/>` +
      `<rect x="14" y="6" width="4" height="4" fill="${fg}"/>` +
      `<rect x="10" y="10" width="4" height="4" fill="${fg}"/>` +
      `<rect x="18" y="10" width="4" height="4" fill="${fg}"/>` +
      `<rect x="6" y="14" width="4" height="12" fill="${fg}"/>` +
      `<rect x="22" y="14" width="4" height="12" fill="${fg}"/>` +
      `<rect x="10" y="18" width="12" height="4" fill="${fg}"/>` +
      `</svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }

  function syncFavicon(canvas, accent) {
    if (!canvas || !accent) return;
    const href = buildFaviconHref(canvas, accent);
    if (href === lastFaviconHref) return;
    lastFaviconHref = href;
    const existing = document.head.querySelector('link[rel="icon"]');
    const link = existing instanceof HTMLLinkElement ? existing : document.createElement('link');
    if (!(existing instanceof HTMLLinkElement)) {
      link.rel = 'icon';
      link.type = 'image/svg+xml';
      document.head.append(link);
    }
    link.type = 'image/svg+xml';
    link.href = href;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^[+\d][\d\s()-]{9,19}$/;

  function setPrefCookie(name, value) {
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax`;
  }

  function getPrefCookie(name) {
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
    return match ? decodeURIComponent(match[1]) : null;
  }

  function isColorTheme(value) {
    return COLOR_THEMES.includes(value);
  }

  function nextColorTheme(color) {
    return COLOR_THEMES[(COLOR_THEMES.indexOf(color) + 1) % COLOR_THEMES.length];
  }

  function parseHashColor(hash) {
    const value = hash.replace(/^#/, '').trim().toLowerCase();
    return isColorTheme(value) ? value : null;
  }

  function getColorTheme() {
    const attr = document.documentElement.getAttribute('data-color');
    return isColorTheme(attr) ? attr : DEFAULT_COLOR_THEME;
  }

  function getCurrentLang() {
    return document.documentElement.lang === 'en' ? 'en' : 'ru';
  }

  function getThemePref() {
    const attr = document.documentElement.getAttribute('data-theme');
    return attr === 'light' || attr === 'dark' ? attr : 'auto';
  }

  function effectiveTheme() {
    const pref = getThemePref();
    if (pref === 'light' || pref === 'dark') return pref;
    try {
      return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  }

  function stripHash() {
    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname + window.location.search,
    );
  }

  function syncThemeColorMeta() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) throw new Error('Missing theme-color meta');
    const styles = getComputedStyle(document.documentElement);
    const canvas = styles.getPropertyValue('--canvas').trim();
    const accent = styles.getPropertyValue('--accent').trim();
    if (!canvas) throw new Error('Missing --canvas color token');
    meta.setAttribute('content', canvas);
    syncFavicon(canvas, accent);
  }

  function updateColorControls(color) {
    const cycle = document.querySelector('.color-cycle');
    if (!cycle) return;
    const i18n = getI18n();
    const nextLabel = i18n[COLOR_LABEL_KEYS[nextColorTheme(color)]];
    cycle.setAttribute('data-color', color);
    cycle.setAttribute('aria-label', `${i18n.colorTheme}: ${nextLabel}`);
    cycle.setAttribute('title', nextLabel);
  }

  function updatePortfolioLinks(color) {
    const href = `${PORTFOLIO_BASE_URL}#${color}`;
    document.querySelectorAll('[data-portfolio-link]').forEach((link) => {
      link.setAttribute('href', href);
    });
  }

  function updateThemeToggle(themePref) {
    const resolved =
      themePref === 'light' || themePref === 'dark' ? themePref : effectiveTheme();
    const themeToggle = document.querySelector('[data-theme-toggle]');
    if (themeToggle) {
      const label = resolved === 'dark' ? getI18n().switchToLight : getI18n().switchToDark;
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', label);
    }
  }

  function applyTheme(theme, persist = true) {
    document.documentElement.setAttribute('data-theme', theme);
    if (persist) setPrefCookie('theme', theme);
    syncThemeColorMeta();
    updateThemeToggle(theme);
  }

  function applyColor(color, persist = true) {
    document.documentElement.setAttribute('data-color', color);
    if (persist) setPrefCookie('color', color);
    updateColorControls(color);
    updatePortfolioLinks(color);
    syncThemeColorMeta();
  }

  const initialHashColor = parseHashColor(window.location.hash);
  if (initialHashColor) {
    stripHash();
    applyColor(initialHashColor, true);
  }

  function positionMenu() {
    const mobileMenu = document.querySelector('[data-mobile-menu]');
    const menuToggle = document.querySelector('[data-menu-toggle]');
    const siteHeader = menuToggle ? menuToggle.closest('.site-header') : null;
    if (!mobileMenu || !siteHeader) return;
    const bottom = Math.max(0, Math.round(siteHeader.getBoundingClientRect().bottom));
    mobileMenu.style.top = `${bottom}px`;
  }

  function setMenu(open) {
    menuOpen = open;
    const menuToggle = document.querySelector('[data-menu-toggle]');
    const mobileMenu = document.querySelector('[data-mobile-menu]');
    if (!menuToggle || !mobileMenu) return;
    if (open) positionMenu();
    mobileMenu.hidden = !open;
    menuToggle.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? getI18n().closeMenu : getI18n().openMenu);
  }

  function statusElement(form) {
    return form.querySelector('[data-form-status], [data-consult-status], [data-register-status]');
  }

  function showStatus(form, message, success = false) {
    const status = statusElement(form);
    if (!status) return;
    status.classList.toggle('is-success', Boolean(success));
    status.textContent = message || '';
  }

  function errorHolder(field) {
    if (field.type === 'checkbox') {
      return (
        field.closest('.checkbox-group') ||
        field.closest('.checkbox')?.parentElement ||
        field.parentElement
      );
    }
    return field.closest('.field') || field.parentElement;
  }

  function setFieldError(field, message) {
    const holder = errorHolder(field);
    if (!holder) return;
    let error = holder.querySelector(`[data-error-for="${field.name}"]`);
    if (!error) {
      error = document.createElement('span');
      error.className = 'field-error';
      error.setAttribute('data-error-for', field.name);
      holder.appendChild(error);
    }
    error.textContent = message || '';
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  function clearFormErrors(form) {
    form.querySelectorAll('.field-error').forEach((node) => {
      node.textContent = '';
    });
    form.querySelectorAll('[aria-invalid="true"]').forEach((field) => {
      field.removeAttribute('aria-invalid');
    });
  }

  function validateField(form, field) {
    const i18n = getI18n();
    const name = field.name;
    const value = field.type === 'checkbox' ? '' : field.value.trim();
    const isRegister = form.hasAttribute('data-register-form');

    switch (name) {
      case 'name':
        return value.length >= 2 ? '' : i18n.nameMin;
      case 'email':
        if (value === '') return i18n.emailRequired;
        return emailPattern.test(value) ? '' : i18n.emailInvalid;
      case 'phone':
        if (value === '') return field.required ? i18n.phoneRequired : '';
        return phonePattern.test(value) ? '' : i18n.phoneInvalid;
      case 'comment':
        return value.length >= 10 ? '' : i18n.commentMin;
      case 'message':
        return value.length >= 10 ? '' : i18n.messageMin;
      case 'password':
        if (isRegister) return field.value.length >= 8 ? '' : i18n.passwordMin;
        return field.value.length > 0 ? '' : i18n.passwordRequired;
      case 'password_confirm': {
        if (field.value.length === 0) return i18n.passwordConfirmRequired;
        const password = form.querySelector('input[name="password"]');
        return field.value === (password ? password.value : '') ? '' : i18n.passwordsMismatch;
      }
      case 'consent':
        return field.checked ? '' : i18n.consentRequired;
      default:
        return '';
    }
  }

  function validateForm(form) {
    const fields = Array.from(form.querySelectorAll('input[name], textarea[name]')).filter(
      (field) => field.type !== 'hidden' && !field.disabled,
    );
    let firstInvalid = null;
    for (const field of fields) {
      const message = validateField(form, field);
      setFieldError(field, message);
      if (message && !firstInvalid) {
        firstInvalid = field;
      }
    }
    return { valid: !firstInvalid, firstInvalid };
  }

  async function submitConsult(form) {
    const i18n = getI18n();
    const submit = form.querySelector('button[type="submit"]');
    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') || ''),
      phone: String(data.get('phone') || ''),
      comment: String(data.get('comment') || ''),
      consent: String(data.get('consent') || ''),
      source: String(data.get('source') || ''),
    };
    if (submit) submit.disabled = true;
    showStatus(form, '');
    try {
      const response = await fetch('/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        showStatus(form, result.error || i18n.consultError);
        return;
      }
      showStatus(form, result.message || i18n.consultSuccess, true);
      form.reset();
      clearFormErrors(form);
    } catch {
      showStatus(form, i18n.networkError);
    } finally {
      if (submit) submit.disabled = false;
    }
  }

  function applyPriceTab(slug) {
    const priceTabs = document.querySelector('[data-price-tabs]');
    const priceGroups = document.querySelector('[data-price-groups]');
    if (!priceTabs || !priceGroups) return;
    priceTabs.querySelectorAll('[data-price-tab]').forEach((tab) => {
      const active = tab.getAttribute('data-price-tab') === slug;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    priceGroups.querySelectorAll('[data-price-group]').forEach((group) => {
      const matches = slug === 'all' || group.getAttribute('data-price-group') === slug;
      group.hidden = !matches;
    });
  }

  function bindDynamicDom() {
    const menuToggle = document.querySelector('[data-menu-toggle]');
    const mobileMenu = document.querySelector('[data-mobile-menu]');
    if (menuToggle && mobileMenu) {
      setMenu(menuOpen);
      menuToggle.addEventListener('click', (event) => {
        event.preventDefault();
        setMenu(!menuOpen);
      });
      mobileMenu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenu(false));
      });
    }

    const themeToggle = document.querySelector('[data-theme-toggle]');
    if (themeToggle) {
      themeToggle.addEventListener('click', (event) => {
        event.preventDefault();
        const current = effectiveTheme();
        runViewTransition('theme', () => {
          applyTheme(current === 'dark' ? 'light' : 'dark', true);
        });
      });
    }

    document.querySelectorAll('.color-cycle').forEach((button) => {
      button.addEventListener('click', () => {
        runViewTransition('theme', () => {
          applyColor(nextColorTheme(getColorTheme()), true);
        });
      });
    });

    document.querySelectorAll('[data-lang-switch]').forEach((link) => {
      const prefetch = () => {
        const targetLang = link.getAttribute('data-lang-switch');
        if (targetLang !== 'ru' && targetLang !== 'en') return;
        if (targetLang === getCurrentLang()) return;
        prefetchLanguage(targetLang);
      };
      link.addEventListener('pointerenter', prefetch);
      link.addEventListener('focus', prefetch);
      link.addEventListener('pointerdown', prefetch);
      link.addEventListener('click', (event) => {
        const targetLang = link.getAttribute('data-lang-switch');
        if (targetLang !== 'ru' && targetLang !== 'en') return;
        event.preventDefault();
        if (targetLang === getCurrentLang()) return;
        switchLanguage(targetLang, link.getAttribute('href') || '');
      });
    });

    document.querySelectorAll('[data-password-toggle]').forEach((button) => {
      button.addEventListener('click', () => {
        const wrap = button.closest('.password-wrap');
        const input = wrap ? wrap.querySelector('input') : null;
        if (!wrap || !input) return;
        const visible = wrap.classList.toggle('is-visible');
        input.type = visible ? 'text' : 'password';
        button.setAttribute('aria-label', visible ? getI18n().hidePassword : getI18n().showPassword);
      });
    });

    document.querySelectorAll('form[data-validate]').forEach((form) => {
      let attempted = false;
      const revalidate = (event) => {
        if (!attempted) return;
        const target = event.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
          setFieldError(target, validateField(form, target));
        }
      };
      form.addEventListener('input', revalidate);
      form.addEventListener('change', revalidate);

      form.addEventListener('submit', (event) => {
        attempted = true;
        const { valid, firstInvalid } = validateForm(form);
        if (!valid) {
          event.preventDefault();
          showStatus(form, '');
          if (firstInvalid) {
            firstInvalid.focus();
            firstInvalid.scrollIntoView({ block: 'center', behavior: 'smooth' });
          }
          return;
        }
        showStatus(form, '');
        if (form.hasAttribute('data-consult-form')) {
          event.preventDefault();
          submitConsult(form);
          return;
        }
        const submit = form.querySelector('button[type="submit"]');
        if (submit) {
          submit.disabled = true;
          submit.setAttribute('aria-busy', 'true');
        }
      });
    });

    const priceTabs = document.querySelector('[data-price-tabs]');
    if (priceTabs) {
      priceTabs.querySelectorAll('[data-price-tab]').forEach((tab) => {
        tab.addEventListener('click', () => {
          applyPriceTab(tab.getAttribute('data-price-tab') || 'all');
        });
      });
    }
  }

  function snapshotState() {
    const activePriceTabEl = document.querySelector('[data-price-tab].is-active');
    const activePriceTab = activePriceTabEl ? activePriceTabEl.getAttribute('data-price-tab') : null;

    const faqStates = Array.from(document.querySelectorAll('.faq-list')).map((list) =>
      Array.from(list.querySelectorAll('details.faq-item')).map((item) => item.open),
    );

    const forms = Array.from(document.querySelectorAll('form')).map((form) => {
      const fields = Array.from(form.querySelectorAll('input[name], textarea[name]'))
        .filter((el) => el.type !== 'hidden')
        .map((el) => {
          const wrap = el.closest('.password-wrap');
          return {
            name: el.name,
            type: el.type,
            value: el.value,
            checked: el.checked,
            invalid: el.getAttribute('aria-invalid') === 'true',
            passwordVisible: wrap ? wrap.classList.contains('is-visible') : false,
          };
        });
      const status = statusElement(form);
      return {
        action: form.getAttribute('action') || '',
        fields,
        statusSuccess: status ? status.classList.contains('is-success') : false,
        statusHadText: status ? status.textContent.trim().length > 0 : false,
      };
    });

    const activeEl = document.activeElement;
    const focusedLang = activeEl instanceof Element && activeEl.hasAttribute('data-lang-switch');
    const focusedTheme = activeEl instanceof Element && activeEl.hasAttribute('data-theme-toggle');
    const focusedColor =
      activeEl instanceof Element && activeEl.classList.contains('color-cycle');

    return {
      scrollX: window.scrollX,
      scrollY: window.scrollY,
      menuOpen,
      activePriceTab,
      faqStates,
      forms,
      focusedLang,
      focusedTheme,
      focusedColor,
    };
  }

  function restoreState(snapshot) {
    if (snapshot.activePriceTab) {
      applyPriceTab(snapshot.activePriceTab);
    }

    const faqLists = Array.from(document.querySelectorAll('.faq-list'));
    snapshot.faqStates.forEach((states, listIndex) => {
      const list = faqLists[listIndex];
      if (!list) return;
      const items = Array.from(list.querySelectorAll('details.faq-item'));
      states.forEach((isOpen, itemIndex) => {
        if (items[itemIndex]) items[itemIndex].open = isOpen;
      });
    });

    const forms = Array.from(document.querySelectorAll('form'));
    snapshot.forms.forEach((savedForm, index) => {
      const form = forms[index];
      if (!form || (form.getAttribute('action') || '') !== savedForm.action) return;
      savedForm.fields.forEach((savedField) => {
        const el = form.querySelector(`[name="${savedField.name}"]`);
        if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return;
        if (el.type === 'checkbox') {
          el.checked = savedField.checked;
        } else {
          el.value = savedField.value;
        }
        if (savedField.passwordVisible && el instanceof HTMLInputElement) {
          const wrap = el.closest('.password-wrap');
          const toggle = wrap ? wrap.querySelector('[data-password-toggle]') : null;
          if (wrap) wrap.classList.add('is-visible');
          el.type = 'text';
          if (toggle) toggle.setAttribute('aria-label', getI18n().hidePassword);
        }
        if (savedField.invalid) {
          setFieldError(el, validateField(form, el));
        }
      });
      if (savedForm.statusHadText && savedForm.statusSuccess) {
        showStatus(form, getI18n().consultSuccess, true);
      }
    });

    if (snapshot.menuOpen) setMenu(true);
    if (snapshot.focusedTheme) {
      const nextToggle = document.querySelector('[data-theme-toggle]');
      if (nextToggle instanceof HTMLElement) nextToggle.focus({ preventScroll: true });
    } else if (snapshot.focusedColor) {
      const nextSwatch = document.querySelector('.color-cycle');
      if (nextSwatch instanceof HTMLElement) nextSwatch.focus({ preventScroll: true });
    } else if (snapshot.focusedLang) {
      const nextFocus = document.querySelector('[data-lang-switch]');
      if (nextFocus instanceof HTMLElement) nextFocus.focus({ preventScroll: true });
    }

    window.scrollTo({ left: snapshot.scrollX, top: snapshot.scrollY, behavior: 'instant' });
  }

  function currentFetchUrl() {
    const url = new URL(window.location.href);
    url.hash = '';
    return url;
  }

  function localeCacheKey(nextLang, url) {
    return `${nextLang} ${url.pathname}${url.search}`;
  }

  async function fetchLocaleData(nextLang, url, prefetch) {
    const headers = prefetch
      ? { 'X-Prefetch': '1', 'X-Locale': nextLang }
      : { 'X-Requested-With': 'fetch', 'X-Locale': nextLang };
    const [pageResponse, dictResponse] = await Promise.all([
      fetch(url.toString(), { headers }),
      fetch(`/i18n/${nextLang}.json`),
    ]);
    if ((!pageResponse.ok && pageResponse.status !== 404) || !dictResponse.ok) {
      throw new Error(`Language switch failed (${pageResponse.status}/${dictResponse.status})`);
    }
    const [html, nextI18n] = await Promise.all([pageResponse.text(), dictResponse.json()]);
    return { html, nextI18n };
  }

  function loadLocaleData(nextLang, url, prefetch) {
    const key = localeCacheKey(nextLang, url);
    const cached = localeCache.get(key);
    if (cached) return cached;
    const request = fetchLocaleData(nextLang, url, prefetch);
    localeCache.set(key, request);
    request.catch(() => {
      if (localeCache.get(key) === request) localeCache.delete(key);
    });
    return request;
  }

  function prefetchLanguage(nextLang) {
    const url = currentFetchUrl();
    // Prefetch is an optimization; a failure is ignored and the click retries the request.
    loadLocaleData(nextLang, url, true).catch(() => {});
  }

  async function switchLanguage(nextLang, fallbackHref) {
    if (langSwitchInFlight) return;
    langSwitchInFlight = true;
    const snapshot = snapshotState();
    const fetchUrl = currentFetchUrl();
    try {
      const { html, nextI18n } = await loadLocaleData(nextLang, fetchUrl, false);
      const doc = new DOMParser().parseFromString(html, 'text/html');

      runViewTransition('lang', () => {
        setPrefCookie('lang', nextLang);
        window.__I18N__ = nextI18n;
        document.documentElement.lang = nextLang;
        document.title = doc.title;

        const nextDesc = doc.querySelector('meta[name="description"]');
        const curDesc = document.querySelector('meta[name="description"]');
        if (nextDesc && curDesc) {
          curDesc.setAttribute('content', nextDesc.getAttribute('content') || '');
        }

        const selectors = ['.skip-link', '.topbar', '.site-header', 'main', '.site-footer', '.mobile-bar'];
        for (const selector of selectors) {
          const nextNode = doc.querySelector(selector);
          const curNode = document.querySelector(selector);
          if (nextNode && curNode) {
            curNode.replaceWith(nextNode);
          }
        }

        updateThemeToggle(getThemePref());
        applyColor(getColorTheme(), false);
        bindDynamicDom();
        restoreState(snapshot);
      });
    } catch {
      setPrefCookie('lang', nextLang);
      if (fallbackHref) window.location.href = fallbackHref;
    } finally {
      langSwitchInFlight = false;
    }
  }

  window.addEventListener('hashchange', () => {
    const hashColor = parseHashColor(window.location.hash);
    if (!hashColor) return;
    stripHash();
    applyColor(hashColor, true);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuOpen) {
      setMenu(false);
      const menuToggle = document.querySelector('[data-menu-toggle]');
      if (menuToggle instanceof HTMLElement) menuToggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1020 && menuOpen) {
      setMenu(false);
      return;
    }
    if (menuOpen) positionMenu();
  });

  window.addEventListener(
    'scroll',
    () => {
      if (menuOpen) positionMenu();
    },
    { passive: true },
  );

  window.addEventListener('pageshow', () => {
    setMenu(false);
    document.querySelectorAll('form button[type="submit"]').forEach((button) => {
      button.disabled = false;
      button.removeAttribute('aria-busy');
    });
  });

  bindDynamicDom();
  applyColor(getColorTheme(), false);
  updateThemeToggle(getThemePref());

  try {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
      const saved = getPrefCookie('theme');
      if (saved === 'light' || saved === 'dark') return;
      document.documentElement.setAttribute('data-theme', 'auto');
      syncThemeColorMeta();
      updateThemeToggle('auto');
    });
  } catch {
    // Ignore matchMedia errors.
  }
})();
