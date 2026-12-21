import type { FC } from 'hono/jsx';
import { site } from '../../data/site';
import { getDict, tFormat, type Lang } from '../../i18n';
import { PageHero } from '../components';

interface ContactsPageProps {
  lang: Lang;
  sent?: boolean;
  error?: string | null;
}

export const ContactsPage: FC<ContactsPageProps> = ({ lang, sent = false, error = null }) => {
  const d = getDict(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={d.contactsPage.heroTitle}
        text={d.contactsPage.heroText}
        crumbs={[{ href: '/', label: d.nav.home }, { label: d.nav.contacts }]}
      />

      <section class="section">
        <div class="container">
          <div class="contact-cards">
            <a class="contact-card" href={site.phoneHref}>
              <span class="contact-card__label">{d.contactsPage.phoneLabel}</span>
              <strong>{site.phone}</strong>
              <span class="contact-card__note">{d.contactsPage.phoneNote}</span>
            </a>
            <a class="contact-card" href={site.emailHref}>
              <span class="contact-card__label">{d.contactsPage.emailLabel}</span>
              <strong>{site.email}</strong>
              <span class="contact-card__note">{d.contactsPage.emailNote}</span>
            </a>
            <div class="contact-card">
              <span class="contact-card__label">{d.contactsPage.officeLabel}</span>
              <strong>{d.brand.addressShort}</strong>
              <span class="contact-card__note">{d.contactsPage.officeNote}</span>
            </div>
            <div class="contact-card">
              <span class="contact-card__label">{d.contactsPage.hoursLabel}</span>
              <strong>{d.contactsPage.hoursValue}</strong>
              <span class="contact-card__note">{d.contactsPage.hoursNote}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="section section--tint" id="consult">
        <div class="container contact-layout">
          <div class="contact-form-wrap">
            <h2 class="section-title">{d.contactsPage.formTitle}</h2>
            <p class="section-text">{d.contactsPage.formText}</p>
            {sent ? (
              <div class="alert alert--success" role="status">
                <div>
                  <strong>{d.contactsPage.sentTitle}</strong>
                  <p>{d.contactsPage.sentText}</p>
                </div>
              </div>
            ) : null}
            {error ? (
              <div class="alert alert--error" role="alert">
                <div>
                  <strong>{d.contactsPage.errorTitle}</strong>
                  <p>{error}</p>
                </div>
              </div>
            ) : null}
            <form
              class="consult-form consult-form--page"
              action="/consult"
              method="post"
              data-validate
              data-consult-form
              novalidate
            >
              <input type="hidden" name="source" value={d.forms.sourceContacts} />
              <div class="form-row">
                <label class="field">
                  <span>{d.forms.nameLabel}</span>
                  <input
                    type="text"
                    name="name"
                    autocomplete="name"
                    placeholder={d.forms.namePlaceholder}
                    required
                    minlength={2}
                    maxlength={80}
                  />
                </label>
                <label class="field">
                  <span>{d.forms.phoneLabel}</span>
                  <input
                    type="tel"
                    name="phone"
                    autocomplete="tel"
                    placeholder={d.forms.phonePlaceholder}
                    required
                    minlength={10}
                    maxlength={20}
                  />
                </label>
              </div>
              <label class="field">
                <span>{d.forms.commentLabel}</span>
                <textarea
                  name="comment"
                  rows={5}
                  placeholder={d.forms.commentPlaceholderPage}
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
              <button type="submit" class="btn btn--primary btn--lg">
                {d.forms.submitConsult}
              </button>
              <p class="form-status" data-consult-status role="status" aria-live="polite"></p>
            </form>
          </div>

          <div class="contact-info">
            <div class="map-card" aria-label={d.contactsPage.mapAria}>
              <svg viewBox="0 0 520 230" role="img" aria-label={d.contactsPage.mapSvgAria}>
                <rect class="map-bg" width="520" height="230" />
                <path
                  class="map-road-muted"
                  d="M-20 82 L200 62 L360 112 L540 87"
                  stroke-width="16"
                  fill="none"
                />
                <path class="map-road" d="M74 -20 L114 150 L74 260" stroke-width="12" fill="none" />
                <path
                  class="map-road"
                  d="M300 -20 L282 140 L328 260"
                  stroke-width="12"
                  fill="none"
                />
                <path
                  class="map-road"
                  d="M-20 190 L210 170 L420 205 L540 185"
                  stroke-width="10"
                  fill="none"
                />
                <path
                  class="map-road-muted"
                  d="M430 -20 L402 140 L446 260"
                  stroke-width="8"
                  fill="none"
                />
                <rect class="map-block" x="150" y="96" width="70" height="48" rx="4" />
                <rect class="map-block" x="330" y="122" width="62" height="44" rx="4" />
                <rect class="map-block" x="108" y="198" width="58" height="24" rx="4" />
                <path
                  class="map-pin"
                  d="M282 94c-11 0-20 9-20 20 0 15 20 34 20 34s20-19 20-34c0-11-9-20-20-20Z"
                />
                <circle class="map-pin-dot" cx="282" cy="114" r="6" />
              </svg>
              <div class="map-card__caption">
                <span>{d.brand.address}</span>
              </div>
            </div>
            <div class="info-panel">
              <h3>{d.contactsPage.directionsTitle}</h3>
              <ul class="plain-list">
                {d.contactsPage.directions.map((item) => (
                  <li>{item}</li>
                ))}
              </ul>
            </div>
            <div class="info-panel">
              <h3>{d.contactsPage.requisitesTitle}</h3>
              <ul class="plain-list">
                <li>{d.brand.legalName}</li>
                <li>{tFormat(d.contactsPage.requisitesIds, { inn: site.inn, ogrn: site.ogrn })}</li>
                <li>{site.email}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
