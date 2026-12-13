import { Skeleton } from '@/components/organisms/Skeleton';

/**
 * Resultados cargando (boceto §9 b, estado "Cargando"): esqueleto de filas con aria-busy. Ocupa al
 * menos la pantalla, como la página de resultados: si no, el pie aparecía arriba y bajaba al llegar
 * los resultados (16-wpo M2, CLS 0,253 en móvil).
 */
export default function SearchLoading() {
  return (
    <div className="mx-auto min-h-svh max-w-page px-4 pt-12 pb-12 lg:px-8">
      <Skeleton kind="row" rows={3} />
    </div>
  );
}
