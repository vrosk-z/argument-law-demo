import type { FC } from 'hono/jsx';
import { getDict, getLawyers, type Lang } from '../../i18n';
import { CtaBand, LawyerCard, PageHero, SectionHead } from '../components';

export const LawyersPage: FC<{ lang: Lang }> = ({ lang }) => {
  const d = getDict(lang);
  const lawyers = getLawyers(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={d.lawyersPage.heroTitle}
        text={d.lawyersPage.heroText}
        crumbs={[{ href: '/', label: d.nav.home }, { label: d.nav.lawyers }]}
      />

      <section class="section">
        <div class="container">
          <SectionHead title={d.lawyersPage.teamTitle} text={d.lawyersPage.teamText} />
          <div class="lawyers-grid lawyers-grid--four">
            {lawyers.map((lawyer) => (
              <LawyerCard lawyer={lawyer} lang={lang} />
            ))}
          </div>
        </div>
      </section>

      <section class="section section--tint">
        <div class="container">
          <SectionHead title={d.lawyersPage.selectionTitle} />
          <div class="features-grid features-grid--three">
            {d.lawyersPage.selectionPoints.map((item) => (
              <div class="feature">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand lang={lang} title={d.lawyersPage.ctaTitle} text={d.lawyersPage.ctaText} />
    </>
  );
};
