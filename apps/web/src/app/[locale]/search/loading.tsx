import { Skeleton } from '@/components/organisms/Skeleton';

/** Resultados cargando (boceto §9 b, estado "Cargando"): esqueleto de filas con aria-busy. */
export default function SearchLoading() {
  return (
    <div className="mx-auto max-w-page px-4 pt-12 pb-12 lg:px-8">
      <Skeleton kind="row" rows={3} />
    </div>
  );
}
