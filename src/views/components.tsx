import type { FC } from 'hono/jsx';
import { site } from '../data/site';
import {
  formatRating,
  formatYears,
  getDict,
  tFormat,
  type Lang,
  type Lawyer,
  type PriceItem,
  type Review,
  type Service,
  type FaqItem,
} from '../i18n';

function lowerFirst(value: string): string {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

export const Logo: FC<{ lang?: Lang }> = ({ lang = 'ru' }) => {
  const d = getDict(lang);
  return (
    <a href="/" class="logo" aria-label={d.brand.logoAria}>
      <span class="logo__mark" aria-hidden="true">
        <svg viewBox="0 0 5 5" width="25" height="25" shape-rendering="crispEdges">
          <rect x="2" y="0" width="1" height="1" fill="currentColor" />
          <rect x="1" y="1" width="1" height="1" fill="currentColor" />
          <rect x="3" y="1" width="1" height="1" fill="currentColor" />
          <rect x="0" y="2" width="1" height="3" fill="currentColor" />
          <rect x="4" y="2" width="1" height="3" fill="currentColor" />
          <rect x="1" y="3" width="3" height="1" fill="currentColor" />
        </svg>
      </span>
      <span class="logo__text">
        <span class="logo__name">{d.brand.name}</span>
        <span class="logo__sub">{d.brand.descriptor}</span>
      </span>
    </a>
  );
};

export const SectionHead: FC<{
  title: string;
  text?: string;
  link?: { href: string; label: string };
}> = ({ title, text, link }) => (
  <div class="section-head">
    <div class="section-head__main">
      <h2 class="section-title">{title}</h2>
      {text ? <p class="section-text">{text}</p> : null}
    </div>
    {link ? (
      <a class="text-link" href={link.href}>
        {link.label}
      </a>
    ) : null}
  </div>
);

export const ServiceCard: FC<{ service: Service; lang: Lang }> = ({ service, lang }) => {
  const d = getDict(lang);
  return (
    <article class="service-item">
      <div class="service-item__head">
        <h3 class="service-item__title">
          <a href={`/services/${service.slug}`}>{service.title}</a>
        </h3>
        <span class="service-item__price">{service.priceFrom}</span>
      </div>
      <p class="service-item__text">{service.summary}</p>
      <a href={`/services/${service.slug}`} class="service-item__link">
        {d.common.details}
      </a>
    </article>
  );
};

export const LawyerCard: FC<{ lawyer: Lawyer; lang: Lang }> = ({ lawyer, lang }) => {
  const d = getDict(lang);
  return (
    <article class="lawyer-card">
      <a
        href={`/lawyers/${lawyer.slug}`}
        class="lawyer-card__media"
        aria-label={tFormat(d.common.profileAria, { name: lawyer.name })}
      >
        <img
          src={lawyer.photo}
          alt={`${lawyer.name}, ${lowerFirst(lawyer.role)}`}
          loading="lazy"
          width="640"
          height="768"
        />
      </a>
      <div class="lawyer-card__body">
        <h3 class="lawyer-card__name">
          <a href={`/lawyers/${lawyer.slug}`}>{lawyer.name}</a>
        </h3>
        <p class="lawyer-card__role">
          {lawyer.status}, {lowerFirst(lawyer.role)}
        </p>
        <p class="lawyer-card__specs">{lawyer.specializations.join(', ')}</p>
        <p class="lawyer-card__meta">
          <span>
            {tFormat(d.common.experiencePrefix, {
              years: formatYears(lang, lawyer.experienceYears),
            })}
          </span>
          <span>{lawyer.city}</span>
        </p>
      </div>
    </article>
  );
};

export const ReviewCard: FC<{ review: Review; lang: Lang }> = ({ review, lang }) => {
  const d = getDict(lang);
  return (
    <article class="review-card">
      <div class="review-card__head">
        <span class="review-card__rating">
          {tFormat(d.common.ratingOutOf, { rating: formatRating(lang, review.rating) })}
        </span>
        <span class="review-card__date">{review.date}</span>
      </div>
      <p class="review-card__text">{review.text}</p>
      <div class="review-card__author">
        <strong>{review.author}</strong>
        <span>
          {review.city}, {review.serviceLabel}
        </span>
      </div>
    </article>
  );
};

export const PriceTable: FC<{ items: PriceItem[] }> = ({ items }) => (
  <div class="price-table">
    {items.map((item, index) => (
      <div class="price-row" key={`${item.name}-${index}`}>
        <div class="price-row__info">
          <span class="price-row__name">{item.name}</span>
          {item.note ? <span class="price-row__note">{item.note}</span> : null}
        </div>
        <span class="price-row__price">{item.price}</span>
      </div>
    ))}
  </div>
);

export const FaqList: FC<{ items: FaqItem[]; openFirst?: boolean }> = ({
  items,
  openFirst = false,
}) => (
  <div class="faq-list">
    {items.map((item, index) => (
      <details class="faq-item" name="faq" open={openFirst && index === 0}>
        <summary>
          <span>{item.q}</span>
          <span class="faq-item__icon" aria-hidden="true"></span>
        </summary>
        <div class="faq-item__body">
          <p>{item.a}</p>
        </div>
      </details>
    ))}
  </div>
);

export const Breadcrumbs: FC<{
  items: { href?: string; label: string }[];
  lang: Lang;
}> = ({ items, lang }) => {
  const d = getDict(lang);
  return (
    <nav class="breadcrumbs" aria-label={d.nav.breadcrumbsAria}>
      <ol>
        {items.map((item) => (
          <li>{item.href ? <a href={item.href}>{item.label}</a> : <span>{item.label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
};

export const CtaBand: FC<{ lang: Lang; title?: string; text?: string }> = ({
  lang,
  title,
  text,
}) => {
  const d = getDict(lang);
  return (
    <section class="cta-band" aria-labelledby="cta-title">
      <div class="container cta-band__inner">
        <div>
          <h2 class="cta-band__title" id="cta-title">
            {title ?? d.common.defaultCtaTitle}
          </h2>
          <p class="cta-band__text">{text ?? d.common.defaultCtaText}</p>
        </div>
        <div class="cta-band__actions">
          <a class="btn btn--primary" href="/contacts#consult">
            {d.common.leaveRequest}
          </a>
          <a class="cta-band__phone" href={site.phoneHref}>
            {site.phone}
          </a>
          <span class="cta-band__hint">{d.common.hotlineHint}</span>
        </div>
      </div>
    </section>
  );
};

export const CheckList: FC<{ items: string[]; class?: string }> = ({ items, class: className }) => (
  <ul class={`check-list${className ? ` ${className}` : ''}`}>
    {items.map((item) => (
      <li>{item}</li>
    ))}
  </ul>
);

export const Feature: FC<{ title: string; text: string }> = ({ title, text }) => (
  <div class="feature">
    <h3>{title}</h3>
    <p>{text}</p>
  </div>
);

export const PageHero: FC<{
  lang: Lang;
  title: string;
  text?: string;
  crumbs: { href?: string; label: string }[];
}> = ({ lang, title, text, crumbs }) => (
  <section class="page-hero">
    <div class="container">
      <Breadcrumbs items={crumbs} lang={lang} />
      <h1 class="page-hero__title">{title}</h1>
      {text ? <p class="page-hero__text">{text}</p> : null}
    </div>
  </section>
);
