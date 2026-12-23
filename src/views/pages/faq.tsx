import type { FC } from 'hono/jsx';
import { getDict, getFaq, type Lang } from '../../i18n';
import { portfolioUrl, type ColorTheme } from '../../theme';
import { CtaBand, FaqList, PageHero } from '../components';

const REPO_URL = 'https://github.com/vrosk-z/argument-law-demo';
const STACK_TAGS = ['Bun', 'Hono', 'JSX SSR', 'SQLite', 'Zod', 'TypeScript', 'Podman'] as const;

export const FaqPage: FC<{ lang: Lang; color: ColorTheme }> = ({ lang, color }) => {
  const d = getDict(lang);
  const { categories, items: faqItems } = getFaq(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={d.faqPage.heroTitle}
        text={d.faqPage.heroText}
        crumbs={[{ href: '/', label: d.nav.home }, { label: d.nav.faq }]}
      />

      <section class="section">
        <div class="container faq-page">
          <aside class="faq-page__aside">
            <div class="sidebar-card">
              <p class="sidebar-card__title">{d.faqPage.asideTitle}</p>
              <p class="sidebar-card__note">{d.faqPage.asideText}</p>
              <a class="btn btn--primary btn--block" href="/contacts#consult">
                {d.faqPage.asideBtn}
              </a>
            </div>
            <div class="sidebar-card sidebar-card--links">
              <p class="sidebar-card__title">{d.faqPage.asideLinksTitle}</p>
              <ul>
                {d.faqPage.asideLinks.map((item) => (
                  <li>
                    <a href={item.href}>{item.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div class="faq-page__main">
            <section class="project-about">
              <h2 class="project-about__title">{d.faqPage.aboutTitle}</h2>
              <p class="project-about__body">{d.faqPage.aboutBody}</p>
              <div class="project-about__tags">
                {STACK_TAGS.map((tag) => (
                  <span class="project-about__tag">{tag}</span>
                ))}
              </div>
              <div class="project-about__meta">
                <span>{d.faqPage.aboutLicense}</span>
                <div class="project-about__links">
                  <a
                    href={portfolioUrl(color)}
                    data-portfolio-link
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {d.faqPage.aboutPortfolio}
                  </a>
                  <a href="https://t.me/vrosk" target="_blank" rel="noopener noreferrer">
                    t.me/vrosk
                  </a>
                  <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                    github.com/vrosk-z/argument-law-demo
                  </a>
                </div>
              </div>
            </section>

            {categories.map((category, index) => {
              const items = faqItems.filter((item) => item.category === category);
              return (
                <section class="detail-block" id={`faq-${index}`}>
                  <h2 class="detail-heading">{category}</h2>
                  <FaqList items={items} openFirst={index === 0} />
                </section>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBand lang={lang} title={d.faqPage.ctaTitle} text={d.faqPage.ctaText} />
    </>
  );
};
