import PDFDocument from "pdfkit";
export async function seedM2(c, ids, campaign, form) {
  const author = ids["fonctionnel@example.test"];
  if (
    !(
      await c.query(
        "SELECT 1 FROM grille_version WHERE code='ESSAI-M2' LIMIT 1",
      )
    ).rows[0]
  ) {
    const g = (
      await c.query(
        "INSERT INTO grille_version(code,numero,libelle,auteur_id) VALUES('ESSAI-M2',1,'Grille fictive de recette M2',$1) RETURNING id",
        [author],
      )
    ).rows[0];
    await c.query(
      "INSERT INTO critere(grille_version_id,code,libelle,note_min,note_max,coefficient,ordre,commentaire_requis) VALUES($1,'analyse','Analyse (essai)',0,20,2,0,true),($1,'expression','Expression (essai)',0,10,1,1,false)",
      [g.id],
    );
    await c.query(
      "UPDATE grille_version SET etat='publie',publie_le=now(),revision=1 WHERE id=$1",
      [g.id],
    );
  }
  await c.query(
    "INSERT INTO modele_message(code,version,objet,corps,publie_le) VALUES('convocation',1,'Convocation au concours EMBA · ESSAI FICTIF','Vous êtes invité à vous présenter au lieu et à la date indiqués. Modèle fictif pour la recette, à faire approuver par ISCAE.',now()) ON CONFLICT(code,version) DO NOTHING",
  );
  const candidate = (
    await c.query("SELECT id FROM candidat WHERE compte_id=$1", [
      ids["concours@example.test"],
    ])
  ).rows[0];
  if (
    (
      await c.query(
        "SELECT 1 FROM candidature WHERE candidat_id=$1 AND campagne_id=$2",
        [candidate.id, campaign.id],
      )
    ).rows[0]
  )
    return;
  const dossier = (
    await c.query(
      "INSERT INTO candidature(candidat_id,campagne_id,formulaire_version_id) VALUES($1,$2,$3) RETURNING id",
      [candidate.id, campaign.id, form.id],
    )
  ).rows[0];
  const answers = {
    nom: "Fictive",
    prenom: "Amal",
    telephone: "+212600000000",
    degree: "Master fictif",
    school: "Université fictive Atlas",
    year: 2024,
    experience: 8,
    motivation: "Dossier fictif créé uniquement pour la recette du concours.",
    exactitude: true,
  };
  const questions = (
    await c.query(
      "SELECT id,code FROM question_version WHERE formulaire_version_id=$1",
      [form.id],
    )
  ).rows;
  for (const q of questions)
    if (q.code in answers)
      await c.query(
        "INSERT INTO reponse(candidature_id,question_version_id,formulaire_version_id,valeur) VALUES($1,$2,$3,$4::jsonb)",
        [dossier.id, q.id, form.id, JSON.stringify(answers[q.code])],
      );
  const pdf = await new Promise((resolve) => {
    const doc = new PDFDocument(),
      chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.text("Document fictif de recette M2 - aucune donnee reelle.");
    doc.end();
  });
  const categories = (
    await c.query(
      "SELECT * FROM categorie_piece_version WHERE formulaire_version_id=$1 AND obligatoire",
      [form.id],
    )
  ).rows;
  const pieces = [];
  for (const cat of categories) {
    const p = (
      await c.query(
        "INSERT INTO piece(candidature_id,categorie_version_id,formulaire_version_id,nom_original,mime,octets,contenu,etat_verification,verifie_par,verifie_le,commentaire) VALUES($1,$2,$3,$4,'application/pdf',$5,$6,'conforme',$7,now(),'Document fictif de recette') RETURNING id,categorie_version_id,nom_original,mime,octets",
        [
          dossier.id,
          cat.id,
          form.id,
          cat.code + "-fictif.pdf",
          pdf.length,
          pdf,
          ids["coordination@example.test"],
        ],
      )
    ).rows[0];
    pieces.push(p);
  }
  const deposit = (
    await c.query(
      "INSERT INTO depot(candidature_id,formulaire_version_id,numero,instantane) VALUES($1,$2,1,$3::jsonb) RETURNING id",
      [dossier.id, form.id, JSON.stringify({ answers, pieces })],
    )
  ).rows[0];
  await c.query(
    "UPDATE candidature SET statut='recevable',revision=3,depose_le=now() WHERE id=$1",
    [dossier.id],
  );
  for (const [before, after, actor] of [
    ["brouillon", "soumis", ids["concours@example.test"]],
    ["soumis", "en_verification", ids["coordination@example.test"]],
    ["en_verification", "recevable", ids["coordination@example.test"]],
  ])
    await c.query(
      "INSERT INTO historique_statut(candidature_id,acteur_id,ancien,nouveau,motif) VALUES($1,$2,$3,$4,'Fixture fictive M2 · décision non officielle')",
      [dossier.id, actor, before, after],
    );
  await c.query(
    "INSERT INTO message_sortant(destinataire_id,type,dedup_cle) VALUES($1,'accuse_depot',$2)",
    [ids["concours@example.test"], deposit.id],
  );
  await c.query(
    "INSERT INTO audit(acteur_id,action,cible_type,cible_id) VALUES($1,'fixture_m2_creee','candidature',$2)",
    [author, dossier.id],
  );
}
