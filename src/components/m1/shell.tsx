"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import type { Actor } from "@/server/auth";
import { api } from "./api";
const ActorContext = createContext<Actor | null>(null);
export function useActor() {
  const actor = useContext(ActorContext);
  if (!actor) throw new Error("Session requise");
  return actor;
}
export function Brand() {
  return (
    <Link href="/" className="brand">
      <img src="/brand/iscae-logo.png" width="82" height="53" alt="ISCAE" />
      <span>
        ISCAE <span className="brand-divider">/</span> EMBA Companion
      </span>
    </Link>
  );
}
export function PortalShell({
  actor,
  children,
}: {
  actor: Actor;
  children: ReactNode;
}) {
  const router = useRouter();
  const path = usePathname();
  const coordination = actor.roles.includes("coordination");
  const admin = actor.roles.includes("admin_technique");
  const links = [
    ...(admin ? [["/administration", "Comptes et rôles"]] : []),
    ...(coordination
      ? [
          ["/espace", "Tableau de bord"],
          ["/coordination", "Candidatures"],
        ]
      : actor.roles.includes("candidat")
        ? [
            ["/espace", "Tableau de bord"],
            ["/espace#dossiers", "Mon dossier"],
          ]
        : []),
  ];
  return (
    <ActorContext value={actor}>
      <div className="portal">
        <header className="portal-header">
          <Brand />
          <div className="account">
            <span>
              {actor.name}
              <small>
                {admin
                  ? "Administration"
                  : coordination
                    ? "Coordination EMBA"
                    : "Espace candidat"}
              </small>
            </span>
            <button
              onClick={async () => {
                await api("/api/auth/sign-out", { method: "POST", body: "{}" });
                router.push("/connexion");
                router.refresh();
              }}
            >
              Se déconnecter
            </button>
          </div>
        </header>
        <div className="portal-body">
          <aside className="portal-sidebar">
            <p className="eyebrow">
              {admin
                ? "ADMINISTRATION"
                : coordination
                  ? "INSTRUCTION M1"
                  : "MA CANDIDATURE"}
            </p>
            <nav aria-label="Navigation principale">
              {links.map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={path === href ? "page" : undefined}
                >
                  {label}
                </Link>
              ))}
              <Link href="/aide">Assistant simulé</Link>
            </nav>
            <p className="sidebar-note">
              Executive MBA
              <br />
              <strong>ISCAE</strong>
              <br />
              Environnement d’essai · données fictives
            </p>
          </aside>
          <main className="portal-main">{children}</main>
        </div>
      </div>
    </ActorContext>
  );
}
