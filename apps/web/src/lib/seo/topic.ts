/**
 * Tema de una página para los rótulos de plantilla (15-seo B3; regla del usuario del 08-12-2026: la
 * principal también en H2 y H3). Sale del H1, que ya lleva la principal (15-seo B2): la parte antes
 * de los dos puntos y con la inicial en minúscula, salvo siglas ("FG", "LaLiga").
 * "Tacos FG, AG, MG y TF: qué significa cada uno" → "tacos FG, AG, MG y TF".
 */
export function pageTopic(h1: string): string {
  const head = h1.split(':')[0]!.trim();
  const [first = '', second = ''] = head;
  const isAcronym = second !== '' && second === second.toUpperCase() && /\p{L}/u.test(second);
  return isAcronym ? head : first.toLowerCase() + head.slice(1);
}

/** El tema al principio de un rótulo: con su inicial en mayúscula ("Botas de fútbol: todas las botas"). */
export function pageTopicAtStart(h1: string): string {
  const topic = pageTopic(h1);
  return topic.charAt(0).toUpperCase() + topic.slice(1);
}
