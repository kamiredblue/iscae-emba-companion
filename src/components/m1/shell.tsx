"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import type { Actor } from "@/server/auth";
import { api } from "./api";
import { Avatar } from "./avatar";
import { SelectionAssistant } from "./selection-assistant";
const ActorContext = createContext<Actor | null>(null);
export function useActor() {
  const actor = useContext(ActorContext);
  if (!actor) throw new Error("Session requise");
  return actor;
}
export function Brand() {
  return (
    <Link href="/" className="brand">
      <img
        src="/brand/iscae-logo-hd.png"
        width="82"
        height="55"
        alt="Groupe ISCAE"
      />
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
  const writtenGrader = actor.roles.includes("correcteur_ecrit");
  const candidate = actor.roles.includes("candidat");
  const links: [string, string][] = [
    ...(admin
      ? [["/administration", "Comptes et rôles"] as [string, string]]
      : []),
    ...(coordination
      ? ([
          ["/espace", "Accueil"],
          ["/coordination", "Candidatures"],
          ["/concours", "Concours"],
          ["/documents", "Documents"],
          ["/modeles", "Modèles de courriers"],
        ] as [string, string][])
      : candidate
        ? [["/espace", "Mon espace"] as [string, string]]
        : []),
    ...(functional
      ? [["/configuration", "Grilles et règles"] as [string, string]]
      : []),
    ...(evaluator || writtenGrader
      ? [
          [
            "/evaluations",
            evaluator && !writtenGrader ? "Notes de mon jury" : "Mes notes à saisir",
          ] as [string, string],
        ]
      : []),
    ...(candidate ? [["/aide", "Poser une question"] as [string, string]] : []),
    ["/profil", "Mon profil"],
  ];
  return (
    <ActorContext value={actor}>
      <div className="portal">
        <header className="portal-header">
          <Brand />
          <div className="account">
            <Link href="/profil" className="account-link" title="Mon profil">
              <Avatar
                name={actor.name}
                src={
                  actor.photoVersion
                    ? "/api/v1/me/photo?v=" + actor.photoVersion
                    : null
                }
                size={42}
              />
            </Link>
            <span>
              {actor.name}
              <small>
                {admin
                  ? "Administrateur"
                  : coordination
                    ? "Coordination Concours"
                    : functional
                      ? "Responsable pédagogique Executive MBA"
                      : evaluator
                        ? "Jury Oral"
                        : writtenGrader
                          ? "Évaluateur épreuve écrite"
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
                  ? "COORDINATION CONCOURS"
                  : functional
                    ? "RESPONSABLE PÉDAGOGIQUE"
                    : evaluator
                      ? "JURY ORAL"
                      : writtenGrader
                        ? "ÉPREUVE ÉCRITE"
                        : "MA CANDIDATURE"}
            </p>
            <nav aria-label="Navigation principale">
              {links.map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={
                    path === href || path.startsWith(href + "/")
                      ? "page"
                      : undefined
                  }
                >
                  {label}
                </Link>
              ))}
            </nav>
            <p className="sidebar-note">
              Executive MBA
              <br />
              <strong>ISCAE</strong>
            </p>
          </aside>
          <main className="portal-main">{children}</main>
        </div>
      </div>
      {coordination && <SelectionAssistant />}
    </ActorContext>
  );
}
