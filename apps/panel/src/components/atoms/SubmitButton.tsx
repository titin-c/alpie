import { Button } from '@repo/ui/button';
import type { ComponentProps } from 'react';

/** Botón que envía un formulario de acción de servidor (funciona sin JavaScript). */
export function SubmitButton(props: Omit<ComponentProps<typeof Button>, 'type'>) {
  return <Button size="md" {...props} type="submit" />;
}
