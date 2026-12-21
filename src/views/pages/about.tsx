import type { FC } from 'hono/jsx';
import { site } from '../../data/site';
import { getDict, type Lang } from '../../i18n';
import { CheckList, CtaBand, PageHero, SectionHead } from '../components';

export const AboutPage: FC<{ lang: Lang }> = ({ lang }) => {
  const d = getDict(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={d.aboutPage.heroTitle}
        text={d.aboutPage.heroText}
        crumbs={[{ href: '/', label: d.nav.home }, { label: d.nav.about }]}
      />

      <section class="section">
        <div class="container two-col two-col--top">
          <div class="prose">
            <h2 class="section-title">{d.aboutPage.practiceTitle}</h2>
            {d.aboutPage.practiceParagraphs.map((paragraph) => (
              <p>{paragraph}</p>
            ))}
          </div>
          <div class="about-facts">
            {d.aboutPage.facts.map((fact) => (
              <div class="about-fact">
                <strong>{fact.value}</strong>
                <span>{fact.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section class="section section--tint">
        <div class="container">
          <SectionHead title={d.aboutPage.principlesTitle} />
          <div class="principles-card">
            <CheckList items={d.aboutPage.principles} class="check-list--two" />
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <SectionHead title={d.aboutPage.timelineTitle} />
          <ol class="timeline">
            {d.aboutPage.timeline.map((item) => (
              <li class="timeline__item">
                <span class="timeline__year">{item.year}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section class="section section--tint">
        <div class="container">
          <SectionHead title={d.aboutPage.requisitesTitle} />
          <div class="requisites-grid">
            <div>
              <span>{d.aboutPage.requisitesLegalNameLabel}</span>
              <strong>{d.brand.legalName}</strong>
            </div>
            <div>
              <span>{d.aboutPage.requisitesInnLabel}</span>
              <strong>{site.inn}</strong>
            </div>
            <div>
              <span>{d.aboutPage.requisitesOgrnLabel}</span>
              <strong>{site.ogrn}</strong>
            </div>
            <div>
              <span>{d.aboutPage.requisitesAddressLabel}</span>
              <strong>{d.brand.address}</strong>
            </div>
          </div>
        </div>
      </section>

      <CtaBand lang={lang} title={d.aboutPage.ctaTitle} text={d.aboutPage.ctaText} />
    </>
  );
};
