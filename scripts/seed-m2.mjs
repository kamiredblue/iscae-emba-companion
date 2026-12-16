/**
 * Grille fictive de l’entretien oral : une somme de points qui fait 20, sans
 * coefficient (5 + 6 + 9). Critères proposés pour la démonstration, à valider par
 * l’ISCAE. L’épreuve écrite n’a pas de grille : une seule note sur 20.
 * Renvoie l’identifiant de la grille publiée.
 */
export async function seedM2(c, ids) {
  const author = ids["fonctionnel@example.test"];
  const found = (
    await c.query(
      "SELECT id FROM grille_version WHERE code='ORAL-EMBA' AND etat='publie' ORDER BY numero DESC LIMIT 1",
    )
  ).rows[0];
  if (found) return found.id;
  const g = (
    await c.query(
      "INSERT INTO grille_version(code,numero,libelle,auteur_id) VALUES('ORAL-EMBA',(SELECT COALESCE(max(numero),0)+1 FROM grille_version WHERE code='ORAL-EMBA'),'Grille de l’entretien oral',$1) RETURNING id",
      [author],
    )
  ).rows[0];
  const criteria = [
    ["presentation", "Présentation du parcours", 5, false],
    ["echange", "Qualité de l’échange et argumentation", 6, false],
    ["projet", "Projet professionnel et motivation", 9, true],
  ];
  for (const [ordre, [code, libelle, points, commentaire]] of criteria.entries())
    await c.query(
      "INSERT INTO critere(grille_version_id,code,libelle,note_min,note_max,coefficient,ordre,commentaire_requis) VALUES($1,$2,$3,0,$4,1,$5,$6)",
      [g.id, code, libelle, points, ordre, commentaire],
    );
  await c.query(
    "UPDATE grille_version SET etat='publie',publie_le=now(),revision=1 WHERE id=$1",
    [g.id],
  );
  return g.id;
}
