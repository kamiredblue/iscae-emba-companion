import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { identity } from "@/server/auth";
import { AppError, ensure } from "@/server/errors";
import { answersSchema, revision, uuid } from "@/server/validation";
import * as m1 from "@/server/m1";
import { handleM2 } from "@/server/m2-api";
import { demoRequested, demoSignIn } from "@/server/mode-demonstration";
import {
  applicationPhoto,
  deletePhoto,
  ownPhoto,
  readDemoSetting,
  saveDemoSetting,
  savePhoto,
} from "@/server/parametres";
import { demoProfileKeys } from "@/lib/mode-demonstration";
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
  assistantProvider,
  modelIsLocal,
  preloadModel,
} from "@/server/assistant-model";
import {
  analyseCv,
  assistantConsent,
  assistantEnabled,
  assistantMessage,
  confirmationSchema,
  confirmAssistant,
  questionAnswer,
  rateLimit,
  resumeAssistant,
} from "@/server/assistant";
import { selectionRequest, selectionSearch } from "@/server/selection";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** Attestation de RIB de l’ISCAE (hors du dossier public : servie aux comptes connectés). */
const RIB = join(process.cwd(), "ressources/rib-iscae.pdf");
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
    const image = (photo: { mime: string; contenu: Buffer }) =>
      new Response(new Uint8Array(photo.contenu), {
        headers: {
          "Content-Type": photo.mime,
          "Content-Disposition": "inline",
          "Cache-Control": "private, max-age=300",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": "default-src 'none'",
        },
      });
    const ok = (data: unknown, status = 200) =>
      Response.json(data, {
        status,
        headers: { "Cache-Control": "private, no-store" },
      });
    if (route === "assistant/statut" && method === "GET") {
      preloadModel(await demoRequested(request));
      return ok({
        enabled: assistantEnabled(),
        provider: assistantProvider(await demoRequested(request)),
        local: modelIsLocal(),
      });
    }
    if (route === "assistant/questions" && method === "POST") {
      await rateLimit("faq-publique", 60);
      const body = z
        .object({
          campagneId: uuid,
          message: z.string().trim().min(1).max(4000),
        })
        .strict()
        .parse(await json());
      return ok(
        await questionAnswer(
          body.campagneId,
          body.message,
          await demoRequested(request),
        ),
      );
    }
    if (route === "campagnes/ouvertes" && method === "GET")
      return ok({ items: await m1.openCampaigns() });
    if (route === "mode-demonstration/connexion" && method === "POST")
      return await demoSignIn(
        request,
        z
          .object({ profil: z.enum(demoProfileKeys) })
          .strict()
          .parse(await json()).profil,
      );
    const actor = await identity(request.headers);
    const m2Response = await handleM2(request, path, actor, json, ok);
    if (m2Response) return m2Response;
    if (route === "me" && method === "GET") return ok(actor);
    // Attestation de RIB de l’ISCAE (frais de dossier) : comptes connectés seulement.
    if (route === "frais/rib" && method === "GET")
      return new Response(new Uint8Array(await readFile(RIB)), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'inline; filename="rib-iscae.pdf"',
          "Cache-Control": "private, max-age=3600",
          "X-Content-Type-Options": "nosniff",
        },
      });
    // Assistant de sélection de la coordination (filtres expliqués, aucune décision).
    if (route === "selection/assistant" && method === "POST") {
      await rateLimit("selection:" + actor.id, 40);
      return ok(
        await selectionSearch(
          actor,
          selectionRequest.parse(await json()),
          await demoRequested(request),
        ),
      );
    }
    // Paramètre de l’administrateur : affichage du mode démonstration.
    if (route === "admin/parametres" && method === "GET")
      return ok(await readDemoSetting(actor));
    if (route === "admin/parametres/mode-demonstration" && method === "PUT")
      return ok(
        await saveDemoSetting(
          actor,
          z
            .object({ actif: z.boolean() })
            .strict()
            .parse(await json()).actif,
        ),
      );
    // Photo de profil du compte connecté.
    if (route === "me/photo" && method === "GET")
      return image(await ownPhoto(actor));
    if (route === "me/photo" && method === "DELETE")
      return ok(await deletePhoto(actor));
    if (route === "me/photo" && method === "POST") {
      const bytes = await limitedBody(request, 3 * 1024 * 1024);
      const form = await new Response(new Uint8Array(bytes), {
        headers: { "Content-Type": request.headers.get("content-type") || "" },
      }).formData();
      const file = form.get("photo");
      ensure(
        file instanceof File,
        400,
        "FICHIER_REQUIS",
        "Choisissez une photo.",
      );
      return ok(await savePhoto(actor, file), 201);
    }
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
          campagneId: uuid.optional(),
        })
        .parse(Object.fromEntries(new URL(request.url).searchParams));
      return ok(await m1.listApplications(actor, input));
    }
    if (path[0] === "candidatures" && path[1]) {
      const id = uuid.parse(path[1]);
      if (path.length === 3 && path[2] === "photo" && method === "GET")
        return image(await applicationPhoto(actor, id));
      if (path.length === 2 && method === "GET")
        return ok(await m1.readApplication(actor, id));
      if (path.length === 2 && method === "PATCH") {
        const b = answersSchema.parse(await json());
        return ok(await m1.saveAnswers(actor, id, b.revision, b.answers));
      }
      if (path.length === 3 && path[2] === "assistant" && method === "PUT")
        return ok(
          await resumeAssistant(actor, id, await demoRequested(request)),
        );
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
      if (path[2] === "retrait" && method === "POST") {
        const b = z.object({ revision }).strict().parse(await json());
        return ok(await m1.withdrawPiece(actor, id, b.revision));
      }
    }
    if (path[0] === "assistant" && path.length === 3) {
      const id = uuid.parse(path[1]);
      if (path[2] === "messages" && method === "POST") {
        const b = z
          .object({
            revision,
            message: z.string().trim().min(1).max(4000),
            // Code de la question affichée par la page (contrôlé côté serveur).
            question: z
              .string()
              .regex(/^[a-z][a-z0-9_]{0,79}$/i)
              .optional(),
          })
          .strict()
          .parse(await json());
        return ok(
          await assistantMessage(
            actor,
            id,
            b.revision,
            b.message,
            await demoRequested(request),
            b.question,
          ),
        );
      }
      if (path[2] === "consentement" && method === "POST")
        return ok(
          await assistantConsent(
            actor,
            id,
            z
              .object({ accepte: z.boolean() })
              .strict()
              .parse(await json()).accepte,
          ),
        );
      // CV : multipart avec un nouveau fichier, ou JSON pour relire le CV déjà joint.
      if (path[2] === "cv" && method === "POST") {
        if (
          (request.headers.get("content-type") || "").startsWith(
            "multipart/form-data",
          )
        ) {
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
            "Sélectionnez votre CV.",
          );
          return ok(
            await analyseCv(
              actor,
              id,
              revision.parse(Number(form.get("revision"))),
              file,
              await demoRequested(request),
            ),
          );
        }
        const b = z.object({ revision }).strict().parse(await json());
        return ok(
          await analyseCv(
            actor,
            id,
            b.revision,
            null,
            await demoRequested(request),
          ),
        );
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
          // Business refinements carry a readable French message; type errors do not.
          message:
            error.issues.find((i) => i.code === "custom")?.message ||
            "Certaines cases sont vides ou mal remplies. Vérifiez le formulaire puis réessayez.",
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
          "Opération impossible pour le moment. Réessayez dans un instant ; si le problème continue, contactez l’administrateur.",
      },
      { status: 500 },
    );
  }
}
export {
  handle as GET,
  handle as POST,
  handle as PATCH,
  handle as PUT,
  handle as DELETE,
};
