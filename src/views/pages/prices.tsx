import type { FC } from 'hono/jsx';
import { getDict, getFaq, getPrices, type Lang } from '../../i18n';
import { CheckList, CtaBand, FaqList, PageHero, PriceTable, SectionHead } from '../components';

const pricingFaqIndexes = [0, 1, 2, 12];

export const PricesPage: FC<{ lang: Lang }> = ({ lang }) => {
  const d = getDict(lang);
  const { packages, groups } = getPrices(lang);
  const allFaq = getFaq(lang).items;
  const pricingFaq = pricingFaqIndexes
    .map((index) => allFaq[index])
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <>
      <PageHero
        lang={lang}
        title={d.pricesPage.heroTitle}
        text={d.pricesPage.heroText}
        crumbs={[{ href: '/', label: d.nav.home }, { label: d.nav.prices }]}
      />

      <section class="section" id="packages">
        <div class="container">
          <SectionHead title={d.pricesPage.packagesTitle} text={d.pricesPage.packagesText} />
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
          <p class="pricing-note">{d.pricesPage.packagesNote}</p>
        </div>
      </section>

      <section class="section section--tint" id="price-list">
        <div class="container">
          <SectionHead title={d.pricesPage.listTitle} text={d.pricesPage.listText} />
          <div class="price-tabs" role="tablist" aria-label={d.pricesPage.tabsAria} data-price-tabs>
            <button
              type="button"
              role="tab"
              aria-selected="true"
              data-price-tab="all"
              class="price-tab is-active"
            >
              {d.pricesPage.allTab}
            </button>
            {groups.map((group) => (
              <button
                type="button"
                role="tab"
                aria-selected="false"
                data-price-tab={group.slug}
                class="price-tab"
              >
                {group.title}
              </button>
            ))}
          </div>
          <div class="price-groups" data-price-groups>
            {groups.map((group) => (
              <article class="price-group" data-price-group={group.slug}>
                <div class="price-group__head">
                  <h3>{group.title}</h3>
                  <p>{group.intro}</p>
                </div>
                <PriceTable items={group.items} />
                <div class="price-group__foot">
                  <a href={`/services/${group.slug}`} class="text-link">
                    {d.pricesPage.moreAboutService}
                  </a>
                  <a href="/contacts#consult" class="btn btn--secondary btn--sm">
                    {d.common.calculateCost}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <SectionHead title={d.pricesPage.factorsTitle} text={d.pricesPage.factorsText} />
          <div class="features-grid">
            {d.pricesPage.factors.map((item) => (
              <div class="feature">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
          <div class="price-confidence">
            <div class="price-confidence__rating">
              <strong>{d.pricesPage.confidenceScore}</strong>
              <span>{d.pricesPage.confidenceLabel}</span>
            </div>
            <p>{d.pricesPage.confidenceText}</p>
          </div>
        </div>
      </section>

      <section class="section section--tint" id="pricing-faq">
        <div class="container faq-layout">
          <div>
            <h2 class="section-title">{d.pricesPage.faqTitle}</h2>
            <p class="section-text">{d.pricesPage.faqText}</p>
            <a class="btn btn--secondary" href="/faq">
              {d.common.allQuestions}
            </a>
          </div>
          <FaqList items={pricingFaq} openFirst />
        </div>
      </section>

      <CtaBand lang={lang} title={d.pricesPage.ctaTitle} text={d.pricesPage.ctaText} />
    </>
  );
};
