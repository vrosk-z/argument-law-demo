import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Child, FC } from 'hono/jsx';
import { mainNavLinks, site } from '../data/site';
import { getDict, getServices, type Lang, type Theme, type ThemePref } from '../i18n';
import type { PublicUser } from '../auth';
import {
  COLOR_THEMES,
  DEFAULT_COLOR_THEME,
  nextColorTheme,
  portfolioUrl,
  themeCanvas,
  type ColorTheme,
} from '../theme';
import { Icon } from './icons';
import { Logo } from './components';

function assetVersion(relPath: string): string {
  const bytes = readFileSync(resolve(process.cwd(), 'public', relPath));
  return createHash('sha256').update(bytes).digest('hex').slice(0, 8);
}

const CSS_VERSION = assetVersion('css/styles.css');
const JS_VERSION = assetVersion('js/app.js');

function hrefWithQuery(path: string, query: string): string {
  return query ? `${path}?${query}` : path;
}

interface LayoutProps {
  title: string;
  description?: string;
  path: string;
  user: PublicUser | null;
  lang?: Lang;
  theme?: ThemePref;
  color?: ColorTheme;
  query?: string;
  children: Child;
}

export const Layout: FC<LayoutProps> = ({
  title,
  description,
  path,
  user,
  lang = 'en',
  theme = 'auto',
  color = DEFAULT_COLOR_THEME,
  query = '',
  children,
}) => {
  const d = getDict(lang);
  const services = getServices(lang);
  const metaDescription = description ?? d.brand.description;
  const fullTitle =
    title === d.brand.titleSuffix || title === d.home.metaTitle
      ? title
      : `${title} | ${d.brand.titleSuffix}`;
  const year = new Date().getFullYear();
  const isActive = (href: string) => path === href || path.startsWith(`${href}/`);
  const effectiveTheme: Theme = theme === 'light' ? 'light' : 'dark';
  const fontSubset = lang === 'en' ? 'latin' : 'cyrillic';
  const themeColor = themeCanvas(color, effectiveTheme);
  const colorLabels: Record<ColorTheme, string> = {
    orange: d.nav.colorOrange,
    blue: d.nav.colorBlue,
    green: d.nav.colorGreen,
  };
  const nextColor = nextColorTheme(color);
  const switchThemeLabel = effectiveTheme === 'dark' ? d.nav.switchToLight : d.nav.switchToDark;

  return (
    <html lang={lang} data-theme={theme} data-color={color}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{fullTitle}</title>
        <meta name="description" content={metaDescription} />
        <meta name="theme-color" content={themeColor} />
        <link rel="icon" href="/img/favicon.svg" type="image/svg+xml" />
        <link
          rel="preload"
          href={`/fonts/golos-${fontSubset}.woff2`}
          as="font"
          type="font/woff2"
          crossorigin="anonymous"
        />
        <link
          rel="preload"
          href={`/fonts/spectral-${fontSubset}-500-normal.woff2`}
          as="font"
          type="font/woff2"
          crossorigin="anonymous"
        />
        <link rel="stylesheet" href={`/css/styles.css?v=${CSS_VERSION}`} />
        <script src={`/js/i18n/${lang}.js`} defer></script>
        <script src={`/js/app.js?v=${JS_VERSION}`} defer></script>
      </head>
      <body>
        <a class="skip-link" href="#main">
          {d.nav.skipToContent}
        </a>

        <div class="topbar">
          <div class="container topbar__inner">
            <span class="topbar__item">{d.brand.topbarNotice}</span>
            <span class="topbar__item topbar__item--address">{d.brand.addressShort}</span>
            <a class="topbar__item topbar__phone" href={site.phoneHref}>
              {site.phone}
            </a>
          </div>
        </div>

        <header class="site-header">
          <div class="container header__inner">
            <Logo lang={lang} />
            <nav class="main-nav" aria-label={d.nav.primaryAria}>
              {mainNavLinks.map((item) => (
                <a href={item.href} class={isActive(item.href) ? 'is-active' : undefined}>
                  {d.nav[item.key]}
                </a>
              ))}
            </nav>
            <div class="header__actions">
              <div class="header-controls">
                <nav class="lang-switch" aria-label={d.nav.languageAria}>
                  <a
                    class={`lang-switch__item${lang === 'en' ? ' is-active' : ''}`}
                    href={hrefWithQuery(path, query)}
                    data-lang-switch="en"
                    aria-label={d.nav.langEnAria}
                    aria-current={lang === 'en' ? 'true' : undefined}
                  >
                    EN
                  </a>
                  <a
                    class={`lang-switch__item${lang === 'ru' ? ' is-active' : ''}`}
                    href={hrefWithQuery(path, query)}
                    data-lang-switch="ru"
                    aria-label={d.nav.langRuAria}
                    aria-current={lang === 'ru' ? 'true' : undefined}
                  >
                    RU
                  </a>
                </nav>
                <div class="color-switch" role="group" aria-label={d.nav.colorTheme}>
                  {COLOR_THEMES.map((option) => (
                    <button
                      type="button"
                      class="color-swatch"
                      data-color={option}
                      aria-pressed={color === option ? 'true' : 'false'}
                      aria-label={`${d.nav.colorTheme}: ${colorLabels[option]}`}
                      title={colorLabels[option]}
                    >
                      <span class="color-dot" aria-hidden="true"></span>
                    </button>
                  ))}
                </div>
                <div class="appearance-controls">
                  <button
                    type="button"
                    class="color-swatch color-cycle"
                    data-color={color}
                    aria-label={`${d.nav.colorTheme}: ${colorLabels[nextColor]}`}
                    title={colorLabels[nextColor]}
                  >
                    <span class="color-dot" aria-hidden="true"></span>
                  </button>
                  <button
                    type="button"
                    class="color-swatch theme-toggle"
                    data-theme-toggle
                    aria-label={switchThemeLabel}
                    title={switchThemeLabel}
                  >
                    <span class="color-dot theme-dot" aria-hidden="true"></span>
                  </button>
                </div>
              </div>
              {user ? (
                <a class="header__login" href="/account">
                  {d.nav.account}
                </a>
              ) : (
                <a class="header__login" href="/login">
                  {d.nav.signIn}
                </a>
              )}
              <a class="btn btn--primary btn--sm header__cta" href="/#consult">
                {d.nav.consult}
              </a>
              <button
                class="menu-toggle"
                type="button"
                data-menu-toggle
                aria-controls="mobile-menu"
                aria-expanded="false"
                aria-label={d.nav.openMenu}
              >
                <Icon name="menu" size={22} class="menu-toggle__open" />
                <Icon name="close" size={22} class="menu-toggle__close" />
              </button>
            </div>
          </div>

          <div class="mobile-menu" id="mobile-menu" data-mobile-menu hidden>
            <nav class="container mobile-menu__nav" aria-label={d.nav.mobileAria}>
              {mainNavLinks.map((item) => (
                <a href={item.href} class={isActive(item.href) ? 'is-active' : undefined}>
                  {d.nav[item.key]}
                </a>
              ))}
              <a href="/contacts" class={isActive('/contacts') ? 'is-active' : undefined}>
                {d.nav.contacts}
              </a>
              {user ? (
                <a href="/account" class={isActive('/account') ? 'is-active' : undefined}>
                  {d.nav.accountFull}
                </a>
              ) : (
                <>
                  <a href="/login" class={isActive('/login') ? 'is-active' : undefined}>
                    {d.nav.signIn}
                  </a>
                  <a href="/register" class={isActive('/register') ? 'is-active' : undefined}>
                    {d.nav.register}
                  </a>
                </>
              )}
              <div class="mobile-menu__contacts">
                <a class="btn btn--primary btn--block" href={site.phoneHref}>
                  {d.nav.call}
                </a>
                <a class="btn btn--secondary btn--block" href="/#consult">
                  {d.nav.getConsult}
                </a>
              </div>
            </nav>
          </div>
        </header>

        <main id="main">{children}</main>

        <footer class="site-footer">
          <div class="container footer__grid">
            <div class="footer__brand">
              <Logo lang={lang} />
              <p class="footer__about">{d.footer.about}</p>
            </div>
            <div class="footer__col">
              <h3>{d.footer.servicesHeading}</h3>
              <ul>
                {services.slice(0, 5).map((service) => (
                  <li>
                    <a href={`/services/${service.slug}`}>{service.shortTitle}</a>
                  </li>
                ))}
                <li>
                  <a href="/services">{d.footer.allServices}</a>
                </li>
              </ul>
            </div>
            <div class="footer__col">
              <h3>{d.footer.companyHeading}</h3>
              <ul>
                <li>
                  <a href="/about">{d.nav.about}</a>
                </li>
                <li>
                  <a href="/lawyers">{d.footer.ourLawyers}</a>
                </li>
                <li>
                  <a href="/prices">{d.nav.prices}</a>
                </li>
                <li>
                  <a href="/reviews">{d.nav.reviews}</a>
                </li>
                <li>
                  <a href="/faq">{d.footer.faq}</a>
                </li>
                <li>
                  <a href="/contacts">{d.nav.contacts}</a>
                </li>
              </ul>
            </div>
            <div class="footer__col footer__col--contacts">
              <h3>{d.footer.contactsHeading}</h3>
              <ul class="footer__contacts">
                <li>
                  <a href={site.phoneHref}>{site.phone}</a>
                </li>
                <li>
                  <a href={site.emailHref}>{site.email}</a>
                </li>
                <li>
                  <span>{d.brand.address}</span>
                </li>
              </ul>
              <div class="footer__legal">
                <a href="/privacy">{d.footer.privacy}</a>
                <a href="/offer">{d.footer.offer}</a>
              </div>
            </div>
          </div>
          <div class="footer__bottom">
            <div class="container footer__bottom-inner">
              <span>
                © {year} {d.footer.copyright}
              </span>
              <div class="footer__meta">
                <a
                  href={portfolioUrl(color)}
                  data-portfolio-link
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {lang === 'en' ? 'Portfolio' : 'Портфолио'}
                </a>
                <a
                  href="https://github.com/vrosk-z/argument-law-demo"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
                <a href="https://t.me/vrosk" target="_blank" rel="noopener noreferrer">
                  Telegram
                </a>
                <span class="footer__disclaimer">{d.footer.disclaimer}</span>
              </div>
            </div>
          </div>
        </footer>

        <div class="mobile-bar" aria-label={d.nav.quickActionsAria}>
          <a href={site.phoneHref} class="mobile-bar__item">
            {d.nav.call}
          </a>
          <a href="/contacts#consult" class="mobile-bar__item mobile-bar__item--primary">
            {d.nav.consult}
          </a>
          <a href={user ? '/account' : '/login'} class="mobile-bar__item">
            {user ? d.nav.account : d.nav.signIn}
          </a>
        </div>
      </body>
    </html>
  );
};
