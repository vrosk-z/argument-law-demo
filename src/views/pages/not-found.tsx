import type { FC } from 'hono/jsx';
import { getDict, type Lang } from '../../i18n';

export const NotFoundPage: FC<{ lang: Lang }> = ({ lang }) => {
  const d = getDict(lang);

  return (
    <section class="not-found">
      <div class="container not-found__inner">
        <span class="not-found__code">404</span>
        <h1>{d.notFound.title}</h1>
        <p>{d.notFound.text}</p>
        <div class="not-found__actions">
          <a href="/" class="btn btn--primary">
            {d.notFound.homeBtn}
          </a>
          <a href="/services" class="btn btn--secondary">
            {d.notFound.servicesBtn}
          </a>
          <a href="/contacts" class="btn btn--secondary">
            {d.notFound.contactsBtn}
          </a>
        </div>
      </div>
    </section>
  );
};
