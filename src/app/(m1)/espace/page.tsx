import { Dashboard } from "@/components/m1/dashboard";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { identity } from "@/server/auth";
export default async function Page() {
  const actor = await identity(await headers()).catch(() =>
    redirect("/connexion"),
  );
  const has = (role: string) => actor.roles.includes(role);
  // Comptes sans tableau de bord : on les envoie directement sur leur espace.
  if (!has("coordination") && !has("candidat")) {
    if (has("admin_technique")) redirect("/administration");
    if (has("admin_fonctionnel")) redirect("/configuration");
    if (has("evaluateur") || has("correcteur_ecrit")) redirect("/evaluations");
  }
  return <Dashboard />;
}
