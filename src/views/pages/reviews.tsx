import type { FC } from 'hono/jsx';
import { site } from '../../data/site';
import { formatRating, getDict, getReviews, type Lang } from '../../i18n';
import { CtaBand, PageHero, ReviewCard, SectionHead } from '../components';

export const ReviewsPage: FC<{ lang: Lang }> = ({ lang }) => {
  const d = getDict(lang);
  const reviews = getReviews(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={d.reviewsPage.heroTitle}
        text={d.reviewsPage.heroText}
        crumbs={[{ href: '/', label: d.nav.home }, { label: d.nav.reviews }]}
      />

      <section class="section">
        <div class="container">
          <div class="reviews-summary">
            <div class="reviews-summary__score">
              <strong>{formatRating(lang, site.stats.rating)}</strong>
              <span>{d.reviewsPage.scoreLabel}</span>
            </div>
            <div class="reviews-summary__bars">
              {d.reviewsPage.bars.map((row) => (
                <div class="rating-bar">
                  <span>{row.label}</span>
                  <div class="rating-bar__track">
                    <div class={`rating-bar__fill rating-bar__fill--${row.stars}`}></div>
                  </div>
                  <span>{row.percent}%</span>
                </div>
              ))}
            </div>
            <div class="reviews-summary__note">
              <p>{d.reviewsPage.summaryNote}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="section section--tint">
        <div class="container">
          <SectionHead title={d.reviewsPage.allTitle} text={d.reviewsPage.allText} />
          <div class="reviews-grid reviews-grid--three">
            {reviews.map((review) => (
              <ReviewCard review={review} lang={lang} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand lang={lang} title={d.reviewsPage.ctaTitle} text={d.reviewsPage.ctaText} />
    </>
  );
};
