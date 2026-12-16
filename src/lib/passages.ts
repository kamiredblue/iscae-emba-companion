/**
 * Heures de passage à l’oral : les candidats passent les uns après les autres,
 * sans qu’aucun entretien ne chevauche la pause choisie par la coordination
 * (déjeuner, par exemple). Un entretien qui commencerait avant la pause et finirait
 * après est reporté à la fin de la pause. Règle proposée, à valider par l’ISCAE.
 */
export type Pause = { debut: number; fin: number };

export function passageTimes(
  start: number,
  count: number,
  duration: number,
  pause?: Pause | null,
) {
  const out: { debut: number; fin: number }[] = [];
  let next = start;
  for (let i = 0; i < count; i++) {
    if (pause && next < pause.fin && next + duration > pause.debut)
      next = Math.max(next, pause.fin);
    out.push({ debut: next, fin: next + duration });
    next += duration;
  }
  return out;
}

/** Pauses visibles entre deux passages successifs (trous dans le planning). */
export function gapsBetween<T extends { debut: string; fin: string }>(sorted: T[]) {
  const gaps: { after: T; debut: string; fin: string }[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const end = new Date(sorted[i - 1].fin).getTime();
    const begin = new Date(sorted[i].debut).getTime();
    if (begin > end)
      gaps.push({ after: sorted[i - 1], debut: sorted[i - 1].fin, fin: sorted[i].debut });
  }
  return gaps;
}
