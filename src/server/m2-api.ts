import { z } from "zod";
import type { Actor } from "./auth.ts";
import { AppError, ensure } from "./errors.ts";
import * as v from "./m2-validation.ts";
import * as grids from "./m2-grids.ts";
import * as p from "./m2-planning.ts";
import * as sessions from "./sessions.ts";
import * as ev from "./m2-evaluations.ts";
import * as ops from "./m2-operations.ts";
import * as r from "./m2-results.ts";
import { attachment, convocationPDF, convocationPreview, exportResults } from "./m2-exports.ts";
import { demoRequested } from "./mode-demonstration.ts";
import * as adm from "./admissions.ts";
import { preselectionSchema, sendConvocation, sendPreselection } from "./notifications.ts";
import * as modeles from "./modeles.ts";
import * as drive from "./drive.ts";
import { exportCandidates } from "./candidates-export.ts";
import { letterPreview } from "./admission-letter.ts";
import { preselectionEmail } from "./mail-templates.ts";
import { siteUrl } from "./outbox.ts";
import { fillTemplate } from "../lib/modeles.ts";
import { role } from "./m2-access.ts";

const rev = z.object({ revision: z.number().int().min(0) }).strict();
const filters = z.object({
  epreuveId: z.uuid().optional(),
  candidatureId: z.uuid().optional(),
  commissionId: z.uuid().optional(),
});
const statutFilter = z
  .enum(["", "soumis", "en_verification", "incomplet", "recevable", "non_recevable"])
  .default("");

/** Corps binaire borné (fichier Excel importé). */
async function bytesOf(request: Request, maximum: number) {
  ensure(
    Number(request.headers.get("content-length") || 0) <= maximum,
    413,
    "REQUETE_TROP_VOLUMINEUSE",
    "Fichier trop volumineux (10 Mo au maximum).",
  );
  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (reader)
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maximum) {
        await reader.cancel();
        throw new AppError(413, "REQUETE_TROP_VOLUMINEUSE", "Fichier trop volumineux (10 Mo au maximum).");
      }
      chunks.push(value);
    }
  ensure(size > 0, 400, "FICHIER_REQUIS", "Choisissez un fichier Excel.");
  return Buffer.concat(chunks);
}

export async function handleM2(
  request: Request,
  path: string[],
  actor: Actor,
  json: () => Promise<unknown>,
  ok: (data: unknown, status?: number) => Response,
): Promise<Response | null> {
  const method = request.method,
    route = path.join("/");
  const search = new URL(request.url).searchParams;
  const q = z
    .string()
    .max(100)
    .parse(search.get("q") || "");
  if (route === "me/admissions" && method === "GET")
    return ok(await adm.myAdmissions(actor));
  if (path[0] === "admissions" && path.length === 3 && path[2] === "lettre" && method === "GET")
    return adm.admissionLetter(
      actor,
      z.uuid().parse(path[1]),
      await demoRequested(request),
    );
  if (route === "concours/options" && method === "GET")
    return ok(await p.planningOptions(actor));

  /* -------------------- Candidatures : export Excel -------------------- */
  if (route === "candidatures/export" && method === "GET")
    return exportCandidates(
      actor,
      z
        .object({ campagneId: z.uuid(), statut: statutFilter, q: z.string().max(100).default("") })
        .parse(Object.fromEntries(search)),
    );

  /* --------------------------- Documents (drive) --------------------------- */
  if (path[0] === "documents") {
    if (path.length === 1 && method === "GET") return ok(await drive.driveRoot(actor));
    if (path[1] === "sessions" && path[2]) {
      const id = z.uuid().parse(path[2]);
      if (path.length === 3 && method === "GET") return ok(await drive.driveSession(actor, id, q));
      if (path.length === 4 && path[3] === "zip" && method === "GET")
        return drive.sessionZip(
          actor,
          id,
          await demoRequested(request),
          statutFilter.parse(search.get("statut") || ""),
        );
    }
    if (path[1] === "candidatures" && path[2]) {
      const id = z.uuid().parse(path[2]);
      if (path.length === 3 && method === "GET") return ok(await drive.driveCandidate(actor, id));
      if (path.length === 4 && path[3] === "zip" && method === "GET")
        return drive.candidateZip(actor, id, await demoRequested(request));
    }
  }

  /* --------------------------- Modèles de courriers --------------------------- */
  if (route === "modeles" && method === "GET") return ok(await modeles.listTemplates(actor));
  if (path[0] === "modeles" && path[1]) {
    const code = modeles.ensureCode(path[1]);
    if (path.length === 2 && method === "PUT")
      return ok(await modeles.saveTemplate(actor, code, await json()));
    if (path.length === 3 && path[2] === "apercu" && method === "POST") {
      role(actor, "coordination");
      const values = modeles.exampleValues;
      const body = await json();
      if (code === "preselection") {
        const c = modeles.parsedContent("preselection", body);
        const mail = preselectionEmail(
          {
            objet: fillTemplate(c.objet, values),
            message: fillTemplate(c.message, values),
            code: values.code,
            annee: values.annee,
          },
          siteUrl(),
        );
        return ok({ objet: mail.subject, html: mail.html.replace(/cid:logo@iscae/g, "/brand/iscae-logo-print.png") });
      }
      const pdf =
        code === "lettre_acceptation"
          ? await letterPreview(modeles.parsedContent(code, body), values)
          : await convocationPreview(code, modeles.parsedContent(code, body), values);
      return attachment(pdf, "application/pdf", `apercu-${code}.pdf`);
    }
  }

  /* ----------------------------- Grilles de l’oral ----------------------------- */
  if (route === "grilles" && method === "GET")
    return ok({ items: await grids.listGrids(actor, q) });
  if (route === "grilles" && method === "POST")
    return ok(
      await grids.createGrid(actor, v.createGridSchema.parse(await json())),
      201,
    );
  if (path[0] === "grilles" && path[1]) {
    const id = z.uuid().parse(path[1]);
    if (path.length === 2 && method === "GET")
      return ok(await grids.readGrid(actor, id));
    if (path.length === 2 && method === "PATCH")
      return ok(
        await grids.updateGrid(
          actor,
          id,
          v.updateGridSchema.parse(await json()),
        ),
      );
    if (path.length === 3 && path[2] === "publication" && method === "POST")
      return ok(
        await grids.publishGrid(actor, id, rev.parse(await json()).revision),
      );
  }

  /* ---------------------- Sessions (une par année universitaire) ---------------------- */
  if (route === "sessions-concours" && method === "GET")
    return ok({ items: await p.listSessions(actor, q) });
  if (route === "sessions-concours" && method === "POST")
    return ok(
      await sessions.createYear(actor, sessions.yearSchema.parse(await json())),
      201,
    );
  if (path[0] === "sessions-concours" && path[1]) {
    const id = z.uuid().parse(path[1]);
    const sub = path.slice(2).join("/");
    if (path.length === 2 && method === "GET")
      return ok(await p.readSession(actor, id));
    if (path.length === 2 && method === "PATCH")
      return ok(
        await p.updateSession(
          actor,
          id,
          v.updateSessionSchema.parse(await json()),
        ),
      );
    if (sub === "ouverture" && method === "PUT")
      return ok(
        await sessions.setYearOpen(
          actor,
          id,
          z.object({ ouverte: z.boolean() }).strict().parse(await json()).ouverte,
        ),
      );
    // 1. Présélection.
    if (sub === "preselection" && method === "POST")
      return ok(
        await sendPreselection(
          actor,
          id,
          preselectionSchema.parse(await json()),
          await demoRequested(request),
        ),
      );
    // 2. Épreuve écrite.
    if (sub === "ecrit/creneaux" && method === "POST")
      return ok(
        await p.saveWrittenSlot(actor, id, v.writtenSlotSchema.parse(await json())),
        201,
      );
    if (path.length === 5 && path[2] === "ecrit" && path[3] === "creneaux" && method === "PATCH")
      return ok(
        await p.saveWrittenSlot(
          actor,
          id,
          v.writtenSlotSchema.parse(await json()),
          z.uuid().parse(path[4]),
        ),
      );
    if (sub === "ecrit/inscriptions" && method === "POST")
      return ok(await p.enrollWritten(actor, id, v.enrollSchema.parse(await json())), 201);
    // 3. Jurys et répartition.
    if (sub === "commissions" && method === "POST")
      return ok(
        await p.saveCommission(
          actor,
          id,
          v.commissionSchema.parse(await json()),
        ),
        201,
      );
    if (path.length === 4 && path[2] === "commissions") {
      const juryId = z.uuid().parse(path[3]);
      if (method === "PATCH")
        return ok(
          await p.saveCommission(
            actor,
            id,
            v.updateCommissionSchema.parse(await json()),
            juryId,
          ),
        );
      if (method === "DELETE") return ok(await p.deleteCommission(actor, id, juryId));
    }
    if (sub === "repartition" && method === "POST")
      return ok(await p.generateRepartition(actor, id, v.repartitionSchema.parse(await json())));
    if (sub === "repartition/deplacement" && method === "POST")
      return ok(await p.moveCandidate(actor, id, v.moveSchema.parse(await json())));
    // 4. Entretien oral : planning d’un jury.
    if (path.length === 5 && path[2] === "commissions" && path[4] === "oral" && method === "POST")
      return ok(
        await p.planOral(actor, id, z.uuid().parse(path[3]), v.oralPlanSchema.parse(await json())),
        201,
      );
    // 5. Notes, résultats et décisions.
    if (sub === "regles" && method === "GET")
      return ok(await r.ruleConfiguration(actor, id));
    if (sub === "regles" && method === "POST")
      return ok(
        await r.publishRule(actor, id, v.ruleSchema.parse(await json())),
        201,
      );
    if (sub === "resultats" && (method === "GET" || method === "POST"))
      return ok(
        await r.results(
          actor,
          id,
          filters.parse(Object.fromEntries(search)),
          method === "POST",
        ),
      );
    if (sub === "admissions" && method === "GET")
      return ok(await adm.listAdmissions(actor, id));
    if (sub === "admissions" && method === "POST")
      return ok(
        await adm.admit(
          actor,
          id,
          adm.admissionSchema.parse(await json()),
          await demoRequested(request),
        ),
      );
    if (sub === "admissions/import" && method === "POST")
      return ok(await adm.importDecisions(actor, id, await bytesOf(request, 10 * 1024 * 1024)));
    if (sub === "export" && method === "GET")
      return exportResults(
        actor,
        id,
        z.enum(["csv", "xlsx", "pdf"]).parse(search.get("format")),
        filters.parse(Object.fromEntries(search)),
      );
  }
  if (path[0] === "affectations" && path[1]) {
    const id = z.uuid().parse(path[1]);
    if (path.length === 3 && path[2] === "evaluations" && method === "GET")
      return ok(await ev.reviewAssignment(actor, id));
    if (path.length === 2 && method === "PATCH")
      return ok(
        await p.updateAssignment(
          actor,
          id,
          v.updateAssignmentSchema.parse(await json()),
        ),
      );
    if (path.length === 2 && method === "DELETE")
      return ok(await p.removeAssignment(actor, id));
    if (path.length === 3 && path[2] === "convocations" && method === "POST")
      return ok(await ops.generateConvocation(actor, id), 201);
    if (path.length === 3 && path[2] === "presence" && method === "PUT") {
      const b = z
        .object({
          statut: z.enum(["present", "absent"]),
          motif: z.string().trim().max(2000).default(""),
        })
        .strict()
        .parse(await json());
      return ok(await ops.savePresence(actor, id, b.statut, b.motif));
    }
    if (path.length === 3 && path[2] === "incidents" && method === "POST")
      return ok(
        await ops.addIncident(
          actor,
          id,
          z
            .object({
              // Facultative : sans texte, l’incident est simplement signalé.
              description: z
                .string()
                .trim()
                .max(4000)
                .default("")
                .transform((d) => d || "Incident signalé (sans précision)."),
            })
            .strict()
            .parse(await json()).description,
        ),
        201,
      );
  }
  if (route === "convocations" && method === "GET")
    return ok({ items: await ops.ownConvocations(actor) });
  if (path[0] === "convocations" && path.length === 3) {
    const id = z.uuid().parse(path[1]);
    if (path[2] === "pdf" && method === "GET")
      return convocationPDF(actor, id, await demoRequested(request));
    if (path[2] === "envoi" && method === "POST") {
      const b = z
        .object({ renvoyer: z.boolean().default(false) })
        .strict()
        .parse(await json());
      return ok(
        await sendConvocation(actor, id, await demoRequested(request), b.renvoyer),
      );
    }
  }
  if (route === "evaluations" && method === "GET")
    return ok({
      items: await ev.listEvaluations(
        actor,
        q,
        z.enum(["", "brouillon", "validee"]).parse(search.get("etat") || ""),
      ),
    });
  if (path[0] === "evaluations" && path[1]) {
    const id = z.uuid().parse(path[1]);
    if (path.length === 2 && method === "GET")
      return ok(await ev.readEvaluation(actor, id));
    if (path.length === 2 && method === "PATCH")
      return ok(
        await ev.saveNotes(actor, id, v.notesSchema.parse(await json())),
      );
    if (path.length === 3 && path[2] === "validation" && method === "POST")
      return ok(
        await ev.validateEvaluation(
          actor,
          id,
          rev.parse(await json()).revision,
        ),
      );
  }
  return null;
}
