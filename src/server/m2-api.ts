import { z } from "zod";
import type { Actor } from "./auth.ts";
import * as v from "./m2-validation.ts";
import * as grids from "./m2-grids.ts";
import * as p from "./m2-planning.ts";
import * as ev from "./m2-evaluations.ts";
import * as ops from "./m2-operations.ts";
import * as r from "./m2-results.ts";
import { convocationPDF, exportResults } from "./m2-exports.ts";
import { demoRequested } from "./mode-demonstration.ts";
import * as adm from "./admissions.ts";
import { sendConvocation } from "./notifications.ts";
const rev = z.object({ revision: z.number().int().min(0) }).strict();
const filters = z.object({
  epreuveId: z.uuid().optional(),
  candidatureId: z.uuid().optional(),
  commissionId: z.uuid().optional(),
});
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
  if (route === "sessions-concours" && method === "GET")
    return ok({ items: await p.listSessions(actor, q) });
  if (route === "sessions-concours" && method === "POST")
    return ok(
      await p.createSession(actor, v.sessionSchema.parse(await json())),
      201,
    );
  if (path[0] === "sessions-concours" && path[1]) {
    const id = z.uuid().parse(path[1]);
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
    if (path.length === 3 && path[2] === "epreuves" && method === "POST")
      return ok(
        await p.createExam(actor, id, v.examSchema.parse(await json())),
        201,
      );
    if (path.length === 3 && path[2] === "commissions" && method === "POST")
      return ok(
        await p.saveCommission(
          actor,
          id,
          v.commissionSchema.parse(await json()),
        ),
        201,
      );
    if (path.length === 4 && path[2] === "commissions" && method === "PATCH")
      return ok(
        await p.saveCommission(
          actor,
          id,
          v.updateCommissionSchema.parse(await json()),
          z.uuid().parse(path[3]),
        ),
      );
    if (path.length === 3 && path[2] === "regles" && method === "GET")
      return ok(await r.ruleConfiguration(actor, id));
    if (path.length === 3 && path[2] === "regles" && method === "POST")
      return ok(
        await r.publishRule(actor, id, v.ruleSchema.parse(await json())),
        201,
      );
    if (
      path.length === 3 &&
      path[2] === "resultats" &&
      (method === "GET" || method === "POST")
    )
      return ok(
        await r.results(
          actor,
          id,
          filters.parse(Object.fromEntries(search)),
          method === "POST",
        ),
      );
    if (path.length === 3 && path[2] === "admissions" && method === "GET")
      return ok(await adm.listAdmissions(actor, id));
    if (path.length === 3 && path[2] === "admissions" && method === "POST")
      return ok(
        await adm.admit(
          actor,
          id,
          adm.admissionSchema.parse(await json()),
          await demoRequested(request),
        ),
      );
    if (path.length === 3 && path[2] === "export" && method === "GET")
      return exportResults(
        actor,
        id,
        z.enum(["csv", "xlsx", "pdf"]).parse(search.get("format")),
        filters.parse(Object.fromEntries(search)),
      );
  }
  if (path[0] === "epreuves" && path[1]) {
    const id = z.uuid().parse(path[1]);
    if (path.length === 2 && method === "PATCH")
      return ok(
        await p.updateExam(actor, id, v.updateExamSchema.parse(await json())),
      );
    if (path.length === 3 && path[2] === "creneaux" && method === "POST")
      return ok(
        await p.saveSlot(actor, id, v.slotSchema.parse(await json())),
        201,
      );
    if (path.length === 4 && path[2] === "creneaux" && method === "PATCH")
      return ok(
        await p.saveSlot(
          actor,
          id,
          v.updateSlotSchema.parse(await json()),
          z.uuid().parse(path[3]),
        ),
      );
    if (path.length === 3 && path[2] === "affectations" && method === "POST")
      return ok(
        await p.assignCandidate(
          actor,
          id,
          v.assignmentSchema.parse(await json()),
        ),
        201,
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
