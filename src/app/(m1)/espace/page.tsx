import { Dashboard } from "@/components/m1/dashboard";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { identity } from "@/server/auth";
export default async function Page() {
  const actor = await identity(await headers());
  if (actor.roles.includes("admin_technique")) redirect("/administration");
  if (!actor.roles.includes("coordination") && !actor.roles.includes("candidat")) {
    if (actor.roles.includes("admin_fonctionnel")) redirect("/configuration/grilles");
    if (actor.roles.includes("evaluateur")) redirect("/evaluations");
  }
  return <Dashboard />;
}
