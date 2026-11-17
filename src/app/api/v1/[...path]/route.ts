import { z } from "zod";
import { identity } from "@/server/auth";
import { AppError, ensure } from "@/server/errors";
import { answersSchema, revision, uuid } from "@/server/validation";
import * as m1 from "@/server/m1";
import { handleM2 } from "@/server/m2-api";
import {
  adminCampaigns,
  createManagedAccount,
  listAccounts,
  updateManagedAccount,
} from "@/server/accounts";
import {
  createAccountSchema,
  updateAccountSchema,
} from "@/server/account-validation";
import {
  assistantMessage,
  confirmationSchema,
  confirmAssistant,
  questionAnswer,
  rateLimit,
  resumeAssistant,
} from "@/server/assistant";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ path: string[] }> };
async function limitedBody(request: Request, maximum: number) {
  ensure(
    Number(request.headers.get("content-length") || 0) <= maximum,
    413,
    "REQUETE_TROP_VOLUMINEUSE",
    "Requête trop volumineuse.",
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
        throw new AppError(
          413,
          "REQUETE_TROP_VOLUMINEUSE",
          "Requête trop volumineuse.",
        );
      }
      chunks.push(value);
    }
  return Buffer.concat(chunks);
}
async function handle(request: Request, context: Context) {
  try {
    const method = request.method;
    if (method !== "GET") {
      ensure(
        process.env.BETTER_AUTH_URL &&
          request.headers.get("origin") ===
            new URL(process.env.BETTER_AUTH_URL).origin,
        403,
        "ORIGINE_INTERDITE",
        "Origine de la requête refusée.",
      );
    }
    const path = (await context.params).path;
    const route = path.join("/");
    const json = async () => {
      try {
        return JSON.parse((await limitedBody(request, 65536)).toString("utf8"));
      } catch (e) {
        if (e instanceof AppError) throw e;
        throw new AppError(400, "JSON_INVALIDE", "Corps JSON invalide.");
      }
    };
    const ok = (data: unknown, status = 200) =>
      Response.json(data, {
        status,
        headers: { "Cache-Control": "private, no-store" },
      });
    if (route === "assistant/questions" && method === "POST") {
      await rateLimit("faq-publique", 60);
      const body = z
        .object({
          campagneId: uuid,
          message: z.string().trim().min(1).max(4000),
        })
        .strict()
        .parse(await json());
      return ok(await questionAnswer(body.campagneId, body.message));
    }
    if (route === "campagnes/ouvertes" && method === "GET")
      return ok({ items: await m1.openCampaigns() });
    const actor = await identity(request.headers);
    const m2Response = await handleM2(request, path, actor, json, ok);
    if (m2Response) return m2Response;
    if (route === "me" && method === "GET") return ok(actor);
    if (route === "admin/campagnes" && method === "GET")
      return ok({ items: await adminCampaigns(actor) });
    if (route === "admin/comptes" && method === "GET") {
      const search = z
        .object({
          q: z.string().trim().max(100).optional(),
          cursor: uuid.optional(),
          limit: z.coerce.number().int().min(1).max(100).default(30),
        })
        .parse(Object.fromEntries(new URL(request.url).searchParams));
      return ok(await listAccounts(actor, search));
    }
    if (route === "admin/comptes" && method === "POST")
      return ok(
        await createManagedAccount(
          actor,
          createAccountSchema.parse(await json()),
        ),
        201,
      );
    if (
      path.length === 3 &&
      path[0] === "comptes" &&
      path[2] === "habilitations" &&
      method === "PATCH"
    )
      return ok(
        await updateManagedAccount(
          actor,
          uuid.parse(path[1]),
          updateAccountSchema.parse(await json()),
        ),
      );
    if (route === "candidatures" && method === "POST")
      return ok(
        await m1.createApplication(
          actor,
          z
            .object({ campagneId: uuid })
            .strict()
            .parse(await json()).campagneId,
        ),
        201,
      );
    if (route === "candidatures" && method === "GET") {
      const input = z
        .object({
          statut: z
            .enum([
              "brouillon",
              "soumis",
              "en_verification",
              "incomplet",
              "recevable",
              "non_recevable",
            ])
            .optional(),
          q: z.string().max(100).optional(),
          limit: z.coerce.number().int().min(1).max(100).default(30),
          cursor: uuid.optional(),
        })
        .parse(Object.fromEntries(new URL(request.url).searchParams));
      return ok(await m1.listApplications(actor, input));
    }
    if (path[0] === "candidatures" && path[1]) {
      const id = uuid.parse(path[1]);
      if (path.length === 2 && method === "GET")
        return ok(await m1.readApplication(actor, id));
      if (path.length === 2 && method === "PATCH") {
        const b = answersSchema.parse(await json());
        return ok(await m1.saveAnswers(actor, id, b.revision, b.answers));
      }
      if (path.length === 3 && path[2] === "assistant" && method === "PUT")
        return ok(await resumeAssistant(actor, id));
      if (path.length === 3 && path[2] === "depot" && method === "POST") {
        const b = z
          .object({
            revision,
            confirmed: z.boolean(),
            message: z.string().max(2000).default(""),
          })
          .strict()
          .parse(await json());
        const key = z
          .string()
          .min(8)
          .max(120)
          .parse(request.headers.get("idempotency-key"));
        return ok(
          await m1.submitApplication(
            actor,
            id,
            b.revision,
            key,
            b.confirmed,
            b.message,
          ),
        );
      }
      if (path.length === 3 && path[2] === "statut" && method === "PATCH") {
        const b = z
          .object({
            revision,
            statut: z.enum([
              "en_verification",
              "incomplet",
              "recevable",
              "non_recevable",
            ]),
            motif: z.string().max(2000).default(""),
            echeance: z.iso.datetime({ offset: true }).optional(),
          })
          .strict()
          .parse(await json());
        return ok(
          await m1.changeStatus(
            actor,
            id,
            b.revision,
            b.statut,
            b.motif,
            b.echeance,
          ),
        );
      }
      if (path.length === 3 && path[2] === "pieces" && method === "POST") {
        // Authenticate and authorize before parsing file bytes; recheck under lock on write.
        await m1.readApplication(actor, id);
        const bytes = await limitedBody(request, 6 * 1024 * 1024);
        const form = await new Response(new Uint8Array(bytes), {
          headers: {
            "Content-Type": request.headers.get("content-type") || "",
          },
        }).formData();
        const file = form.get("fichier");
        ensure(
          file instanceof File,
          400,
          "FICHIER_REQUIS",
          "Sélectionnez un fichier.",
        );
        return ok(
          await m1.uploadPiece(
            actor,
            id,
            revision.parse(Number(form.get("revision"))),
            uuid.parse(form.get("categorieId")),
            file,
          ),
          201,
        );
      }
    }
    if (path[0] === "pieces" && path.length === 3) {
      const id = uuid.parse(path[1]);
      if (path[2] === "contenu" && method === "GET") {
        const file = await m1.downloadPiece(actor, id);
        return new Response(new Uint8Array(file.contenu), {
          headers: {
            "Content-Type": file.mime,
            "Content-Disposition":
              "attachment; filename=\"document\"; filename*=UTF-8''" +
              encodeURIComponent(file.nom_original).replace(/'/g, "%27"),
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "sandbox; default-src 'none'",
          },
        });
      }
      if (path[2] === "verification" && method === "PATCH") {
        const b = z
          .object({
            etat: z.enum(["conforme", "a_remplacer"]),
            commentaire: z.string().max(2000).default(""),
          })
          .strict()
          .parse(await json());
        return ok(await m1.verifyPiece(actor, id, b.etat, b.commentaire));
      }
    }
    if (path[0] === "assistant" && path.length === 3) {
      const id = uuid.parse(path[1]);
      if (path[2] === "messages" && method === "POST") {
        const b = z
          .object({ revision, message: z.string().trim().min(1).max(4000) })
          .strict()
          .parse(await json());
        return ok(await assistantMessage(actor, id, b.revision, b.message));
      }
      if (path[2] === "confirmations" && method === "POST") {
        const b = confirmationSchema.parse(await json());
        return ok(
          await confirmAssistant(actor, id, b.revision, b.confirmations),
        );
      }
    }
    throw new AppError(404, "ROUTE_INTROUVABLE", "Opération introuvable.");
  } catch (error) {
    if (error instanceof AppError)
      return Response.json(
        { code: error.code, message: error.message },
        { status: error.status, headers: { "Cache-Control": "no-store" } },
      );
    if (error instanceof z.ZodError)
      return Response.json(
        {
          code: "REQUETE_INVALIDE",
          message: "Vérifiez les champs de la demande.",
          fields: error.issues.map((i) => i.path.join(".")),
        },
        { status: 422 },
      );
    const sqlCode =
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : "";
    if (["40001", "40P01", "23505"].includes(sqlCode))
      return Response.json(
        {
          code: "CONFLIT_CONCURRENT",
          message:
            "Une opération concurrente a modifié ces données. Rechargez puis réessayez.",
        },
        { status: 409, headers: { "Cache-Control": "no-store" } },
      );
    if (sqlCode === "23503")
      return Response.json(
        {
          code: "REFERENCE_INVALIDE",
          message:
            "Une référence n’est plus disponible ou appartient à un autre périmètre. Rechargez les données.",
        },
        { status: 422, headers: { "Cache-Control": "no-store" } },
      );
    // Never log request bodies, answers, passwords, proposals or conversations.
    console.error(
      "Application request failed",
      error instanceof Error ? error.name : "UnknownError",
    );
    return Response.json(
      {
        code: "ERREUR_SERVEUR",
        message:
          "Opération indisponible. Vérifiez la connexion PostgreSQL et les migrations, puis réessayez.",
      },
      { status: 500 },
    );
  }
}
export { handle as GET, handle as POST, handle as PATCH, handle as PUT };
