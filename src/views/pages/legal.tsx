import type { FC } from 'hono/jsx';
import { getDict, getLegal, type Lang, type LegalDoc } from '../../i18n';
import { PageHero } from '../components';

const LegalPageView: FC<{ lang: Lang; doc: LegalDoc }> = ({ lang, doc }) => {
  const d = getDict(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={doc.title}
        crumbs={[{ href: '/', label: d.nav.home }, { label: doc.crumb }]}
      />
      <section class="section">
        <div class="container legal-page">
          <div class="prose">
            <p>{doc.updated}</p>
            {doc.sections.map((section) => (
              <>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p>{paragraph}</p>
                ))}
                {section.list ? (
                  <ul>
                    {section.list.map((item) => (
                      <li>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export const PrivacyPage: FC<{ lang: Lang }> = ({ lang }) => (
  <LegalPageView lang={lang} doc={getLegal(lang).privacy} />
);

export const OfferPage: FC<{ lang: Lang }> = ({ lang }) => (
  <LegalPageView lang={lang} doc={getLegal(lang).offer} />
);
