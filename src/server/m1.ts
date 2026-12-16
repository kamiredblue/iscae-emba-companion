import { createHash } from "node:crypto";
import type { PoolClient } from "pg";
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { ensure } from "./errors.ts";
import { validatedAnswers } from "./validation.ts";
import type { Question } from "../lib/m1-types.ts";
import { alternativesMissing, identityKey } from "../lib/dossier.ts";

/** Fichier courant d’une pièce `p` : ni remplacé par un plus récent, ni retiré. */
export const PIECE_COURANTE =
  "NOT EXISTS(SELECT 1 FROM piece n WHERE n.remplace_id=p.id) AND p.retire_le IS NULL";
/** Nombre de fichiers au plus dans une catégorie « multiple ». */
export const MAX_FICHIERS = 10;

export async function audit(
  client: PoolClient,
  actor: Actor,
  action: string,
  id: string,
) {
  await client.query(
    "INSERT INTO audit(acteur_id,action,cible_type,cible_id) VALUES($1,$2,'candidature',$3)",
    [actor.id, action, id],
  );
}
export async function authorized(
  client: PoolClient,
  actor: Actor,
  id: string,
  lock = false,
) {
  const { rows } = await client.query(
    `SELECT d.*,c.ouverture,c.cloture,c.ouverte,now() AS maintenant FROM candidature d JOIN campagne c ON c.id=d.campagne_id
    WHERE d.id=$1 AND (d.candidat_id=$2 OR ($3 AND d.statut<>'brouillon' AND EXISTS(SELECT 1 FROM perimetre_coord p WHERE p.compte_id=$4 AND p.campagne_id=d.campagne_id))) ${lock ? "FOR UPDATE OF d" : ""}`,
    [
      id,
      actor.roles.includes("candidat") ? actor.candidateId : null,
      actor.roles.includes("coordination"),
      actor.id,
    ],
  );
  ensure(
    rows[0],
    404,
    "DOSSIER_INTROUVABLE",
    "Dossier introuvable ou inaccessible.",
  );
  return rows[0];
}
export async function writable(
  client: PoolClient,
  actor: Actor,
  row: Record<string, unknown>,
  revision: number,
) {
  ensure(
    actor.roles.includes("candidat") && row.candidat_id === actor.candidateId,
    403,
    "PROPRIETAIRE_REQUIS",
    "Seul le candidat propriétaire peut modifier le dossier.",
  );
  ensure(
    ["brouillon", "incomplet"].includes(String(row.statut)),
    409,
    "DOSSIER_VERROUILLE",
    "Ce dossier est en lecture seule.",
  );
  ensure(
    row.revision === revision,
    409,
    "REVISION_INVALIDE",
    "Le dossier a changé. Rechargez-le et relisez les valeurs avant de réessayer.",
  );
  const now = new Date(row.maintenant as string).getTime();
  // Une session fermée par la coordination n’accepte plus de modification.
  let open =
    row.ouverte !== false &&
    now >= new Date(row.ouverture as string).getTime() &&
    now < new Date(row.cloture as string).getTime();
  if (row.statut === "incomplet") {
    const { rows } = await client.query(
      "SELECT 1 FROM complement WHERE candidature_id=$1 AND etat='ouvert' AND echeance>now()",
      [row.id],
    );
    open = !!rows[0];
  }
  ensure(
    open,
    422,
    "PERIODE_FERMEE",
    "La période de modification ou de complément est fermée.",
  );
}
export async function definitions(client: PoolClient, version: string) {
  return (
    await client.query<Question>(
      "SELECT * FROM question_version WHERE formulaire_version_id=$1 ORDER BY ordre,id",
      [version],
    )
  ).rows;
}
export async function answersFor(client: PoolClient, id: string) {
  const { rows } = await client.query(
    "SELECT q.code,r.valeur FROM reponse r JOIN question_version q ON q.id=r.question_version_id WHERE r.candidature_id=$1",
    [id],
  );
  return Object.fromEntries(rows.map((r) => [r.code, r.valeur]));
}
export async function applyAnswers(
  client: PoolClient,
  row: Record<string, unknown>,
  questions: Question[],
  values: Record<string, unknown>,
) {
  const validated = validatedAnswers(
    questions,
    values,
    false,
    await answersFor(client, row.id as string),
  );
  for (const [code, value] of Object.entries(validated))
    await client.query(
      `INSERT INTO reponse(candidature_id,question_version_id,formulaire_version_id,valeur) VALUES($1,$2,$3,$4::jsonb)
    ON CONFLICT(candidature_id,question_version_id) DO UPDATE SET valeur=EXCLUDED.valeur`,
      [
        row.id,
        questions.find((q) => q.code === code)!.id,
        row.formulaire_version_id,
        JSON.stringify(value),
      ],
    );
  if (
    questions.some(
      (q) =>
        q.options?.cleUnique &&
        (q.code in validated || q.options.cleUnique.type in validated),
    )
  )
    await identityAvailable(
      client,
      row,
      questions,
      await answersFor(client, String(row.id)),
    );
  await client.query("UPDATE candidature SET revision=revision+1 WHERE id=$1", [
    row.id,
  ]);
  return Number(row.revision) + 1;
}
const IDENTITE_DEJA_UTILISEE =
  "Ce numéro de pièce d’identité figure déjà sur une candidature déposée pour cette campagne. Une même personne ne peut déposer qu’une seule candidature par campagne, même avec un autre compte. S’il s’agit d’une erreur, contactez la coordination.";
/** Refuse un numéro de pièce d’identité déjà porté par une autre candidature déposée. */
async function identityAvailable(
  client: PoolClient,
  row: Record<string, unknown>,
  questions: Question[],
  answers: Record<string, unknown>,
) {
  const key = identityKey(questions, answers);
  if (!key) return;
  const { rows } = await client.query(
    "SELECT 1 FROM cle_identite WHERE campagne_id=$1 AND type=$2 AND numero=$3 AND candidature_id<>$4",
    [row.campagne_id, key.type, key.numero, row.id],
  );
  ensure(!rows[0], 409, "IDENTITE_DEJA_UTILISEE", IDENTITE_DEJA_UTILISEE);
}
/**
 * Au dépôt : réserve le numéro de pièce d’identité pour ce dossier. La contrainte
 * d’unicité de PostgreSQL arbitre deux dépôts simultanés avec le même numéro.
 */
async function reserveIdentity(
  client: PoolClient,
  row: Record<string, unknown>,
  questions: Question[],
  answers: Record<string, unknown>,
) {
  const key = identityKey(questions, answers);
  if (key === undefined) return;
  ensure(
    key,
    422,
    "CHAMP_REQUIS",
    "Pièce d’identité : indiquez son type et son numéro.",
  );
  await client.query("DELETE FROM cle_identite WHERE candidature_id=$1", [
    row.id,
  ]);
  const { rows } = await client.query(
    "INSERT INTO cle_identite(campagne_id,type,numero,candidature_id) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING 1",
    [row.campagne_id, key.type, key.numero, row.id],
  );
  ensure(rows[0], 409, "IDENTITE_DEJA_UTILISEE", IDENTITE_DEJA_UTILISEE);
}
export async function openCampaigns() {
  return query(
    `SELECT c.id,c.code,c.libelle,c.annee,c.ouverture,c.cloture,f.numero FROM campagne c JOIN formulaire_version f ON f.campagne_id=c.id AND f.etat='publie' WHERE c.ouverte AND now()>=c.ouverture AND now()<c.cloture ORDER BY c.annee DESC NULLS LAST,c.ouverture DESC`,
  );
}
export async function createApplication(actor: Actor, campaignId: string) {
  ensure(
    actor.roles.includes("candidat") && actor.candidateId,
    403,
    "ROLE_REQUIS",
    "Un compte candidat est nécessaire.",
  );
  return transaction(async (client) => {
    const existing = await client.query(
      "SELECT id FROM candidature WHERE candidat_id=$1 AND campagne_id=$2",
      [actor.candidateId, campaignId],
    );
    if (existing.rows[0]) return existing.rows[0];
    const { rows } = await client.query(
      `SELECT f.id FROM formulaire_version f JOIN campagne c ON c.id=f.campagne_id WHERE c.id=$1 AND f.etat='publie' AND c.ouverte AND now()>=c.ouverture AND now()<c.cloture FOR SHARE OF f,c`,
      [campaignId],
    );
    ensure(
      rows[0],
      422,
      "CAMPAGNE_FERMEE",
      "Les candidatures de cette session sont fermées.",
    );
    const created = await client.query(
      `INSERT INTO candidature(candidat_id,campagne_id,formulaire_version_id) VALUES($1,$2,$3)
      ON CONFLICT(candidat_id,campagne_id) DO NOTHING RETURNING id`,
      [actor.candidateId, campaignId, rows[0].id],
    );
    const row =
      created.rows[0] ||
      (
        await client.query(
          "SELECT id FROM candidature WHERE candidat_id=$1 AND campagne_id=$2",
          [actor.candidateId, campaignId],
        )
      ).rows[0];
    if (created.rows[0]) {
      await client.query(
        "INSERT INTO historique_statut(candidature_id,acteur_id,nouveau) VALUES($1,$2,'brouillon')",
        [row.id, actor.id],
      );
      await audit(client, actor, "creation", row.id);
    }
    return row;
  });
}
export async function listApplications(
  actor: Actor,
  search: {
    statut?: string;
    q?: string;
    limit: number;
    cursor?: string;
    campagneId?: string;
  },
) {
  const rows = await query(
    `SELECT d.id,d.statut,d.revision,d.cree_le,d.depose_le,d.campagne_id,c.libelle AS campagne,c.annee,ca.code_candidat,u.name AS candidate_name,u.email AS candidate_email,(SELECT floor(extract(epoch FROM p.modifie_le))::text FROM photo_profil p WHERE p.compte_id=ca.compte_id) AS candidate_photo
    FROM candidature d JOIN campagne c ON c.id=d.campagne_id JOIN candidat ca ON ca.id=d.candidat_id JOIN "user" u ON u.id=ca.compte_id
    WHERE (d.candidat_id=$1 OR ($2 AND d.statut<>'brouillon' AND EXISTS(SELECT 1 FROM perimetre_coord p WHERE p.compte_id=$3 AND p.campagne_id=d.campagne_id)))
    AND ($4::text IS NULL OR d.statut=$4) AND ($5::text IS NULL OR u.name ILIKE '%'||$5||'%' OR ca.code_candidat ILIKE '%'||$5||'%')
    AND ($6::uuid IS NULL OR d.id<$6) AND ($8::uuid IS NULL OR d.campagne_id=$8) ORDER BY d.id DESC LIMIT $7`,
    [
      actor.roles.includes("candidat") ? actor.candidateId : null,
      actor.roles.includes("coordination"),
      actor.id,
      search.statut || null,
      search.q || null,
      search.cursor || null,
      search.limit + 1,
      search.campagneId || null,
    ],
  );
  return {
    items: rows.slice(0, search.limit),
    nextCursor: rows.length > search.limit ? rows[search.limit - 1].id : null,
  };
}
export async function readApplication(actor: Actor, id: string) {
  return transaction(async (client) => {
    const row = await authorized(client, actor, id, true);
    const { rows: detail } = await client.query(
      `SELECT c.libelle AS campagne,f.numero AS numero_version,ca.code_candidat,u.name AS candidate_name,u.email AS candidate_email,(SELECT floor(extract(epoch FROM p.modifie_le))::text FROM photo_profil p WHERE p.compte_id=ca.compte_id) AS candidate_photo
      FROM campagne c JOIN formulaire_version f ON f.campagne_id=c.id JOIN candidat ca ON ca.id=$1 JOIN "user" u ON u.id=ca.compte_id WHERE f.id=$2`,
      [row.candidat_id, row.formulaire_version_id],
    );
    let editable = false;
    try {
      await writable(client, actor, row, row.revision);
      editable = true;
    } catch (error) {
      if (!(error instanceof Error) || !("status" in error)) throw error;
    }
    const questions = await definitions(client, row.formulaire_version_id);
    const categories = (
      await client.query(
        "SELECT id,code,libelle,obligatoire,formats,max_octets,multiple FROM categorie_piece_version WHERE formulaire_version_id=$1 ORDER BY code",
        [row.formulaire_version_id],
      )
    ).rows;
    const pieces = (
      await client.query(
        `SELECT p.id,p.categorie_version_id,p.nom_original,p.mime,p.octets,p.depose_le,p.etat_verification,p.commentaire FROM piece p
      WHERE p.candidature_id=$1 AND ${PIECE_COURANTE} ORDER BY p.depose_le`,
        [id],
      )
    ).rows;
    const history = (
      await client.query(
        "SELECT id,ancien,nouveau,motif,date_action FROM historique_statut WHERE candidature_id=$1 ORDER BY date_action,id",
        [id],
      )
    ).rows;
    const complements = (
      await client.query(
        "SELECT id,demande,echeance,etat,reponse_texte FROM complement WHERE candidature_id=$1 ORDER BY cree_le DESC",
        [id],
      )
    ).rows;
    return {
      id: row.id,
      candidat_id: row.candidat_id,
      campagne_id: row.campagne_id,
      formulaire_version_id: row.formulaire_version_id,
      statut: row.statut,
      revision: row.revision,
      cree_le: row.cree_le,
      depose_le: row.depose_le,
      ...detail[0],
      editable,
      questions,
      categories,
      answers: await answersFor(client, id),
      pieces,
      history,
      complements,
    };
  });
}
export async function saveAnswers(
  actor: Actor,
  id: string,
  revision: number,
  answers: Record<string, unknown>,
) {
  return transaction(async (client) => {
    const row = await authorized(client, actor, id, true);
    await writable(client, actor, row, revision);
    const next = await applyAnswers(
      client,
      row,
      await definitions(client, row.formulaire_version_id),
      answers,
    );
    await audit(client, actor, "reponses_enregistrees", id);
    return { id, revision: next };
  });
}
function fileMime(bytes: Buffer) {
  if (
    bytes.subarray(0, 5).toString() === "%PDF-" &&
    bytes.subarray(-1024).includes(Buffer.from("%%EOF"))
  )
    return "application/pdf";
  if (
    bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  )
    return "image/png";
  if (
    bytes[0] === 255 &&
    bytes[1] === 216 &&
    bytes[2] === 255 &&
    bytes[bytes.length - 2] === 255 &&
    bytes[bytes.length - 1] === 217
  )
    return "image/jpeg";
  return undefined;
}
export async function uploadPiece(
  actor: Actor,
  id: string,
  revision: number,
  categoryId: string,
  file: File,
) {
  ensure(
    file.size > 0 && file.size <= 5242880,
    413,
    "FICHIER_TROP_VOLUMINEUX",
    "Le fichier doit contenir entre 1 octet et 5 Mo.",
  );
  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = fileMime(bytes);
  ensure(
    mime,
    415,
    "FORMAT_INTERDIT",
    "Le contenu doit être un PDF, PNG ou JPEG reconnu.",
  );
  const name =
    file.name.replace(/[\x00-\x1f\x7f\\/]/g, "_").slice(0, 180) || "document";
  return transaction(async (client) => {
    const row = await authorized(client, actor, id, true);
    await writable(client, actor, row, revision);
    const { rows } = await client.query(
      "SELECT * FROM categorie_piece_version WHERE id=$1 AND formulaire_version_id=$2",
      [categoryId, row.formulaire_version_id],
    );
    ensure(
      rows[0],
      422,
      "CATEGORIE_INTERDITE",
      "Catégorie absente de la version du dossier.",
    );
    ensure(
      rows[0].formats.includes(mime) && bytes.length <= rows[0].max_octets,
      415,
      "FORMAT_INTERDIT",
      "Format ou taille non autorisé pour cette catégorie.",
    );
    const previous = await client.query(
      `SELECT p.id FROM piece p WHERE p.candidature_id=$1 AND p.categorie_version_id=$2 AND ${PIECE_COURANTE} ORDER BY p.depose_le FOR UPDATE`,
      [id, categoryId],
    );
    // Catégorie « multiple » (attestations de travail…) : le fichier s’ajoute aux autres.
    const multiple = rows[0].multiple === true;
    ensure(
      !multiple || previous.rows.length < MAX_FICHIERS,
      422,
      "TROP_DE_FICHIERS",
      `${MAX_FICHIERS} fichiers au plus pour « ${rows[0].libelle} ». Retirez-en un avant d’en ajouter un autre.`,
    );
    const added = await client.query(
      `INSERT INTO piece(candidature_id,categorie_version_id,formulaire_version_id,nom_original,mime,octets,contenu,remplace_id)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
      [
        id,
        categoryId,
        row.formulaire_version_id,
        name,
        mime,
        bytes.length,
        bytes,
        multiple ? null : previous.rows[0]?.id || null,
      ],
    );
    await client.query(
      "UPDATE candidature SET revision=revision+1 WHERE id=$1",
      [id],
    );
    await audit(client, actor, "piece_ajoutee", id);
    return { id: added.rows[0].id, revision: revision + 1 };
  });
}
/**
 * Retire un fichier joint (erreur de fichier, attestation en trop…) tant que le
 * dossier est modifiable. Le fichier reste en base pour l’historique.
 */
export async function withdrawPiece(actor: Actor, pieceId: string, revision: number) {
  return transaction(async (client) => {
    const piece = (
      await client.query("SELECT candidature_id FROM piece WHERE id=$1", [pieceId])
    ).rows[0];
    ensure(piece, 404, "PIECE_INTROUVABLE", "Pièce introuvable.");
    const row = await authorized(client, actor, piece.candidature_id, true);
    await writable(client, actor, row, revision);
    const done = await client.query(
      `UPDATE piece p SET retire_le=now() WHERE p.id=$1 AND ${PIECE_COURANTE} RETURNING p.id`,
      [pieceId],
    );
    ensure(done.rows[0], 409, "PIECE_DEJA_RETIREE", "Ce fichier a déjà été retiré ou remplacé.");
    await client.query("UPDATE candidature SET revision=revision+1 WHERE id=$1", [row.id]);
    await audit(client, actor, "piece_retiree", String(row.id));
    return { id: pieceId, revision: revision + 1 };
  });
}
export async function downloadPiece(actor: Actor, id: string) {
  return transaction(async (client) => {
    const { rows } = await client.query(
      "SELECT candidature_id FROM piece WHERE id=$1",
      [id],
    );
    ensure(rows[0], 404, "PIECE_INTROUVABLE", "Pièce introuvable.");
    await authorized(client, actor, rows[0].candidature_id);
    const piece = (
      await client.query(
        "SELECT nom_original,mime,contenu FROM piece WHERE id=$1",
        [id],
      )
    ).rows[0];
    await audit(client, actor, "piece_consultee", rows[0].candidature_id);
    return piece;
  });
}
export async function coordinationOnly(
  client: PoolClient,
  actor: Actor,
  row: Record<string, unknown>,
) {
  const scoped = await client.query(
    "SELECT 1 FROM perimetre_coord WHERE compte_id=$1 AND campagne_id=$2",
    [actor.id, row.campagne_id],
  );
  ensure(
    actor.roles.includes("coordination") && scoped.rows[0],
    403,
    "DROIT_INSTRUCTION_REQUIS",
    "Instruction réservée à la coordination habilitée pour cette campagne.",
  );
}
export async function verifyPiece(
  actor: Actor,
  id: string,
  etat: string,
  commentaire: string,
) {
  return transaction(async (client) => {
    const piece = (
      await client.query("SELECT candidature_id FROM piece WHERE id=$1", [id])
    ).rows[0];
    ensure(piece, 404, "PIECE_INTROUVABLE", "Pièce introuvable.");
    const row = await authorized(client, actor, piece.candidature_id, true);
    await coordinationOnly(client, actor, row);
    ensure(
      row.statut === "en_verification",
      409,
      "ETAT_INVALIDE",
      "Prenez le dossier en vérification avant de contrôler les pièces.",
    );
    await client.query(
      "UPDATE piece SET etat_verification=$1,commentaire=$2,verifie_par=$3,verifie_le=now() WHERE id=$4",
      [etat, commentaire, actor.id, id],
    );
    await client.query(
      "UPDATE candidature SET revision=revision+1 WHERE id=$1",
      [row.id],
    );
    await audit(client, actor, "piece_verifiee", String(row.id));
    return { id, etat };
  });
}
const COMPLEMENT_PAR_DEFAUT =
  "La coordination vous demande de compléter ou de corriger votre dossier (réponses ou pièces). Contactez-la si vous avez besoin de précisions.";
export async function changeStatus(
  actor: Actor,
  id: string,
  revision: number,
  statut: string,
  motif: string,
  echeance?: string,
) {
  return transaction(async (client) => {
    const row = await authorized(client, actor, id, true);
    await coordinationOnly(client, actor, row);
    ensure(
      row.revision === revision,
      409,
      "REVISION_INVALIDE",
      "Le dossier a changé. Rechargez-le.",
    );
    const transitions: Record<string, string[]> = {
      soumis: ["en_verification"],
      en_verification: ["incomplet", "recevable", "non_recevable"],
    };
    ensure(
      transitions[row.statut]?.includes(statut),
      422,
      "TRANSITION_INTERDITE",
      "Transition de statut non autorisée.",
    );
    // Le message est facultatif pour toutes les décisions.
    motif = motif.trim();
    if (statut === "incomplet") {
      // Sans date choisie, le candidat dispose de 14 jours (délai à valider par l’ISCAE).
      const limit = echeance
        ? new Date(echeance)
        : new Date(new Date(row.maintenant).getTime() + 14 * 86400000);
      ensure(
        limit.getTime() > new Date(row.maintenant).getTime(),
        422,
        "ECHEANCE_REQUISE",
        "La date limite du complément doit être dans le futur.",
      );
      await client.query(
        "INSERT INTO complement(candidature_id,auteur_id,demande,echeance) VALUES($1,$2,$3,$4)",
        [id, actor.id, motif || COMPLEMENT_PAR_DEFAUT, limit.toISOString()],
      );
    }
    await client.query(
      "UPDATE candidature SET statut=$1,revision=revision+1 WHERE id=$2",
      [statut, id],
    );
    await client.query(
      "INSERT INTO historique_statut(candidature_id,acteur_id,ancien,nouveau,motif) VALUES($1,$2,$3,$4,$5)",
      [id, actor.id, row.statut, statut, motif || null],
    );
    await audit(client, actor, "statut_modifie", id);
    return { id, statut, revision: revision + 1 };
  });
}
export async function submitApplication(
  actor: Actor,
  id: string,
  revision: number,
  key: string,
  confirmed: boolean,
  message = "",
) {
  ensure(
    confirmed,
    422,
    "CONFIRMATION_REQUISE",
    "Confirmez explicitement le dépôt après relecture.",
  );
  const fingerprint = createHash("sha256")
    .update(JSON.stringify({ id, revision, confirmed, message }))
    .digest("hex");
  return transaction(async (client) => {
    const row = await authorized(client, actor, id, true);
    ensure(
      actor.roles.includes("candidat") && row.candidat_id === actor.candidateId,
      403,
      "PROPRIETAIRE_REQUIS",
      "Seul le candidat propriétaire peut déposer.",
    );
    const prior = (
      await client.query(
        "SELECT * FROM idempotence WHERE compte_id=$1 AND operation=$2 AND cle=$3",
        [actor.id, "depot:" + id, key],
      )
    ).rows[0];
    if (prior) {
      ensure(
        prior.empreinte === fingerprint,
        409,
        "CLE_REUTILISEE",
        "La clé de dépôt a déjà été utilisée pour une autre demande.",
      );
      return prior.reponse;
    }
    await writable(client, actor, row, revision);
    const questions = await definitions(client, row.formulaire_version_id);
    const answers = await answersFor(client, id);
    validatedAnswers(questions, answers, true);
    await reserveIdentity(client, row, questions, answers);
    const current = (
      await client.query(
        `SELECT c.id,c.code,c.libelle,EXISTS(SELECT 1 FROM piece p WHERE p.candidature_id=$2 AND p.categorie_version_id=c.id AND ${PIECE_COURANTE}) AS jointe
        FROM categorie_piece_version c WHERE c.formulaire_version_id=$1`,
        [row.formulaire_version_id, id],
      )
    ).rows;
    const either = alternativesMissing(
      questions,
      answers,
      current,
      current.filter((c) => c.jointe).map((c) => ({ categorie_version_id: c.id })),
    );
    ensure(
      !either.length,
      422,
      "CHAMP_REQUIS",
      either
        .map((e) => e.libelle + " : écrivez-la dans le formulaire ou joignez la pièce « " + e.piece + " ».")
        .join(" "),
    );
    const missing = await client.query(
      `SELECT c.libelle FROM categorie_piece_version c WHERE c.formulaire_version_id=$1 AND c.obligatoire
      AND NOT EXISTS(SELECT 1 FROM piece p WHERE p.candidature_id=$2 AND p.categorie_version_id=c.id AND ${PIECE_COURANTE})`,
      [row.formulaire_version_id, id],
    );
    ensure(
      !missing.rows.length,
      422,
      "PIECES_MANQUANTES",
      "Pièces obligatoires manquantes : " +
        missing.rows.map((r) => r.libelle).join(", "),
    );
    const pieces = (
      await client.query(
        `SELECT p.id,p.categorie_version_id,p.nom_original,p.mime,p.octets FROM piece p WHERE p.candidature_id=$1 AND ${PIECE_COURANTE}`,
        [id],
      )
    ).rows;
    const numero =
      Number(
        (
          await client.query(
            "SELECT count(*) AS n FROM depot WHERE candidature_id=$1",
            [id],
          )
        ).rows[0].n,
      ) + 1;
    const deposited = (
      await client.query(
        "INSERT INTO depot(candidature_id,formulaire_version_id,numero,instantane) VALUES($1,$2,$3,$4::jsonb) RETURNING id",
        [
          id,
          row.formulaire_version_id,
          numero,
          JSON.stringify({ answers, pieces }),
        ],
      )
    ).rows[0];
    const statut = row.statut === "incomplet" ? "en_verification" : "soumis";
    if (row.statut === "incomplet")
      await client.query(
        "UPDATE complement SET etat='repondu',reponse_depot_id=$1,reponse_texte=$2 WHERE candidature_id=$3 AND etat='ouvert'",
        [deposited.id, message, id],
      );
    await client.query(
      "UPDATE candidature SET statut=$1,revision=revision+1,depose_le=COALESCE(depose_le,now()) WHERE id=$2",
      [statut, id],
    );
    await client.query(
      "INSERT INTO historique_statut(candidature_id,acteur_id,ancien,nouveau) VALUES($1,$2,$3,$4)",
      [id, actor.id, row.statut, statut],
    );
    await client.query(
      "INSERT INTO message_sortant(destinataire_id,type,dedup_cle) VALUES($1,'accuse_depot',$2)",
      [actor.id, deposited.id],
    );
    await audit(client, actor, "depot_confirme", id);
    const result = { id, statut, revision: revision + 1, numeroDepot: numero };
    await client.query(
      "INSERT INTO idempotence(compte_id,operation,cle,empreinte,reponse) VALUES($1,$2,$3,$4,$5::jsonb)",
      [actor.id, "depot:" + id, key, fingerprint, JSON.stringify(result)],
    );
    return result;
  });
}
