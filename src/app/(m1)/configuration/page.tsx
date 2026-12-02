import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { identity } from "@/server/auth";
import { ConfigurationPage } from "@/components/m2/grids";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ onglet?: string; grille?: string }>;
}) {
  const actor = await identity(await headers()).catch(() =>
    redirect("/connexion"),
  );
  if (!actor.roles.includes("admin_fonctionnel")) redirect("/espace");
  const { onglet, grille } = await searchParams;
  return <ConfigurationPage tab={onglet} grid={grille} />;
}
