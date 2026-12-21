import type { FC } from 'hono/jsx';
import type { PublicUser } from '../../auth';
import { formatDate, getDict, getServices, tFormat, type Lang } from '../../i18n';

export interface ConsultRequestRow {
  id: number;
  name: string;
  phone: string;
  comment: string;
  createdAt: string;
}

interface AccountPageProps {
  lang: Lang;
  user: PublicUser;
  requests: ConsultRequestRow[];
}

export const AccountPage: FC<AccountPageProps> = ({ lang, user, requests }) => {
  const d = getDict(lang);
  const firstName = user.name.split(' ')[0] ?? user.name;
  const quickServices = getServices(lang).filter((service) =>
    ['family', 'criminal', 'business', 'bankruptcy'].includes(service.slug),
  );

  return (
    <>
      <section class="page-hero page-hero--compact">
        <div class="container">
          <h1 class="page-hero__title">{tFormat(d.account.greeting, { name: firstName })}</h1>
          <p class="page-hero__text">{d.account.heroText}</p>
        </div>
      </section>

      <section class="section">
        <div class="container account-layout">
          <aside class="account-sidebar">
            <div class="account-user">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
            <nav class="account-nav" aria-label={d.account.navAria}>
              <a href="#overview" class="is-active">
                {d.account.navOverview}
              </a>
              <a href="#requests">{d.account.navRequests}</a>
              <a href="#services">{d.account.navServices}</a>
              <a href="#documents">{d.account.navDocuments}</a>
              <a href="#profile">{d.account.navProfile}</a>
            </nav>
            <form method="post" action="/logout">
              <button type="submit" class="btn btn--secondary btn--block">
                {d.account.logout}
              </button>
            </form>
          </aside>

          <div class="account-main">
            <div class="account-stats" id="overview">
              <div class="account-stat">
                <strong>{requests.length}</strong>
                <span>{d.account.statRequests}</span>
              </div>
              <div class="account-stat">
                <strong>0</strong>
                <span>{d.account.statServices}</span>
              </div>
              <div class="account-stat">
                <strong>0</strong>
                <span>{d.account.statDocuments}</span>
              </div>
            </div>

            <section class="account-section" id="requests">
              <div class="account-section__head">
                <h2>{d.account.requestsTitle}</h2>
                <a href="/contacts#consult" class="btn btn--primary btn--sm">
                  {d.account.newRequestBtn}
                </a>
              </div>
              {requests.length === 0 ? (
                <div class="empty-state">
                  <h3>{d.account.emptyRequestsTitle}</h3>
                  <p>{d.account.emptyRequestsText}</p>
                  <a href="/contacts#consult" class="btn btn--primary">
                    {d.account.emptyRequestsBtn}
                  </a>
                </div>
              ) : (
                <div class="request-list">
                  {requests.map((request) => (
                    <article class="request-card">
                      <div class="request-card__head">
                        <span class="request-card__date">
                          {formatDate(lang, request.createdAt)}
                        </span>
                        <span class="status-pill">{d.common.statusAccepted}</span>
                      </div>
                      <p class="request-card__text">{request.comment}</p>
                      <p class="request-card__meta">{request.phone}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section class="account-section" id="services">
              <div class="account-section__head">
                <h2>{d.account.servicesTitle}</h2>
                <a href="/services" class="text-link">
                  {d.common.allServices}
                </a>
              </div>
              <div class="account-services">
                {quickServices.map((service) => (
                  <article class="account-service-card">
                    <div>
                      <h3>{service.title}</h3>
                      <p>{service.priceFrom}</p>
                    </div>
                    <a href={`/services/${service.slug}`} class="service-item__link">
                      {d.common.details}
                    </a>
                  </article>
                ))}
              </div>
              <p class="account-note">{d.account.servicesNote}</p>
            </section>

            <div class="account-two-col">
              <section class="account-section" id="documents">
                <h2>{d.account.documentsTitle}</h2>
                <div class="empty-state empty-state--small">
                  <h3>{d.account.emptyDocsTitle}</h3>
                  <p>{d.account.emptyDocsText}</p>
                </div>
              </section>

              <section class="account-section" id="profile">
                <h2>{d.account.profileTitle}</h2>
                <dl class="profile-list">
                  <div>
                    <dt>{d.account.profileName}</dt>
                    <dd>{user.name}</dd>
                  </div>
                  <div>
                    <dt>{d.account.profileEmail}</dt>
                    <dd>{user.email}</dd>
                  </div>
                  <div>
                    <dt>{d.account.profilePhone}</dt>
                    <dd>{user.phone || d.common.notSpecified}</dd>
                  </div>
                  <div>
                    <dt>{d.account.profileCreated}</dt>
                    <dd>{formatDate(lang, user.createdAt)}</dd>
                  </div>
                </dl>
                <p class="account-note">
                  {d.account.profileNoteBefore}
                  <a href="/contacts">{d.account.profileNoteLink}</a>
                  {d.account.profileNoteAfter}
                </p>
              </section>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
