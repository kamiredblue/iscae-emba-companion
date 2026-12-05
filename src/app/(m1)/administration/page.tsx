import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { identity } from "@/server/auth";
import { AdminAccounts } from "@/components/m1/admin-accounts";
export default async function Page() {
  const actor = await identity(await headers()).catch(() =>
    redirect("/connexion"),
  );
  if (!actor.roles.includes("admin_technique")) redirect("/espace");
  return <AdminAccounts />;
}
