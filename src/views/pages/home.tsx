import type { FC } from 'hono/jsx';
import {
  getDict,
  getFaq,
  getLawyers,
  getPrices,
  getReviews,
  getServices,
  type Lang,
} from '../../i18n';
import {
  CheckList,
  CtaBand,
  FaqList,
  Feature,
  LawyerCard,
  ReviewCard,
  SectionHead,
  ServiceCard,
} from '../components';

const featuredLawyerSlugs = [
  'dmitry-sokolov',
  'anna-vereshchagina',
  'mikhail-gordeev',
  'elena-kovaleva',
];

const homeFaqIndexes = [0, 2, 4, 5, 9, 12];

export const HomePage: FC<{ lang: Lang }> = ({ lang }) => {
  const d = getDict(lang);
  const services = getServices(lang);
  const allLawyers = getLawyers(lang);
  const featuredLawyers = featuredLawyerSlugs
    .map((slug) => allLawyers.find((lawyer) => lawyer.slug === slug))
    .filter((lawyer): lawyer is NonNullable<typeof lawyer> => Boolean(lawyer));
  const { packages } = getPrices(lang);
  const reviews = getReviews(lang);
  const allFaq = getFaq(lang).items;
  const homeFaq = homeFaqIndexes
    .map((index) => allFaq[index])
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <>
      <section class="hero">
        <div class="container hero__grid">
          <div class="hero__content">
            <h1 class="hero__title">{d.home.heroTitle}</h1>
            <p class="hero__lead">{d.home.heroLead}</p>
            <div class="hero__actions">
              <a href="#consult" class="btn btn--primary btn--lg">
                {d.home.heroPrimaryBtn}
              </a>
              <a href="/lawyers" class="btn btn--secondary btn--lg">
                {d.home.heroSecondaryBtn}
              </a>
            </div>
            <ul class="hero__points">
              {d.home.heroPoints.map((point) => (
                <li>{point}</li>
              ))}
            </ul>
          </div>

          <aside class="hero__card" id="consult" aria-labelledby="consult-title">
            <h2 id="consult-title">{d.home.consultTitle}</h2>
            <p class="hero__card-sub">{d.home.consultSub}</p>
            <form
              class="consult-form"
              action="/consult"
              method="post"
              data-validate
              data-consult-form
              novalidate
            >
              <input type="hidden" name="source" value={d.forms.sourceHome} />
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
              <label class="field">
                <span>{d.forms.commentLabel}</span>
                <textarea
                  name="comment"
                  rows={3}
                  placeholder={d.forms.commentPlaceholderHome}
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
              <button type="submit" class="btn btn--primary btn--block">
                {d.forms.submitConsult}
              </button>
              <p class="form-status" data-consult-status role="status" aria-live="polite"></p>
            </form>
          </aside>
        </div>

        <div class="container">
          <div class="hero__stats">
            {d.home.stats.map((stat) => (
              <div class="stat">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section class="section" id="services">
        <div class="container">
          <SectionHead
            title={d.home.servicesTitle}
            text={d.home.servicesText}
            link={{ href: '/services', label: d.common.allServices }}
          />
          <div class="services-grid">
            {services.map((service) => (
              <ServiceCard service={service} lang={lang} />
            ))}
          </div>
        </div>
      </section>

      <section class="section section--tint">
        <div class="container">
          <SectionHead title={d.home.conditionsTitle} />
          <div class="features-grid">
            {d.home.advantages.map((item) => (
              <Feature title={item.title} text={item.text} />
            ))}
          </div>
        </div>
      </section>

      <section class="section" id="team">
        <div class="container">
          <SectionHead
            title={d.home.teamTitle}
            text={d.home.teamText}
            link={{ href: '/lawyers', label: d.common.allLawyers }}
          />
          <div class="lawyers-grid">
            {featuredLawyers.map((lawyer) => (
              <LawyerCard lawyer={lawyer} lang={lang} />
            ))}
          </div>
          <p class="team-note">{d.home.teamNote}</p>
        </div>
      </section>

      <section class="section section--dark">
        <div class="container">
          <SectionHead title={d.home.stepsTitle} />
          <div class="steps-grid">
            {d.home.steps.map((step) => (
              <div class="step-card">
                <span class="step-card__number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section class="section" id="pricing">
        <div class="container">
          <SectionHead
            title={d.home.pricingTitle}
            text={d.home.pricingText}
            link={{ href: '/prices', label: d.common.fullPriceList }}
          />
          <div class="packages-grid">
            {packages.map((pkg) => (
              <article class={`package-card${pkg.highlighted ? ' package-card--featured' : ''}`}>
                <div class="package-card__head">
                  <h3 class="package-card__name">{pkg.name}</h3>
                  {pkg.highlighted ? (
                    <span class="package-card__badge">{d.common.mostCommon}</span>
                  ) : null}
                </div>
                <p class="package-card__price">{pkg.price}</p>
                <p class="package-card__note">{pkg.priceNote}</p>
                <p class="package-card__desc">{pkg.description}</p>
                <CheckList items={pkg.features} />
                <a
                  href="/contacts#consult"
                  class={`btn btn--block ${pkg.highlighted ? 'btn--primary' : 'btn--secondary'}`}
                >
                  {d.common.discussTask}
                </a>
              </article>
            ))}
          </div>
          <p class="pricing-note">{d.home.pricingNote}</p>
        </div>
      </section>

      <section class="section section--tint" id="reviews">
        <div class="container">
          <SectionHead
            title={d.home.reviewsTitle}
            text={d.home.reviewsText}
            link={{ href: '/reviews', label: d.common.allReviews }}
          />
          <div class="reviews-grid">
            {reviews.slice(0, 3).map((review) => (
              <ReviewCard review={review} lang={lang} />
            ))}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container faq-layout">
          <div>
            <h2 class="section-title">{d.home.faqTitle}</h2>
            <p class="section-text">{d.home.faqText}</p>
            <a class="btn btn--secondary" href="/faq">
              {d.common.allQuestions}
            </a>
          </div>
          <FaqList items={homeFaq} openFirst />
        </div>
      </section>

      <CtaBand lang={lang} />
    </>
  );
};
