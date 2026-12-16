import { z } from "zod";
export const roleSchema = z.enum([
  "candidat",
  "coordination",
  "evaluateur",
  "correcteur_ecrit",
  "admin_fonctionnel",
  "admin_technique",
]);
const permissions = {
  roles: z
    .array(roleSchema)
    .min(1)
    .max(6)
    .refine(
      (values) => new Set(values).size === values.length,
      "Rôle en double.",
    ),
  campagneIds: z
    .array(z.uuid())
    .max(100)
    .refine(
      (values) => new Set(values).size === values.length,
      "Campagne en double.",
    ),
};
const coherent = (input: { roles: string[]; campagneIds: string[] }) =>
  input.roles.includes("coordination") || input.campagneIds.length === 0;
export const createAccountSchema = z
  .object({
    name: z.string().trim().min(2).max(150),
    email: z.email().trim().toLowerCase().max(254),
    password: z.string().min(8).max(128),
    ...permissions,
  })
  .strict()
  .refine(
    coherent,
    "Seule la coordination peut recevoir un périmètre de campagne.",
  );
export const updateAccountSchema = z
  .object({
    revision: z.number().int().min(0),
    actif: z.boolean(),
    ...permissions,
  })
  .strict()
  .refine(
    coherent,
    "Seule la coordination peut recevoir un périmètre de campagne.",
  );
