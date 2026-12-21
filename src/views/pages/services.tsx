import type { FC } from 'hono/jsx';
import { getDict, getServices, type Lang } from '../../i18n';
import { CheckList, CtaBand, PageHero, SectionHead, ServiceCard } from '../components';

export const ServicesPage: FC<{ lang: Lang }> = ({ lang }) => {
  const d = getDict(lang);
  const services = getServices(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={d.servicesPage.heroTitle}
        text={d.servicesPage.heroText}
        crumbs={[{ href: '/', label: d.nav.home }, { label: d.nav.services }]}
      />

      <section class="section" id="services-list">
        <div class="container">
          <SectionHead title={d.servicesPage.sectionTitle} text={d.servicesPage.sectionText} />
          <div class="services-grid">
            {services.map((service) => (
              <ServiceCard service={service} lang={lang} />
            ))}
          </div>
        </div>
      </section>

      <section class="section section--tint">
        <div class="container two-col">
          <div>
            <h2 class="section-title">{d.servicesPage.helpTitle}</h2>
            <p class="section-text">{d.servicesPage.helpText}</p>
            <a href="/contacts#consult" class="btn btn--primary">
              {d.servicesPage.helpBtn}
            </a>
          </div>
          <div class="info-panel">
            <h3>{d.servicesPage.consultIncludesTitle}</h3>
            <CheckList items={d.servicesPage.consultIncludes} />
          </div>
        </div>
      </section>

      <CtaBand lang={lang} />
    </>
  );
};
