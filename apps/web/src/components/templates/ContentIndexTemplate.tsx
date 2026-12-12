import type { ContentIndexData } from '@repo/db/catalog-types';
import { slugifyTarget } from '@/lib/analytics/track-id';
import { Breadcrumbs } from '../molecules/Breadcrumbs';
import { IndexLink } from '../molecules/IndexLink';
import { PageTitle } from '../molecules/PageTitle';

/**
 * Índice de guías `/guias/` (03 §3.10). Sin boceto propio: se arma con piezas aprobadas (migas, H1
 * de SEO, títulos de sección y los enlaces de índice de la ficha, IndexLink), un grupo por tema.
 */
export function ContentIndexTemplate({ data }: { data: ContentIndexData }) {
  return (
    <div className="mx-auto max-w-page px-4 pt-4 pb-12 lg:px-8 lg:pb-16">
      <Breadcrumbs items={data.breadcrumbs} lastIsCurrent />
      <PageTitle size="compact" className="mt-2">
        {data.h1}
      </PageTitle>
      {data.groups.map((group) => {
        const id = `guides-${slugifyTarget(group.title)}`;
        return (
          <section key={group.title} aria-labelledby={id} className="mt-12">
            <h2
              id={id}
              className="mt-0 mb-4 text-section-title font-semibold uppercase tracking-title lg:text-section-title-lg"
            >
              {group.title}
            </h2>
            <ul className="m-0 grid list-none grid-cols-1 p-0 lg:grid-cols-3 lg:gap-y-8">
              {group.links.map((link) => (
                <li key={link.label}>
                  <IndexLink link={link} trackZone="guides-index" />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
