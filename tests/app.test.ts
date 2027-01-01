import { afterAll, describe, expect, test } from 'bun:test';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../src/index';
import {
  getDict,
  getFaq,
  getLawyers,
  getLegal,
  getPrices,
  getReviews,
  getServices,
} from '../src/i18n';

const tempDir = mkdtempSync(join(tmpdir(), 'argument-law-test-'));
const app = createApp({ dbPath: join(tempDir, 'test.db') });

function sessionCookie(response: Response): string {
  const setCookie = response.headers.get('set-cookie') ?? '';
  const match = setCookie.match(/session=([^;]+)/);
  return match ? `session=${match[1]}` : '';
}

function postForm(
  path: string,
  data: Record<string, string>,
  headers: Record<string, string> = {},
) {
  return app.request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...headers },
    body: new URLSearchParams(data).toString(),
  });
}

function collectKeyPaths(value: unknown, prefix = ''): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collectKeyPaths(item, `${prefix}[${index}]`));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, entry]) =>
      collectKeyPaths(entry, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [prefix];
}

function stripScriptAndAttrUrls(html: string): string {
  return html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
}

afterAll(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

describe('public pages (RU)', () => {
  const pages: [string, string][] = [
    ['/', 'Юристы и адвокаты онлайн'],
    ['/services', 'Девять направлений для граждан и бизнеса'],
    ['/services/family', 'Семейное право'],
    ['/services/criminal', 'Уголовная защита'],
    ['/prices', 'Тарифы и прайс-лист'],
    ['/lawyers', 'Восемь специалистов'],
    ['/lawyers/dmitry-sokolov', 'Дмитрий Соколов'],
    ['/about', 'О компании «Аргумент»'],
    ['/reviews', 'Отзывы клиентов'],
    ['/faq', 'Вопросы и ответы'],
    ['/contacts', 'Телефон, почта, офис и форма обращения'],
    ['/support', 'Помощь и техническая поддержка'],
    ['/privacy', 'Политика конфиденциальности'],
    ['/offer', 'Публичная оферта'],
    ['/login', 'Войти в аккаунт'],
    ['/register', 'Создать аккаунт'],
  ];

  for (const [path, marker] of pages) {
    test(`GET ${path} renders in RU when requested`, async () => {
      const response = await app.request(path, { headers: { cookie: 'lang=ru' } });
      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain('lang="ru"');
      expect(html).toContain(marker);
      expect(html.toLowerCase()).toContain('аргумент');
    });
  }

  test('unknown page returns localized 404 in RU when requested', async () => {
    const response = await app.request('/does-not-exist', { headers: { cookie: 'lang=ru' } });
    expect(response.status).toBe(404);
    expect(await response.text()).toContain('Страница не найдена');
  });

  test('lawyer role does not duplicate status prefix', async () => {
    const response = await app.request('/lawyers', { headers: { cookie: 'lang=ru' } });
    const html = await response.text();
    expect(html.toLowerCase()).not.toContain('адвокат, адвокат');
  });
});

describe('public pages (EN)', () => {
  const pages: [string, string][] = [
    ['/', 'Lawyers and attorneys online'],
    ['/services', 'Nine directions for individuals and businesses'],
    ['/services/family', 'Family law'],
    ['/services/criminal', 'Criminal defense'],
    ['/prices', 'Engagement packages and detailed rates'],
    ['/lawyers', 'Eight specialists'],
    ['/lawyers/dmitry-sokolov', 'Dmitry Sokolov'],
    ['/about', 'About Argument'],
    ['/reviews', 'Client reviews'],
    ['/faq', 'Frequently asked questions'],
    ['/contacts', 'Phone, email, office address, and consultation form'],
    ['/support', 'Help and technical support'],
    ['/privacy', 'Privacy policy'],
    ['/offer', 'Public offer'],
    ['/login', 'Sign in'],
    ['/register', 'Create an account'],
  ];

  for (const [path, marker] of pages) {
    test(`GET ${path} renders fully in English without Cyrillic leakage`, async () => {
      const response = await app.request(path, { headers: { cookie: 'lang=en' } });
      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain('lang="en"');
      expect(html).toContain(marker);
      const visible = stripScriptAndAttrUrls(html);
      expect(/[А-Яа-яЁё]/.test(visible)).toBe(false);
    });
  }

  test('unknown page returns English 404 when lang=en', async () => {
    const response = await app.request('/does-not-exist', { headers: { cookie: 'lang=en' } });
    expect(response.status).toBe(404);
    const html = await response.text();
    expect(html).toContain('Page not found');
    expect(/[А-Яа-яЁё]/.test(stripScriptAndAttrUrls(html))).toBe(false);
  });

  test('EN consultation validation errors are localized', async () => {
    const invalid = await app.request('/consult', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        cookie: 'lang=en',
      },
      body: JSON.stringify({ name: 'A', phone: '1', comment: 'short', consent: '' }),
    });
    expect(invalid.status).toBe(400);
    const data = (await invalid.json()) as { ok: boolean; error: string };
    expect(data.ok).toBe(false);
    expect(data.error).toContain('at least 2 characters');
  });

  test('EN form pages render custom checkboxes', async () => {
    for (const path of ['/', '/contacts', '/support', '/login', '/register']) {
      const response = await app.request(path, { headers: { cookie: 'lang=en' } });
      const html = await response.text();
      expect(html).toContain('class="checkbox__box"');
    }
  });
});

describe('security, static assets, and i18n bundles', () => {
  test('unknown service and lawyer return 404', async () => {
    expect((await app.request('/services/unknown')).status).toBe(404);
    expect((await app.request('/lawyers/unknown')).status).toBe(404);
  });

  test('security headers are set', async () => {
    const response = await app.request('/');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('x-frame-options')).toBe('DENY');
    expect(response.headers.get('content-security-policy')).toContain("default-src 'self'");
  });

  test('static assets and client i18n scripts are served', async () => {
    const css = await app.request('/css/styles.css');
    expect(css.status).toBe(200);
    const cssText = await css.text();
    expect(cssText).toContain('--accent: #72a6d8');
    expect(cssText).toContain('--accent: #1f4f78');
    expect(cssText).toContain('--canvas: #0e1114');
    expect(cssText).toContain('--canvas: #f2f3f5');
    expect(cssText).toContain('--accent: #e48854');
    expect(cssText).toContain('--accent: #9d471b');
    expect(cssText).toContain('--accent: #4cbb83');
    expect(cssText).toContain('--accent: #215f42');
    expect(cssText).not.toContain('border: 1px');
    expect(cssText).not.toContain('is-lang-loading');
    expect(cssText).not.toContain('theme-toggle__');
    expect(cssText).not.toContain('checkbox__box::after');
    for (const staleHex of [
      '#133a31',
      '#10201c',
      '#102e27',
      '#0b5a4c',
      '#143b32',
      '#151311',
      '#f6f3ec',
      '#e08462',
      '#a84a2d',
      '#ebe5d9',
      '#110f0d',
    ]) {
      expect(cssText.toLowerCase()).not.toContain(staleHex);
    }

    const enJson = await app.request('/i18n/en.json');
    expect(enJson.status).toBe(200);
    const enJsonData = (await enJson.json()) as { consentRequired: string; switchToLight: string };
    expect(enJsonData.consentRequired).toBe('Consent to data processing is required');
    expect(enJsonData.switchToLight).toBe('Switch to light theme');
    expect((await app.request('/i18n/de.json')).status).toBe(404);

    const homeDefault = await app.request('/');
    const defaultHtml = await homeDefault.text();
    expect(defaultHtml).toContain('lang="en"');
    expect(defaultHtml).toContain('data-theme="auto"');
    expect(defaultHtml).toContain('data-color="blue"');
    expect(defaultHtml).toContain('/fonts/spectral-latin-500-normal.woff2');
    expect(defaultHtml).not.toContain('/fonts/spectral-500-latin-normal.woff2');
    expect((await app.request('/fonts/spectral-latin-500-normal.woff2')).status).toBe(200);
    expect(homeDefault.headers.get('accept-ch')).toContain('Sec-CH-Prefers-Color-Scheme');
    expect(homeDefault.headers.get('vary')).toContain('Accept-Language');

    const homeRuHeader = await app.request('/', {
      headers: { 'accept-language': 'ru-RU,ru;q=0.9,en;q=0.8' },
    });
    expect(await homeRuHeader.text()).toContain('lang="ru"');

    const homeDeHeader = await app.request('/', {
      headers: { 'accept-language': 'de-DE,fr;q=0.8' },
    });
    expect(await homeDeHeader.text()).toContain('lang="en"');

    const homeQPref = await app.request('/', {
      headers: { 'accept-language': 'en-US;q=0.5,ru;q=0.9' },
    });
    expect(await homeQPref.text()).toContain('lang="ru"');

    const homeChLight = await app.request('/', {
      headers: { 'sec-ch-prefers-color-scheme': 'light' },
    });
    expect(await homeChLight.text()).toContain('data-theme="light"');

    const contactsWithState = await app.request('/contacts?sent=1');
    const contactsHtml = await contactsWithState.text();
    expect(contactsHtml).toContain('href="/contacts?sent=1" data-lang-switch="ru"');

    const favicon = readFileSync(join(import.meta.dir, '..', 'public/img/favicon.svg'), 'utf8');
    expect(favicon).toContain('#111111');
    expect(favicon).toContain('#F5F5F5');
    expect(favicon).toContain('prefers-color-scheme:light');
    expect(favicon.toLowerCase()).not.toContain('#72a6d8');
    expect(favicon.toLowerCase()).not.toContain('#e08462');
    expect(favicon.toLowerCase()).not.toContain('#0b5a4c');

    const js = await app.request('/js/app.js');
    expect(js.status).toBe(200);
    const jsText = await js.text();
    expect(jsText).not.toContain('is-lang-loading');
    expect(jsText).toContain('history.replaceState');
    expect(jsText).toContain('X-Prefetch');
    expect(jsText).toContain('data-portfolio-link');
    for (const stateField of [
      'scrollX',
      'scrollY',
      'menuOpen',
      'activePriceTab',
      'faqStates',
      'forms',
      'focusedLang',
      'focusedTheme',
      'focusedColor',
    ]) {
      expect(jsText).toContain(stateField);
    }

    const ruBundle = await app.request('/js/i18n/ru.js');
    expect(ruBundle.status).toBe(200);
    expect(await ruBundle.text()).toContain('window.__I18N__');

    const enBundle = await app.request('/js/i18n/en.js');
    expect(enBundle.status).toBe(200);
    const enText = await enBundle.text();
    expect(enText).toContain('Consent to data processing is required');

    expect((await app.request('/js/i18n/de.js')).status).toBe(404);

    const image = await app.request('/img/lawyers/dmitry-sokolov.jpg');
    expect(image.status).toBe(200);
  });

  test('protected account redirects guests to login', async () => {
    const response = await app.request('/account');
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('/login?next=/account');
  });
});

describe('authentication', () => {
  const email = 'client@example.com';
  const password = 'supersecret123';

  test('registration validates input in RU and EN', async () => {
    const mismatch = await postForm('/register', {
      name: 'Анна',
      email: 'bad-email',
      phone: '',
      password: 'short',
      password_confirm: 'different',
      consent: 'on',
    });
    expect(mismatch.status).toBe(400);

    const noConsentRu = await postForm(
      '/register',
      {
        name: 'Анна',
        email: 'no-consent@example.com',
        phone: '',
        password: 'password123',
        password_confirm: 'password123',
      },
      { cookie: 'lang=ru' },
    );
    expect(noConsentRu.status).toBe(400);
    expect(await noConsentRu.text()).toContain('Нужно согласие');

    const noConsentEn = await postForm(
      '/register',
      {
        name: 'Anna',
        email: 'no-consent@example.com',
        phone: '',
        password: 'password123',
        password_confirm: 'password123',
      },
      { cookie: 'lang=en' },
    );
    expect(noConsentEn.status).toBe(400);
    expect(await noConsentEn.text()).toContain('Consent to data processing is required');
  });

  test('register, access account (RU & EN), logout', async () => {
    const response = await postForm('/register', {
      name: 'Анна Смирнова',
      email: 'Client@Example.com',
      phone: '+7 999 123-45-67',
      password,
      password_confirm: password,
      consent: 'on',
    });
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('/account');
    expect(response.headers.get('set-cookie')).toContain('HttpOnly');
    expect(response.headers.get('set-cookie')).toContain('SameSite=Lax');
    const cookie = sessionCookie(response);
    expect(cookie).toStartWith('session=');

    const accountRu = await app.request('/account', { headers: { cookie: `${cookie}; lang=ru` } });
    expect(accountRu.status).toBe(200);
    const htmlRu = await accountRu.text();
    expect(htmlRu).toContain('Здравствуйте, Анна');
    expect(htmlRu).toContain('client@example.com');
    expect(htmlRu).toContain('Обращений пока нет');

    const accountEn = await app.request('/account', { headers: { cookie: `${cookie}; lang=en` } });
    expect(accountEn.status).toBe(200);
    const htmlEn = await accountEn.text();
    expect(htmlEn).toContain('No inquiries yet');
    expect(htmlEn).toContain('My inquiries');

    const logout = await postForm('/logout', {}, { cookie });
    expect(logout.status).toBe(303);
    expect(logout.headers.get('location')).toBe('/');

    const afterLogout = await app.request('/account', { headers: { cookie } });
    expect(afterLogout.status).toBe(303);
  });

  test('duplicate email is rejected case-insensitively', async () => {
    const response = await postForm(
      '/register',
      {
        name: 'Другой Клиент',
        email,
        phone: '',
        password: 'password123',
        password_confirm: 'password123',
        consent: 'on',
      },
      { cookie: 'lang=ru' },
    );
    expect(response.status).toBe(400);
    expect(await response.text()).toContain('уже зарегистрирован');
  });

  test('login rejects wrong password and accepts valid credentials', async () => {
    const wrong = await postForm(
      '/login',
      { email, password: 'wrong-password' },
      { cookie: 'lang=ru' },
    );
    expect(wrong.status).toBe(400);
    expect(await wrong.text()).toContain('Неверный e-mail или пароль');

    const valid = await postForm('/login', { email, password });
    expect(valid.status).toBe(303);
    expect(valid.headers.get('location')).toBe('/account');
    const cookie = sessionCookie(valid);
    expect(cookie).not.toBe('session=');

    const account = await app.request('/account', { headers: { cookie } });
    expect(account.status).toBe(200);
  });

  test('login redirects only to local paths', async () => {
    const response = await postForm('/login', {
      email,
      password,
      next: 'https://evil.example/',
    });
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('/account');
  });

  test('cross-origin POST requests are blocked', async () => {
    const response = await postForm(
      '/login',
      { email, password: 'whatever' },
      { Origin: 'https://evil.example' },
    );
    expect(response.status).toBe(403);
  });

  test('repeated failed logins are rate limited', async () => {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const response = await postForm(
        '/login',
        { email: 'unknown@example.com', password: 'wrong' },
        { 'x-forwarded-for': '203.0.113.55' },
      );
      expect(response.status).toBe(400);
    }
    const limited = await postForm(
      '/login',
      { email: 'unknown@example.com', password: 'wrong' },
      { 'x-forwarded-for': '203.0.113.55' },
    );
    expect(limited.status).toBe(429);
  });
});

describe('consultation and support requests', () => {
  test('JSON consultation request is validated and stored', async () => {
    const invalid = await app.request('/consult', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: 'И', phone: '1', comment: 'мало', consent: '' }),
    });
    expect(invalid.status).toBe(400);

    const login = await postForm('/login', {
      email: 'client@example.com',
      password: 'supersecret123',
    });
    const cookie = sessionCookie(login);
    const valid = await app.request('/consult', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', cookie },
      body: JSON.stringify({
        name: 'Анна Смирнова',
        phone: '+7 999 123-45-67',
        comment: 'Работодатель задерживает зарплату уже второй месяц, нужна помощь.',
        consent: 'on',
      }),
    });
    expect(valid.status).toBe(200);
    const payload = (await valid.json()) as { ok: boolean; message: string };
    expect(payload.ok).toBe(true);

    const account = await app.request('/account', { headers: { cookie } });
    expect(await account.text()).toContain('задерживает зарплату уже второй месяц');
  });

  test('form fallback redirects with success flag', async () => {
    const response = await postForm('/consult', {
      name: 'Пётр',
      phone: '+7 999 000-11-22',
      comment: 'Нужна консультация по взысканию задолженности.',
      consent: 'on',
    });
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('/contacts?sent=1#consult');
  });

  test('support form validates on server', async () => {
    const invalid = await postForm('/support', { email: 'bad', message: 'x', consent: '' });
    expect(invalid.status).toBe(303);
    expect(invalid.headers.get('location')).toBe('/support?error=1#support-form');

    const valid = await postForm('/support', {
      email: 'user@example.com',
      message: 'Не получается войти в аккаунт после смены пароля.',
      consent: 'on',
    });
    expect(valid.status).toBe(303);
    expect(valid.headers.get('location')).toBe('/support?sent=1#support-form');
  });
});

describe('i18n JSON parity and content integrity', () => {
  test('ui.json has identical key structure in RU and EN', () => {
    const ruKeys = collectKeyPaths(getDict('ru'));
    const enKeys = collectKeyPaths(getDict('en'));
    expect(enKeys).toEqual(ruKeys);
  });

  test('services, prices, lawyers, reviews, faq, and legal stay aligned across RU and EN', () => {
    const ruServices = getServices('ru');
    const enServices = getServices('en');
    expect(enServices.map((s) => s.slug)).toEqual(ruServices.map((s) => s.slug));

    const ruPrices = getPrices('ru');
    const enPrices = getPrices('en');
    expect(enPrices.packages.map((p) => p.slug)).toEqual(ruPrices.packages.map((p) => p.slug));
    expect(enPrices.groups.map((g) => g.slug)).toEqual(ruPrices.groups.map((g) => g.slug));
    for (let i = 0; i < ruPrices.groups.length; i += 1) {
      expect(enPrices.groups[i]?.items.length).toBe(ruPrices.groups[i]?.items.length);
    }

    const ruLawyers = getLawyers('ru');
    const enLawyers = getLawyers('en');
    expect(enLawyers.map((l) => l.slug)).toEqual(ruLawyers.map((l) => l.slug));

    const ruReviews = getReviews('ru');
    const enReviews = getReviews('en');
    expect(enReviews.map((r) => r.id)).toEqual(ruReviews.map((r) => r.id));

    const ruFaq = getFaq('ru');
    const enFaq = getFaq('en');
    expect(enFaq.categories.length).toBe(ruFaq.categories.length);
    expect(enFaq.items.length).toBe(ruFaq.items.length);

    const ruLegal = getLegal('ru');
    const enLegal = getLegal('en');
    expect(collectKeyPaths(enLegal)).toEqual(collectKeyPaths(ruLegal));

    const serviceSlugs = new Set(ruServices.map((s) => s.slug));
    const lawyerSlugs = new Set(ruLawyers.map((l) => l.slug));
    for (const service of ruServices) {
      expect(ruPrices.groups.some((g) => g.slug === service.slug)).toBe(true);
      for (const slug of service.lawyerSlugs) {
        expect(lawyerSlugs.has(slug)).toBe(true);
      }
    }
    for (const review of ruReviews) {
      expect(serviceSlugs.has(review.serviceSlug)).toBe(true);
      if (review.lawyerSlug) expect(lawyerSlugs.has(review.lawyerSlug)).toBe(true);
    }
  });
});

describe('color themes, header controls, and portfolio links', () => {
  test('SSR sets data-color and palette-aware theme-color', async () => {
    const defaultResponse = await app.request('/');
    const defaultHtml = await defaultResponse.text();
    expect(defaultHtml).toContain('<html lang="en" data-theme="auto" data-color="blue">');
    expect(defaultHtml).toContain('<meta name="theme-color" content="#0e1114"/>');

    const greenDark = await app.request('/', { headers: { cookie: 'color=green' } });
    const greenDarkHtml = await greenDark.text();
    expect(greenDarkHtml).toContain('data-color="green"');
    expect(greenDarkHtml).toContain('<meta name="theme-color" content="#0e1410"/>');

    const orangeLight = await app.request('/', {
      headers: { cookie: 'color=orange; theme=light' },
    });
    const orangeLightHtml = await orangeLight.text();
    expect(orangeLightHtml).toContain('data-theme="light"');
    expect(orangeLightHtml).toContain('data-color="orange"');
    expect(orangeLightHtml).toContain('<meta name="theme-color" content="#f7f3ec"/>');

    const blueLight = await app.request('/', {
      headers: { cookie: 'color=blue; theme=light' },
    });
    expect(await blueLight.text()).toContain('<meta name="theme-color" content="#f2f3f5"/>');

    const greenLight = await app.request('/', {
      headers: { cookie: 'color=green; theme=light' },
    });
    expect(await greenLight.text()).toContain('<meta name="theme-color" content="#f2f5f1"/>');

    const invalid = await app.request('/', {
      headers: { cookie: 'color=purple; theme=light' },
    });
    const invalidHtml = await invalid.text();
    expect(invalidHtml).toContain('data-color="blue"');
    expect(invalidHtml).toContain('<meta name="theme-color" content="#f2f3f5"/>');
  });

  test('header renders language toggle, color cycle dot, and polarity dot', async () => {
    const enResponse = await app.request('/');
    const enHtml = await enResponse.text();
    expect(enHtml).toContain(
      'class="color-swatch lang-toggle" href="/" data-lang-switch="ru" aria-label="Language: Russian language" title="Russian language"',
    );
    expect(enHtml).toContain('<span class="lang-code">EN</span>');
    expect(enHtml).not.toContain('lang-switch__sep');
    expect(enHtml).not.toContain('class="color-switch"');
    expect(enHtml).toContain(
      'class="color-swatch color-cycle" data-color="blue" aria-label="Color theme: Green" title="Green"',
    );
    expect(enHtml).toContain(
      'class="color-swatch theme-toggle" data-theme-toggle="true" aria-label="Switch to light theme" title="Switch to light theme"',
    );
    expect(enHtml).toContain('<span class="color-dot theme-dot" aria-hidden="true"></span>');
    expect(enHtml).not.toContain('theme-toggle__sun');
    expect(enHtml).not.toContain('theme-toggle__moon');
    const langIndex = enHtml.indexOf('class="color-swatch lang-toggle"');
    const colorsIndex = enHtml.indexOf('class="color-swatch color-cycle"');
    const polarityIndex = enHtml.indexOf('data-theme-toggle');
    expect(langIndex).toBeGreaterThan(-1);
    expect(colorsIndex).toBeGreaterThan(langIndex);
    expect(polarityIndex).toBeGreaterThan(colorsIndex);

    const ruResponse = await app.request('/', { headers: { cookie: 'lang=ru; color=green' } });
    const ruHtml = await ruResponse.text();
    expect(ruHtml).toContain(
      'class="color-swatch lang-toggle" href="/" data-lang-switch="en" aria-label="Язык: Английский язык" title="Английский язык"',
    );
    expect(ruHtml).toContain('<span class="lang-code">RU</span>');
    expect(ruHtml).toContain(
      'class="color-swatch color-cycle" data-color="green" aria-label="Цветовая тема: Оранжевый" title="Оранжевый"',
    );
    expect(ruHtml).toContain('aria-label="Светлая тема" title="Светлая тема"');

    const lightResponse = await app.request('/', { headers: { cookie: 'theme=light' } });
    const lightHtml = await lightResponse.text();
    expect(lightHtml).toContain(
      'class="color-swatch theme-toggle" data-theme-toggle="true" aria-label="Switch to dark theme" title="Switch to dark theme"',
    );
  });

  test('portfolio links carry the active color hash and repo links stay unchanged', async () => {
    const home = await app.request('/', { headers: { cookie: 'color=green' } });
    const homeHtml = await home.text();
    expect(homeHtml).toContain(
      'href="https://vrosk-z.github.io/#green" data-portfolio-link="true" target="_blank" rel="noopener noreferrer"',
    );
    expect(homeHtml).toContain(
      'href="https://github.com/vrosk-z/argument-law-demo" target="_blank" rel="noopener noreferrer"',
    );

    const faq = await app.request('/faq', { headers: { cookie: 'color=orange' } });
    const faqHtml = await faq.text();
    expect(faqHtml).toContain(
      'href="https://vrosk-z.github.io/#orange" data-portfolio-link="true" target="_blank" rel="noopener noreferrer"',
    );
  });

  test('prefetch requests render the target locale without setting preference cookies', async () => {
    const prefetch = await app.request('/', {
      headers: { 'x-prefetch': '1', 'x-locale': 'ru', cookie: 'theme=light' },
    });
    expect(prefetch.status).toBe(200);
    const prefetchHtml = await prefetch.text();
    expect(prefetchHtml).toContain('lang="ru"');
    expect(prefetchHtml).toContain('data-theme="light"');
    expect(prefetch.headers.get('set-cookie')).toBeNull();
  });

  test('language and theme query parameters are ignored', async () => {
    const response = await app.request('/?lang=ru&theme=light');
    expect(response.status).toBe(200);
    expect(response.headers.get('set-cookie')).toBeNull();
    const html = await response.text();
    expect(html).toContain('<html lang="en" data-theme="auto" data-color="blue">');
  });

  test('contacts map blocks render with sharp corners', async () => {
    const response = await app.request('/contacts');
    const html = await response.text();
    const mapBlocks = [...html.matchAll(/<rect\b[^>]*class="map-block"[^>]*>/g)];
    expect(mapBlocks.length).toBe(3);
    for (const block of mapBlocks) {
      expect(block[0]).not.toMatch(/\brx=/);
    }
  });

  test('language links preserve existing query parameters', async () => {
    const response = await app.request('/contacts?sent=1', {
      headers: { cookie: 'lang=en' },
    });
    const html = await response.text();
    expect(html).toContain('href="/contacts?sent=1" data-lang-switch="ru"');
  });
});
