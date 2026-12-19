'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { actorOf, requirePermission } from '@/lib/auth/session';
import { getAuthMode } from '@/lib/auth/mode';
import { examplePanelSource } from '@/lib/data/example-panel-source';
import { getPanelSource, getPanelSourceName } from '@/lib/data/panel-source';
import { withResult } from '@/lib/data/result-url';
import type { Role } from '@/lib/data/types';

const back = (params: Record<string, string | undefined>) => {
  revalidatePath('/', 'layout');
  redirect(withResult('/settings', params));
};

/** Límite diario y umbral de pausa: solo Administración (09b §3). */
export async function saveLimits(formData: FormData) {
  const user = await requirePermission('settings');
  const dailyLimit = Number(formData.get('dailyLimit'));
  const alertPauseThreshold = Number(formData.get('alertPauseThreshold'));
  const result = await getPanelSource().updateSettings(
    { dailyLimit, alertPauseThreshold },
    actorOf(user),
  );
  if (!result.ok && result.error === 'invalid_value' && result.detail) {
    return back({ error: 'invalid_number', detalle: result.detail });
  }
  back({ hecho: 'settings' });
}

/** Pausar o reanudar: también Edición ("Solo pausar", 09b §3). */
export async function togglePause(formData: FormData) {
  const user = await requirePermission('pause');
  const which = formData.get('which') === 'agent' ? 'agentPaused' : 'autoPublicationPausedByPerson';
  const value = formData.get('value') === 'true';
  await getPanelSource().updateSettings({ [which]: value }, actorOf(user));
  back({ hecho: 'settings' });
}

/**
 * Ajuste `amazon.associates_enrolled` (ronda 13, 18-qa M1): solo Administración, con su entrada en
 * Cambios y su Deshacer (como el resto de ajustes). El de brand.ts se cambia en el código.
 */
export async function setAmazonEnrolled(formData: FormData) {
  const user = await requirePermission('settings');
  await getPanelSource().updateSettings(
    { amazonAssociatesEnrolled: formData.get('value') === 'true' },
    actorOf(user),
  );
  back({ hecho: 'amazon' });
}

export async function changeRole(formData: FormData) {
  const user = await requirePermission('team');
  const role = formData.get('role') === 'admin' ? 'admin' : ('editor' satisfies Role);
  const result = await getPanelSource().setRole(
    String(formData.get('memberId') ?? ''),
    role,
    actorOf(user),
  );
  if (!result.ok && result.error === 'last_admin') return back({ error: 'last_admin' });
  back({ hecho: 'role' });
}

/** Solo en desarrollo con datos de ejemplo: vuelve al estado inicial (también lo usan las pruebas e2e). */
export async function resetExampleData() {
  await requirePermission('review');
  if (getAuthMode() !== 'example' || getPanelSourceName() !== 'example') return back({});
  examplePanelSource.reset();
  back({ hecho: 'reset' });
}
