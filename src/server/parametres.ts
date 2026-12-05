/**
 * Paramètres de l’administrateur et photos de profil.
 */
import type { Actor } from "./auth.ts";
import { query, transaction } from "./db.ts";
import { requireAdmin } from "./accounts.ts";
import { ensure } from "./errors.ts";
import { authorized } from "./m1.ts";

const DEMO_KEY = "mode_demonstration";

/** L’administrateur autorise-t-il le bouton « mode démonstration » ? Oui par défaut. */
export async function demoAllowedByAdmin() {
  const [row] = await query("SELECT valeur FROM parametre WHERE cle=$1", [
    DEMO_KEY,
  ]);
  return row ? row.valeur?.actif !== false : true;
}

export async function readDemoSetting(actor: Actor) {
  requireAdmin(actor);
  const [row] = await query(
    `SELECT p.valeur, p.modifie_le, u.name AS modifie_par
     FROM parametre p LEFT JOIN "user" u ON u.id=p.modifie_par WHERE p.cle=$1`,
    [DEMO_KEY],
  );
  return {
    actif: row ? row.valeur?.actif !== false : true,
    // Sans DEMO_SEED_ENABLED, il n’y a pas de comptes fictifs : le mode reste indisponible.
    disponible: process.env.DEMO_SEED_ENABLED === "true",
    modifieLe: row?.modifie_le ?? null,
    modifiePar: row?.modifie_par ?? null,
  };
}

export async function saveDemoSetting(actor: Actor, actif: boolean) {
  requireAdmin(actor);
  await transaction(async (c) => {
    await c.query(
      `INSERT INTO parametre(cle,valeur,modifie_le,modifie_par) VALUES($1,$2::jsonb,now(),$3)
       ON CONFLICT(cle) DO UPDATE SET valeur=EXCLUDED.valeur,modifie_le=now(),modifie_par=EXCLUDED.modifie_par`,
      [DEMO_KEY, JSON.stringify({ actif }), actor.id],
    );
    await c.query(
      "INSERT INTO audit(acteur_id,action,cible_type,cible_id) VALUES($1,$2,'parametre',$1)",
      [
        actor.id,
        actif ? "mode_demonstration_active" : "mode_demonstration_desactive",
      ],
    );
  });
  return readDemoSetting(actor);
}

/* ---------- Photos de profil ---------- */

const MAX_PHOTO = 2 * 1024 * 1024;
function imageType(bytes: Buffer) {
  if (
    bytes
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  )
    return "image/png";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return "image/jpeg";
  if (
    bytes.subarray(0, 4).toString("latin1") === "RIFF" &&
    bytes.subarray(8, 12).toString("latin1") === "WEBP"
  )
    return "image/webp";
  return null;
}
/**
 * Retire les métadonnées EXIF d’un JPEG (segments APP1), qui peuvent contenir
 * la position GPS de la prise de vue. Le reste de l’image est conservé tel quel.
 */
export function stripJpegMetadata(bytes: Buffer) {
  const parts: Buffer[] = [bytes.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= bytes.length && bytes[i] === 0xff) {
    const marker = bytes[i + 1];
    if (marker === 0xda) break; // début de l’image compressée
    const length = bytes.readUInt16BE(i + 2);
    if (length < 2 || i + 2 + length > bytes.length) return bytes;
    if (marker !== 0xe1) parts.push(bytes.subarray(i, i + 2 + length));
    i += 2 + length;
  }
  parts.push(bytes.subarray(i));
  return Buffer.concat(parts);
}

export async function savePhoto(actor: Actor, file: File) {
  ensure(file.size > 0, 400, "FICHIER_VIDE", "Le fichier est vide.");
  ensure(
    file.size <= MAX_PHOTO,
    413,
    "PHOTO_TROP_LOURDE",
    "La photo dépasse 2 Mo. Choisissez une image plus légère.",
  );
  let bytes: Buffer = Buffer.from(await file.arrayBuffer());
  const mime = imageType(bytes);
  ensure(
    mime,
    415,
    "FORMAT_PHOTO",
    "Format non accepté : choisissez une photo JPEG, PNG ou WebP.",
  );
  if (mime === "image/jpeg") bytes = stripJpegMetadata(bytes);
  await query(
    `INSERT INTO photo_profil(compte_id,mime,octets,contenu,modifie_le) VALUES($1,$2,$3,$4,now())
     ON CONFLICT(compte_id) DO UPDATE SET mime=EXCLUDED.mime,octets=EXCLUDED.octets,contenu=EXCLUDED.contenu,modifie_le=now()`,
    [actor.id, mime, bytes.length, bytes],
  );
  return { ok: true };
}

export async function deletePhoto(actor: Actor) {
  await query("DELETE FROM photo_profil WHERE compte_id=$1", [actor.id]);
  return { ok: true };
}

/** Photo du compte connecté. */
export async function ownPhoto(actor: Actor) {
  const [row] = await query(
    "SELECT mime,contenu FROM photo_profil WHERE compte_id=$1",
    [actor.id],
  );
  ensure(row, 404, "PHOTO_ABSENTE", "Aucune photo.");
  return row as { mime: string; contenu: Buffer };
}

/** Lecture interne : à n’appeler qu’après un contrôle d’accès. */
async function candidatePhoto(compteId: string) {
  const [row] = await query(
    "SELECT mime,contenu FROM photo_profil WHERE compte_id=$1",
    [compteId],
  );
  ensure(row, 404, "PHOTO_ABSENTE", "Aucune photo.");
  return row as { mime: string; contenu: Buffer };
}

/** Photo du candidat d’un dossier, avec exactement le droit d’accès au dossier. */
export async function applicationPhoto(actor: Actor, candidatureId: string) {
  const compteId = await transaction(async (c) => {
    const row = await authorized(c, actor, candidatureId);
    return (
      await c.query("SELECT compte_id FROM candidat WHERE id=$1", [
        row.candidat_id,
      ])
    ).rows[0]?.compte_id as string | undefined;
  });
  ensure(compteId, 404, "PHOTO_ABSENTE", "Aucune photo.");
  return candidatePhoto(compteId);
}
