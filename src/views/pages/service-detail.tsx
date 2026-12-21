import type { FC } from 'hono/jsx';
import { site } from '../../data/site';
import {
  getDict,
  getServices,
  tFormat,
  type Lang,
  type Lawyer,
  type PriceGroup,
  type Service,
} from '../../i18n';
import {
  CheckList,
  CtaBand,
  FaqList,
  LawyerCard,
  PageHero,
  PriceTable,
  SectionHead,
} from '../components';

interface ServiceDetailProps {
  lang: Lang;
  service: Service;
  group: PriceGroup;
  lawyerList: Lawyer[];
}

export const ServiceDetailPage: FC<ServiceDetailProps> = ({ lang, service, group, lawyerList }) => {
  const d = getDict(lang);
  const otherServices = getServices(lang)
    .filter((item) => item.slug !== service.slug)
    .slice(0, 5);
  const faq = service.faq.map((item) => ({ ...item, category: service.title }));

  return (
    <>
      <PageHero
        lang={lang}
        title={service.title}
        text={service.tagline}
        crumbs={[
          { href: '/', label: d.nav.home },
          { href: '/services', label: d.nav.services },
          { label: service.title },
        ]}
      />

      <section class="section">
        <div class="container detail-layout">
          <div class="detail-main">
            <div class="prose">
              {service.intro.map((paragraph) => (
                <p>{paragraph}</p>
              ))}
            </div>

            <div class="detail-block">
              <h2 class="detail-heading">{d.serviceDetail.whenNeeded}</h2>
              <ul class="situation-list">
                {service.situations.map((item) => (
                  <li>{item}</li>
                ))}
              </ul>
            </div>

            <div class="detail-block">
              <h2 class="detail-heading">{d.serviceDetail.whatsIncluded}</h2>
              <CheckList items={service.includes} class="check-list--two" />
            </div>

            <div class="detail-block" id="service-prices">
              <div class="detail-heading-row">
                <h2 class="detail-heading">
                  {tFormat(d.serviceDetail.pricingHeading, { group: group.title })}
                </h2>
                <a class="text-link" href="/prices">
                  {d.serviceDetail.pricingLink}
                </a>
              </div>
              <p class="section-text">{group.intro}</p>
              <PriceTable items={group.items} />
              <p class="pricing-note">{d.serviceDetail.pricingNote}</p>
            </div>

            <div class="detail-block">
              <h2 class="detail-heading">{d.serviceDetail.faqHeading}</h2>
              <FaqList items={faq} />
            </div>
          </div>

          <aside class="detail-sidebar">
            <div class="sidebar-card">
              <p class="sidebar-card__label">{d.serviceDetail.sidebarLabel}</p>
              <p class="sidebar-card__price">{service.priceFrom}</p>
              <p class="sidebar-card__note">{d.serviceDetail.sidebarNote}</p>
              <a href="/contacts#consult" class="btn btn--primary btn--block">
                {d.common.requestConsult}
              </a>
              <a href={site.phoneHref} class="sidebar-card__phone">
                {site.phone}
              </a>
              <ul class="sidebar-card__list">
                {d.serviceDetail.sidebarPoints.map((point) => (
                  <li>{point}</li>
                ))}
              </ul>
            </div>
            <div class="sidebar-card sidebar-card--links">
              <p class="sidebar-card__title">{d.serviceDetail.otherServices}</p>
              <ul>
                {otherServices.map((item) => (
                  <li>
                    <a href={`/services/${item.slug}`}>{item.shortTitle}</a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {lawyerList.length > 0 ? (
        <section class="section section--tint" id="service-team">
          <div class="container">
            <SectionHead
              title={d.serviceDetail.specialistsTitle}
              link={{ href: '/lawyers', label: d.common.allLawyers }}
            />
            <div class="lawyers-grid lawyers-grid--two">
              {lawyerList.map((lawyer) => (
                <LawyerCard lawyer={lawyer} lang={lang} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CtaBand lang={lang} />
    </>
  );
};
