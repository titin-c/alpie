import { Plus } from '@phosphor-icons/react/dist/ssr/Plus';
import { slugifyTarget } from '@/lib/analytics/track-id';
import { Minus } from '@phosphor-icons/react/dist/ssr/Minus';
import type { FaqItem } from '@repo/db/catalog-types';
import { Icon } from '@repo/ui/icon';
import { ExampleTag } from '../atoms/ExampleTag';

type FaqSectionProps = {
  id: string;
  title: string;
  items: FaqItem[];
  isExample: boolean;
  /**
   * Preguntas como H3 dentro del desplegable (03 §14.6; en todas las plantillas desde 15-seo B3: la
   * principal en un H3). El encabezado va dentro de <summary>, que lo admite, y sigue siendo el
   * nombre del desplegable.
   */
  questionHeadings?: boolean;
};

/**
 * Preguntas frecuentes (06 §7.4 SeccionFAQ): desplegables nativos (details/summary de 44 px con +/−),
 * todo el contenido en el HTML. El JSON-LD FAQPage sale de los mismos datos (lib/seo/json-ld).
 */
export function FaqSection({
  id,
  title,
  items,
  isExample,
  questionHeadings = true,
}: FaqSectionProps) {
  const Question = questionHeadings ? 'h3' : 'span';
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <h2
        id={id}
        className="mt-0 mb-4 text-section-title font-semibold uppercase tracking-title lg:text-section-title-lg"
      >
        {title}
      </h2>
      <div className="max-w-measure border-t border-divider">
        {items.map((item) => (
          <details key={item.question} className="group border-b border-divider">
            <summary
              data-track-id={`faq:${slugifyTarget(item.question)}`}
              className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-4 py-2 text-md font-semibold focus-inset"
            >
              <Question className="m-0 text-md font-semibold">
                {isExample && <ExampleTag />}
                {item.question}
              </Question>
              <span className="group-open:hidden">
                <Icon icon={Plus} />
              </span>
              <span className="hidden group-open:inline">
                <Icon icon={Minus} />
              </span>
            </summary>
            <p className="mt-0 mb-4">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
