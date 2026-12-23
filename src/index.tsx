import type { Context } from 'hono';
import { Hono } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { serveStatic } from 'hono/serve-static';
import type { Child } from 'hono/jsx';
import { join } from 'node:path';
import { z } from 'zod';
import { AuthError, createAuth, type PublicUser } from './auth';
import { openDatabase, resolveDatabasePath } from './db';
import {
  getClientStrings,
  getDict,
  getLawyer,
  getLawyersByService,
  getLegal,
  getPriceGroup,
  getReviews,
  getService,
  type Lang,
  type Theme,
  type ThemePref,
} from './i18n';
import { DEFAULT_COLOR_THEME, isColorTheme, type ColorTheme } from './theme';
import { Layout } from './views/layout';
import { HomePage } from './views/pages/home';
import { ServicesPage } from './views/pages/services';
import { ServiceDetailPage } from './views/pages/service-detail';
import { PricesPage } from './views/pages/prices';
import { LawyersPage } from './views/pages/lawyers';
import { LawyerDetailPage } from './views/pages/lawyer-detail';
import { AboutPage } from './views/pages/about';
import { ReviewsPage } from './views/pages/reviews';
import { FaqPage } from './views/pages/faq';
import { ContactsPage } from './views/pages/contacts';
import { SupportPage } from './views/pages/support';
import { OfferPage, PrivacyPage } from './views/pages/legal';
import { LoginPage, RegisterPage } from './views/pages/auth';
import { AccountPage, type ConsultRequestRow } from './views/pages/account';
import { NotFoundPage } from './views/pages/not-found';

export type { Lang, Theme, ThemePref };

type AppVariables = {
  user: PublicUser | null;
  lang: Lang;
  theme: ThemePref;
  color: ColorTheme;
  extraQuery: string;
};

type AppEnv = {
  Variables: AppVariables;
};

const SESSION_COOKIE = 'session';

function buildSchemas(lang: Lang) {
  const v = getDict(lang).validation;
  const emailField = z
    .string()
    .trim()
    .toLowerCase()
    .max(254, v.emailMax)
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, v.emailInvalid);

  return {
    registerSchema: z
      .object({
        name: z.string().trim().min(2, v.nameMin).max(80, v.nameMax),
        email: emailField,
        phone: z
          .string()
          .trim()
          .max(20, v.phoneMax)
          .refine((value) => value === '' || /^[+\d][\d\s()-]{9,19}$/.test(value), v.phoneInvalid),
        password: z.string().min(8, v.passwordMin).max(128, v.passwordMax),
        password_confirm: z.string(),
        consent: z.string().refine((value) => value === 'on', v.consentRequired),
      })
      .refine((data) => data.password === data.password_confirm, {
        message: v.passwordsMismatch,
        path: ['password_confirm'],
      }),
    loginSchema: z.object({
      email: emailField,
      password: z.string().min(1, v.passwordRequired).max(128, v.passwordMax),
    }),
    supportSchema: z.object({
      email: emailField,
      message: z.string().trim().min(10, v.messageMin).max(2000, v.messageMax),
      consent: z.string().refine((value) => value === 'on', v.consentRequired),
    }),
    consultSchema: z.object({
      name: z.string().trim().min(2, v.nameMin).max(80, v.nameMax),
      phone: z
        .string()
        .trim()
        .regex(/^[+\d][\d\s()-]{9,19}$/, v.phoneInvalid),
      comment: z.string().trim().min(10, v.commentMin).max(2000, v.messageMax),
      consent: z.string().refine((value) => value === 'on', v.consentRequired),
    }),
  };
}

function field(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  return typeof value === 'string' ? value : '';
}

function firstError(lang: Lang, error: z.ZodError): string {
  return error.issues[0]?.message ?? getDict(lang).validation.checkFields;
}

function safeNext(next: string): string {
  if (!next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return '/account';
  return next;
}

function localizeAuthError(lang: Lang, error: AuthError): string {
  const v = getDict(lang).validation;
  return error.code === 'EMAIL_TAKEN' ? v.emailTaken : v.invalidCredentials;
}

function clientKey(c: { req: { header: (name: string) => string | undefined } }): string {
  return (
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
    c.req.header('x-real-ip') ??
    c.req.header('cf-connecting-ip') ??
    'local'
  );
}

const clientStringsMap: Record<Lang, ReturnType<typeof getClientStrings>> = {
  ru: getClientStrings('ru'),
  en: getClientStrings('en'),
};

const clientBundles: Record<Lang, string> = {
  ru: `window.__I18N__ = ${JSON.stringify(clientStringsMap.ru)};\n`,
  en: `window.__I18N__ = ${JSON.stringify(clientStringsMap.en)};\n`,
};

export interface AppOptions {
  dbPath?: string;
}

function parseAcceptLanguage(header: string | undefined): Lang {
  if (!header) return 'en';
  let bestLang: Lang = 'en';
  let bestQ = -1;
  let found = false;
  for (const part of header.split(',')) {
    const [rawTag, ...params] = part.trim().split(';');
    const tag = (rawTag ?? '').trim().toLowerCase();
    if (!tag) continue;
    let q = 1;
    for (const p of params) {
      const m = /^q\s*=\s*([0-9.]+)$/i.exec(p.trim());
      if (m) {
        const parsed = Number(m[1]);
        if (Number.isFinite(parsed)) q = parsed;
      }
    }
    if (q <= 0) continue;
    const candidate: Lang | null =
      tag === 'ru' || tag.startsWith('ru-')
        ? 'ru'
        : tag === 'en' || tag.startsWith('en-')
          ? 'en'
          : null;
    if (candidate && (!found || q > bestQ)) {
      bestLang = candidate;
      bestQ = q;
      found = true;
    }
  }
  return bestLang;
}

function buildExtraQuery(urlStr: string): string {
  const url = new URL(urlStr);
  url.searchParams.delete('lang');
  url.searchParams.delete('theme');
  return url.searchParams.toString();
}

export function createApp(options: AppOptions = {}) {
  const db = openDatabase(options.dbPath ?? resolveDatabasePath());
  const auth = createAuth(db);

  const insertConsult = db.query<null, [number | null, string, string, string]>(
    'INSERT INTO consult_requests (user_id, name, phone, comment) VALUES (?, ?, ?, ?)',
  );
  const insertSupport = db.query<null, [string, string]>(
    'INSERT INTO support_requests (email, message) VALUES (?, ?)',
  );
  const selectUserRequests = db.query<ConsultRequestRow, [number]>(
    `SELECT id, name, phone, comment, created_at AS createdAt
     FROM consult_requests WHERE user_id = ? ORDER BY id DESC LIMIT 20`,
  );

  const app = new Hono<AppEnv>();

  const loginAttempts = new Map<string, { count: number; resetAt: number }>();
  const MAX_ATTEMPTS = 10;
  const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;

  function isRateLimited(key: string): boolean {
    const entry = loginAttempts.get(key);
    if (!entry) return false;
    if (entry.resetAt <= Date.now()) {
      loginAttempts.delete(key);
      return false;
    }
    return entry.count >= MAX_ATTEMPTS;
  }

  function recordAttempt(key: string): void {
    const now = Date.now();
    const entry = loginAttempts.get(key);
    if (!entry || entry.resetAt <= now) {
      loginAttempts.set(key, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
      return;
    }
    entry.count += 1;
  }

  app.use('*', async (c, next) => {
    await next();
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('X-Frame-Options', 'DENY');
    c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    c.header(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'",
    );
  });

  app.use('*', async (c, next) => {
    if (c.req.method === 'POST') {
      const origin = c.req.header('origin');
      const fetchSite = c.req.header('sec-fetch-site');
      if (fetchSite === 'cross-site') {
        return c.text('Forbidden', 403);
      }
      if (origin) {
        let originHost = '';
        try {
          originHost = new URL(origin).host;
        } catch {
          return c.text('Forbidden', 403);
        }
        const host =
          c.req.header('x-forwarded-host') ?? c.req.header('host') ?? new URL(c.req.url).host;
        if (originHost !== host) {
          return c.text('Forbidden', 403);
        }
      }
    }
    await next();
  });

  app.use('*', async (c, next) => {
    const token = getCookie(c, SESSION_COOKIE);
    c.set('user', token ? auth.findUserBySessionToken(token) : null);

    const isPrefetch = c.req.header('x-prefetch') === '1';
    const qLang = c.req.query('lang');
    const cLang = getCookie(c, 'lang');
    const lang: Lang =
      qLang === 'en' || qLang === 'ru'
        ? qLang
        : cLang === 'en' || cLang === 'ru'
          ? cLang
          : parseAcceptLanguage(c.req.header('accept-language'));
    if ((qLang === 'en' || qLang === 'ru') && !isPrefetch) {
      setCookie(c, 'lang', qLang, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'Lax' });
    }
    c.set('lang', lang);

    const qTheme = c.req.query('theme');
    const cTheme = getCookie(c, 'theme');
    const chTheme = (c.req.header('sec-ch-prefers-color-scheme') ?? '').trim().toLowerCase();
    const theme: ThemePref =
      qTheme === 'dark' || qTheme === 'light'
        ? qTheme
        : cTheme === 'dark' || cTheme === 'light'
          ? cTheme
          : chTheme === 'light' || chTheme === 'dark'
            ? chTheme
            : 'auto';
    if ((qTheme === 'dark' || qTheme === 'light') && !isPrefetch) {
      setCookie(c, 'theme', qTheme, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'Lax' });
    }
    c.set('theme', theme);

    const storedColor = getCookie(c, 'color');
    c.set('color', isColorTheme(storedColor) ? storedColor : DEFAULT_COLOR_THEME);
    c.set('extraQuery', buildExtraQuery(c.req.url));

    await next();
  });

  app.get('/i18n/:file', (c) => {
    const file = c.req.param('file');
    if (file !== 'ru.json' && file !== 'en.json') return c.notFound();
    const lang: Lang = file === 'en.json' ? 'en' : 'ru';
    return c.json(clientStringsMap[lang], 200, {
      'Cache-Control': 'public, max-age=3600',
    });
  });

  app.get('/js/i18n/:file', (c) => {
    const file = c.req.param('file');
    if (file !== 'ru.js' && file !== 'en.js') return c.notFound();
    const lang: Lang = file === 'en.js' ? 'en' : 'ru';
    return c.body(clientBundles[lang], 200, {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    });
  });

  const publicRoot = join(import.meta.dir, '..', 'public');
  const staticFiles = serveStatic({
    root: publicRoot,
    join,
    getContent: async (path) => {
      const file = Bun.file(path);
      return (await file.exists()) ? file : null;
    },
    onFound: (_path, c) => {
      c.header('Cache-Control', 'public, max-age=86400');
    },
  });
  app.use('/css/*', staticFiles);
  app.use('/js/*', staticFiles);
  app.use('/img/*', staticFiles);
  app.use('/fonts/*', staticFiles);

  const render = (
    c: Context<AppEnv>,
    title: string,
    path: string,
    page: Child,
    description?: string,
    status: 200 | 400 | 404 | 429 = 200,
  ) => {
    c.header('Accept-CH', 'Sec-CH-Prefers-Color-Scheme');
    c.header('Vary', 'Cookie, Accept-Language, Sec-CH-Prefers-Color-Scheme');
    return c.html(
      <Layout
        title={title}
        path={path}
        user={c.get('user') ?? null}
        description={description}
        lang={c.get('lang') ?? 'en'}
        theme={c.get('theme') ?? 'auto'}
        color={c.get('color') ?? DEFAULT_COLOR_THEME}
        query={c.get('extraQuery') ?? ''}
      >
        {page}
      </Layout>,
      status,
    );
  };

  app.get('/', (c) => {
    const lang = c.get('lang');
    const d = getDict(lang);
    return render(c, d.home.metaTitle, '/', <HomePage lang={lang} />, d.home.metaDescription);
  });

  app.get('/services', (c) => {
    const lang = c.get('lang');
    const d = getDict(lang);
    return render(
      c,
      d.servicesPage.metaTitle,
      '/services',
      <ServicesPage lang={lang} />,
      d.servicesPage.metaDescription,
    );
  });

  app.get('/services/:slug', (c) => {
    const lang = c.get('lang');
    const service = getService(lang, c.req.param('slug'));
    if (!service) return c.notFound();
    const group = getPriceGroup(lang, service.slug);
    if (!group) throw new Error(`Price group missing for service ${service.slug}`);
    const lawyerList = getLawyersByService(lang, service.slug);
    return render(
      c,
      service.title,
      `/services/${service.slug}`,
      <ServiceDetailPage lang={lang} service={service} group={group} lawyerList={lawyerList} />,
      `${service.title}: ${service.tagline}. ${service.summary}`,
    );
  });

  app.get('/prices', (c) => {
    const lang = c.get('lang');
    const d = getDict(lang);
    return render(
      c,
      d.pricesPage.metaTitle,
      '/prices',
      <PricesPage lang={lang} />,
      d.pricesPage.metaDescription,
    );
  });

  app.get('/lawyers', (c) => {
    const lang = c.get('lang');
    const d = getDict(lang);
    return render(
      c,
      d.lawyersPage.metaTitle,
      '/lawyers',
      <LawyersPage lang={lang} />,
      d.lawyersPage.metaDescription,
    );
  });

  app.get('/lawyers/:slug', (c) => {
    const lang = c.get('lang');
    const lawyer = getLawyer(lang, c.req.param('slug'));
    if (!lawyer) return c.notFound();
    const lawyerServices = lawyer.serviceSlugs
      .map((slug) => getService(lang, slug))
      .filter((service): service is NonNullable<typeof service> => Boolean(service));
    const lawyerReviews = getReviews(lang).filter((review) => review.lawyerSlug === lawyer.slug);
    return render(
      c,
      lawyer.name,
      `/lawyers/${lawyer.slug}`,
      <LawyerDetailPage
        lang={lang}
        lawyer={lawyer}
        lawyerServices={lawyerServices}
        lawyerReviews={lawyerReviews}
      />,
      `${lawyer.name}: ${lawyer.role}. ${lawyer.specializations.join(', ')}.`,
    );
  });

  app.get('/about', (c) => {
    const lang = c.get('lang');
    const d = getDict(lang);
    return render(
      c,
      d.aboutPage.metaTitle,
      '/about',
      <AboutPage lang={lang} />,
      d.aboutPage.metaDescription,
    );
  });

  app.get('/reviews', (c) => {
    const lang = c.get('lang');
    const d = getDict(lang);
    return render(
      c,
      d.reviewsPage.metaTitle,
      '/reviews',
      <ReviewsPage lang={lang} />,
      d.reviewsPage.metaDescription,
    );
  });

  app.get('/faq', (c) => {
    const lang = c.get('lang');
    const d = getDict(lang);
    return render(
      c,
      d.faqPage.metaTitle,
      '/faq',
      <FaqPage lang={lang} color={c.get('color') ?? DEFAULT_COLOR_THEME} />,
      d.faqPage.metaDescription,
    );
  });

  app.get('/contacts', (c) => {
    const lang = c.get('lang');
    const d = getDict(lang);
    const sent = c.req.query('sent') === '1';
    const hasError = c.req.query('error') === '1';
    return render(
      c,
      d.contactsPage.metaTitle,
      '/contacts',
      <ContactsPage lang={lang} sent={sent} error={hasError ? d.validation.contactsError : null} />,
      d.contactsPage.metaDescription,
    );
  });

  app.get('/support', (c) => {
    const lang = c.get('lang');
    const d = getDict(lang);
    const sent = c.req.query('sent') === '1';
    const hasError = c.req.query('error') === '1';
    return render(
      c,
      d.supportPage.metaTitle,
      '/support',
      <SupportPage lang={lang} sent={sent} error={hasError ? d.validation.supportError : null} />,
      d.supportPage.metaDescription,
    );
  });

  app.post('/support', async (c) => {
    const lang = c.get('lang');
    const body = await c.req.parseBody();
    const values = {
      email: field(body, 'email'),
      message: field(body, 'message'),
      consent: field(body, 'consent'),
    };
    const parsed = buildSchemas(lang).supportSchema.safeParse(values);
    if (!parsed.success) {
      return c.redirect('/support?error=1#support-form', 303);
    }
    insertSupport.run(parsed.data.email, parsed.data.message);
    return c.redirect('/support?sent=1#support-form', 303);
  });

  app.get('/privacy', (c) => {
    const lang = c.get('lang');
    const doc = getLegal(lang).privacy;
    return render(c, doc.title, '/privacy', <PrivacyPage lang={lang} />, doc.metaDescription);
  });

  app.get('/offer', (c) => {
    const lang = c.get('lang');
    const doc = getLegal(lang).offer;
    return render(c, doc.title, '/offer', <OfferPage lang={lang} />, doc.metaDescription);
  });

  app.get('/login', (c) => {
    if (c.get('user')) return c.redirect('/account', 303);
    const lang = c.get('lang');
    const d = getDict(lang);
    const next = c.req.query('next') ?? '';
    return render(c, d.auth.loginMetaTitle, '/login', <LoginPage lang={lang} next={next} />);
  });

  app.get('/register', (c) => {
    if (c.get('user')) return c.redirect('/account', 303);
    const lang = c.get('lang');
    const d = getDict(lang);
    const next = c.req.query('next') ?? '';
    return render(
      c,
      d.auth.registerMetaTitle,
      '/register',
      <RegisterPage lang={lang} next={next} />,
    );
  });

  app.post('/register', async (c) => {
    const lang = c.get('lang');
    const d = getDict(lang);
    const body = await c.req.parseBody();
    const values = {
      name: field(body, 'name'),
      email: field(body, 'email'),
      phone: field(body, 'phone'),
      password: field(body, 'password'),
      password_confirm: field(body, 'password_confirm'),
      consent: field(body, 'consent'),
    };
    const next = safeNext(field(body, 'next') || '/account');
    const parsed = buildSchemas(lang).registerSchema.safeParse(values);
    if (!parsed.success) {
      return render(
        c,
        d.auth.registerMetaTitle,
        '/register',
        <RegisterPage
          lang={lang}
          error={firstError(lang, parsed.error)}
          name={values.name}
          email={values.email}
          phone={values.phone}
          next={next === '/account' ? '' : next}
        />,
        undefined,
        400,
      );
    }
    try {
      const user = await auth.register({
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        password: parsed.data.password,
      });
      const session = auth.createSession(user.id);
      setCookie(c, SESSION_COOKIE, session.token, {
        httpOnly: true,
        sameSite: 'Lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: session.maxAge,
      });
      return c.redirect(next, 303);
    } catch (error) {
      if (error instanceof AuthError) {
        return render(
          c,
          d.auth.registerMetaTitle,
          '/register',
          <RegisterPage
            lang={lang}
            error={localizeAuthError(lang, error)}
            name={values.name}
            email={values.email}
            phone={values.phone}
            next={next === '/account' ? '' : next}
          />,
          undefined,
          400,
        );
      }
      throw error;
    }
  });

  app.post('/login', async (c) => {
    const lang = c.get('lang');
    const d = getDict(lang);
    const body = await c.req.parseBody();
    const email = field(body, 'email');
    const password = field(body, 'password');
    const next = safeNext(field(body, 'next') || '/account');
    const limiterKey = `${clientKey(c)}:${email.trim().toLowerCase()}`;
    if (isRateLimited(limiterKey)) {
      return render(
        c,
        d.auth.loginMetaTitle,
        '/login',
        <LoginPage
          lang={lang}
          error={d.validation.rateLimited}
          email={email}
          next={next === '/account' ? '' : next}
        />,
        undefined,
        429,
      );
    }
    const parsed = buildSchemas(lang).loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      return render(
        c,
        d.auth.loginMetaTitle,
        '/login',
        <LoginPage
          lang={lang}
          error={firstError(lang, parsed.error)}
          email={email}
          next={next === '/account' ? '' : next}
        />,
        undefined,
        400,
      );
    }
    try {
      const user = await auth.login({ email: parsed.data.email, password: parsed.data.password });
      loginAttempts.delete(limiterKey);
      const session = auth.createSession(user.id);
      const remember = field(body, 'remember') === 'on';
      setCookie(c, SESSION_COOKIE, session.token, {
        httpOnly: true,
        sameSite: 'Lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        ...(remember ? { maxAge: session.maxAge } : {}),
      });
      return c.redirect(next, 303);
    } catch (error) {
      if (error instanceof AuthError) {
        recordAttempt(limiterKey);
        return render(
          c,
          d.auth.loginMetaTitle,
          '/login',
          <LoginPage
            lang={lang}
            error={localizeAuthError(lang, error)}
            email={parsed.data.email}
            next={next === '/account' ? '' : next}
          />,
          undefined,
          400,
        );
      }
      throw error;
    }
  });

  app.post('/logout', (c) => {
    const token = getCookie(c, SESSION_COOKIE);
    if (token) auth.deleteSession(token);
    deleteCookie(c, SESSION_COOKIE, { path: '/' });
    return c.redirect('/', 303);
  });

  app.get('/account', (c) => {
    const user = c.get('user');
    if (!user) return c.redirect('/login?next=/account', 303);
    const lang = c.get('lang');
    const d = getDict(lang);
    const requests = selectUserRequests.all(user.id);
    return render(
      c,
      d.account.metaTitle,
      '/account',
      <AccountPage lang={lang} user={user} requests={requests} />,
    );
  });

  app.post('/consult', async (c) => {
    const lang = c.get('lang');
    const d = getDict(lang);
    const wantsJson = (c.req.header('accept') ?? '').includes('application/json');
    const contentType = c.req.header('content-type') ?? '';
    let body: Record<string, unknown>;
    if (contentType.includes('application/json')) {
      try {
        const parsed = await c.req.json();
        body =
          parsed && typeof parsed === 'object' && !Array.isArray(parsed)
            ? (parsed as Record<string, unknown>)
            : {};
      } catch {
        if (wantsJson) return c.json({ ok: false, error: d.validation.invalidFormat }, 400);
        return c.redirect('/contacts?error=1#consult', 303);
      }
    } else {
      body = await c.req.parseBody();
    }
    const values = {
      name: field(body, 'name'),
      phone: field(body, 'phone'),
      comment: field(body, 'comment'),
      consent: field(body, 'consent'),
    };
    const parsed = buildSchemas(lang).consultSchema.safeParse(values);
    if (!parsed.success) {
      const message = firstError(lang, parsed.error);
      if (wantsJson) return c.json({ ok: false, error: message }, 400);
      return c.redirect('/contacts?error=1#consult', 303);
    }
    const user = c.get('user');
    insertConsult.run(user?.id ?? null, parsed.data.name, parsed.data.phone, parsed.data.comment);
    if (wantsJson) {
      return c.json({
        ok: true,
        message: d.validation.consultSuccess,
      });
    }
    return c.redirect('/contacts?sent=1#consult', 303);
  });

  app.notFound((c) => {
    const lang = c.get('lang') ?? 'ru';
    const d = getDict(lang);
    return render(
      c,
      d.notFound.metaTitle,
      c.req.path,
      <NotFoundPage lang={lang} />,
      undefined,
      404,
    );
  });

  app.onError((error, c) => {
    console.error(error);
    const lang = c.get('lang') ?? 'ru';
    return c.text(getDict(lang).validation.internalError, 500);
  });

  return app;
}

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 3000);
  const hostname = process.env.HOST ?? '127.0.0.1';
  const app = createApp();
  Bun.serve({ port, hostname, fetch: app.fetch });
  console.log(`Server is running on http://${hostname}:${port}`);
}
