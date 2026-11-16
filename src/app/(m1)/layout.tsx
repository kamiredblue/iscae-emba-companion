import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { identity } from "@/server/auth";
import { AppError } from "@/server/errors";
import { PortalShell } from "@/components/m1/shell";
export const dynamic = "force-dynamic";
export default async function Layout({ children }: { children: ReactNode }) {
  const actor = await identity(await headers()).catch((error) => {
    if (error instanceof AppError && error.status === 401)
      redirect("/connexion");
    throw error;
  });
  return <PortalShell actor={actor}>{children}</PortalShell>;
}
