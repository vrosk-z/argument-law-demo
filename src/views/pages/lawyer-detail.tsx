import type { FC } from 'hono/jsx';
import { site } from '../../data/site';
import {
  formatRating,
  formatYears,
  getDict,
  tFormat,
  type Lang,
  type Lawyer,
  type Review,
  type Service,
} from '../../i18n';
import { CheckList, CtaBand, PageHero, ReviewCard } from '../components';

interface LawyerDetailProps {
  lang: Lang;
  lawyer: Lawyer;
  lawyerServices: Service[];
  lawyerReviews: Review[];
}

export const LawyerDetailPage: FC<LawyerDetailProps> = ({
  lang,
  lawyer,
  lawyerServices,
  lawyerReviews,
}) => {
  const d = getDict(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={lawyer.name}
        text={`${lawyer.status}, ${lawyer.role.toLowerCase()}. ${lawyer.city}.`}
        crumbs={[
          { href: '/', label: d.nav.home },
          { href: '/lawyers', label: d.nav.lawyers },
          { label: lawyer.name },
        ]}
      />

      <section class="section">
        <div class="container lawyer-profile">
          <aside class="lawyer-profile__aside">
            <div class="lawyer-profile__photo">
              <img src={lawyer.photo} alt={lawyer.name} width="640" height="768" />
            </div>
            <div class="sidebar-card">
              <div class="lawyer-profile__rating">
                <strong>{formatRating(lang, lawyer.rating)}</strong>
                <span>{tFormat(d.common.reviewsCount, { count: lawyer.reviewsCount })}</span>
              </div>
              <ul class="sidebar-card__list">
                <li>
                  {tFormat(d.common.experiencePrefix, {
                    years: formatYears(lang, lawyer.experienceYears),
                  })}
                </li>
                <li>{tFormat(d.common.casesCount, { count: lawyer.casesCount })}</li>
                <li>{lawyer.city}</li>
                <li>{lawyer.online ? d.common.online : d.common.byAppointment}</li>
              </ul>
              <a href="/contacts#consult" class="btn btn--primary btn--block">
                {d.lawyerDetail.bookBtn}
              </a>
              <a href={site.phoneHref} class="sidebar-card__phone">
                {site.phone}
              </a>
            </div>
          </aside>

          <div class="lawyer-profile__main">
            <div class="lawyer-profile__head">
              <h2>{d.lawyerDetail.aboutHeading}</h2>
              <p class="lawyer-profile__specs">{lawyer.specializations.join(', ')}</p>
            </div>
            <div class="prose">
              {lawyer.about.map((paragraph) => (
                <p>{paragraph}</p>
              ))}
            </div>

            <blockquote class="quote-block">
              <p>{lawyer.quote}</p>
              <footer>{lawyer.name}</footer>
            </blockquote>

            <div class="profile-grid">
              <div class="detail-block">
                <h2 class="detail-heading">{d.lawyerDetail.achievementsHeading}</h2>
                <CheckList items={lawyer.achievements} />
              </div>
              <div class="detail-block">
                <h2 class="detail-heading">{d.lawyerDetail.educationHeading}</h2>
                <ul class="plain-list">
                  {lawyer.education.map((item) => (
                    <li>{item}</li>
                  ))}
                  {lawyer.memberships.map((item) => (
                    <li>{item}</li>
                  ))}
                  <li>
                    {tFormat(d.lawyerDetail.languagesLabel, {
                      languages: lawyer.languages.join(', '),
                    })}
                  </li>
                </ul>
              </div>
            </div>

            {lawyerServices.length > 0 ? (
              <div class="detail-block">
                <h2 class="detail-heading">{d.lawyerDetail.servicesHeading}</h2>
                <div class="service-link-grid">
                  {lawyerServices.map((service) => (
                    <a href={`/services/${service.slug}`} class="service-link-card">
                      <strong>{service.title}</strong>
                      <small>{service.priceFrom}</small>
                    </a>
                  ))}
                </div>
              </div>
            ) : null}

            {lawyerReviews.length > 0 ? (
              <div class="detail-block">
                <h2 class="detail-heading">{d.lawyerDetail.reviewsHeading}</h2>
                <div class="reviews-grid reviews-grid--two">
                  {lawyerReviews.map((review) => (
                    <ReviewCard review={review} lang={lang} />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <CtaBand
        lang={lang}
        title={tFormat(d.lawyerDetail.ctaTitle, { name: lawyer.name })}
        text={d.lawyerDetail.ctaText}
      />
    </>
  );
};
