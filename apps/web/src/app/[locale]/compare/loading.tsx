import { Skeleton } from '@/components/organisms/Skeleton';

/** Comparador cargando (08-ui, estado "Cargando"): esqueleto de 3 columnas con aria-busy. */
export default function CompareLoading() {
  return (
    <div className="mx-auto max-w-page px-4 pt-12 pb-12 lg:px-8">
      <Skeleton kind="compare" rows={3} />
    </div>
  );
}
