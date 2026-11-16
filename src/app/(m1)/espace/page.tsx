import { Dashboard } from "@/components/m1/dashboard";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { identity } from "@/server/auth";
export default async function Page() {
  const actor = await identity(await headers());
  if (actor.roles.includes("admin_technique")) redirect("/administration");
  return <Dashboard />;
}
