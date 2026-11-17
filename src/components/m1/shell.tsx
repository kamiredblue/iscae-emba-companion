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
  const functional = actor.roles.includes("admin_fonctionnel");
  const evaluator = actor.roles.includes("evaluateur");
  const links = [
    ...(admin ? [["/administration", "Comptes et rôles"]] : []),
    ...(functional
      ? [
          ["/configuration/grilles", "Administration fonctionnelle"],
          ["/configuration/regles", "Règles de calcul"],
        ]
      : []),
    ...(evaluator ? [["/evaluations", "Mes évaluations"]] : []),
    ...(coordination || actor.roles.includes("candidat")
      ? [["/espace", "Tableau de bord"]]
      : []),
    ...(coordination
      ? [
          ["/coordination", "Candidatures"],
          ["/concours", "Concours"],
        ]
      : []),
    ...(actor.roles.includes("candidat")
      ? [
          ["/espace#dossiers", "Mon dossier"],
          ["/convocations", "Mes convocations"],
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
                    : functional
                      ? "Administration fonctionnelle"
                      : evaluator
                        ? "Évaluateur"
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
                  ? "CANDIDATURES ET CONCOURS"
                  : functional
                    ? "CONFIGURATION DU CONCOURS"
                    : evaluator
                      ? "MES ÉVALUATIONS"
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
          <main
            className={
              "portal-main" +
              ([
                "/concours",
                "/configuration",
                "/evaluations",
                "/convocations",
              ].some((prefix) => path.startsWith(prefix))
                ? " m2-page"
                : "")
            }
          >
            {children}
          </main>
        </div>
      </div>
    </ActorContext>
  );
}
