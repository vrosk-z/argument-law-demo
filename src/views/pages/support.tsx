import type { FC } from 'hono/jsx';
import { site } from '../../data/site';
import { getDict, type Lang } from '../../i18n';
import { PageHero } from '../components';

interface SupportPageProps {
  lang: Lang;
  sent?: boolean;
  error?: string | null;
}

export const SupportPage: FC<SupportPageProps> = ({ lang, sent = false, error = null }) => {
  const d = getDict(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={d.supportPage.heroTitle}
        text={d.supportPage.heroText}
        crumbs={[{ href: '/', label: d.nav.home }, { label: d.nav.support }]}
      />

      <section class="section">
        <div class="container faq-page">
          <aside class="faq-page__aside">
            <div class="sidebar-card">
              <p class="sidebar-card__title">{d.supportPage.asideTitle}</p>
              <p class="sidebar-card__note">{d.supportPage.asideText}</p>
              <a class="sidebar-card__phone" href={site.supportEmailHref}>
                {site.supportEmail}
              </a>
              <a class="btn btn--primary btn--block" href="#support-form">
                {d.supportPage.writeBtn}
              </a>
              <a class="btn btn--secondary btn--block" href="/login">
                {d.supportPage.loginBtn}
              </a>
            </div>
            <div class="sidebar-card sidebar-card--links">
              <p class="sidebar-card__title">{d.supportPage.sectionsTitle}</p>
              <ul>
                {d.supportPage.sections.map((section) => (
                  <li>
                    <a href={`#${section.id}`}>{section.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div class="faq-page__main">
            <section class="detail-block" id="login-help">
              <h2 class="detail-heading">{d.supportPage.loginHelpTitle}</h2>
              <p class="section-text">{d.supportPage.loginHelpText}</p>
            </section>

            <section class="detail-block" id="forgot-password">
              <h2 class="detail-heading">{d.supportPage.forgotTitle}</h2>
              <p class="section-text">
                {d.supportPage.forgotTextBefore}
                <a class="text-link" href={site.supportEmailHref}>
                  {site.supportEmail}
                </a>
                {d.supportPage.forgotTextAfter}
              </p>
            </section>

            <section class="detail-block" id="register-help">
              <h2 class="detail-heading">{d.supportPage.registerHelpTitle}</h2>
              <p class="section-text">{d.supportPage.registerHelpText}</p>
              <p class="section-text">
                <a class="text-link" href="/register">
                  {d.supportPage.registerLink}
                </a>
              </p>
            </section>

            <section class="detail-block" id="site-error">
              <h2 class="detail-heading">{d.supportPage.siteErrorTitle}</h2>
              <p class="section-text">{d.supportPage.siteErrorText}</p>
            </section>

            <section class="detail-block" id="support-form">
              <h2 class="detail-heading">{d.supportPage.formTitle}</h2>
              {sent ? (
                <div class="alert alert--success" role="status">
                  <div>
                    <strong>{d.supportPage.sentTitle}</strong>
                    <p>{d.supportPage.sentText}</p>
                  </div>
                </div>
              ) : null}
              {error ? (
                <div class="alert alert--error" role="alert">
                  <div>
                    <strong>{d.supportPage.errorTitle}</strong>
                    <p>{error}</p>
                  </div>
                </div>
              ) : null}
              <form class="consult-form" action="/support" method="post" data-validate novalidate>
                <label class="field">
                  <span>{d.forms.emailLabel}</span>
                  <input
                    type="email"
                    name="email"
                    autocomplete="email"
                    placeholder={d.forms.emailPlaceholder}
                    required
                    maxlength={254}
                  />
                </label>
                <label class="field">
                  <span>{d.forms.messageLabel}</span>
                  <textarea
                    name="message"
                    rows={5}
                    placeholder={d.forms.messagePlaceholder}
                    required
                    minlength={10}
                    maxlength={2000}
                  ></textarea>
                </label>
                <div class="checkbox-group">
                  <label class="checkbox">
                    <input type="checkbox" name="consent" value="on" required />
                    <span class="checkbox__box" aria-hidden="true"></span>
                    <span class="checkbox__label">
                      {d.forms.consentPrefix}
                      <a href="/privacy">{d.forms.consentPrivacyLink}</a>
                    </span>
                  </label>
                </div>
                <button type="submit" class="btn btn--primary">
                  {d.forms.submitSupport}
                </button>
                <p class="form-status" data-form-status role="status" aria-live="polite"></p>
              </form>
            </section>
          </div>
        </div>
      </section>
    </>
  );
};
