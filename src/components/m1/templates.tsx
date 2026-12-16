"use client";
import { useEffect, useRef, useState } from "react";
import { useActor } from "./shell";
import {
  Badge,
  Feedback,
  Field,
  Help,
  Loading,
  send,
  useAction,
  useResource,
} from "../m2/common";

/**
 * Modèles de courriers de la Coordination Concours : la lettre de présélection
 * (e-mail), les convocations (écrit, oral) et la lettre d’acceptation. Les couleurs
 * restent celles de l’ISCAE (or et bleu nuit) ; tout le reste se modifie. Dans une
 * convocation, la date, l’heure et le lieu viennent du planning. Chaque
 * enregistrement crée une nouvelle version ; les documents déjà envoyés gardent
 * leur version.
 */
type Content = Record<string, string | number | boolean | string[]>;
type Template = {
  code: string;
  titre: string;
  description: string;
  format: "email" | "pdf";
  version: number;
  contenu: Content;
  defaut: Content;
  modifie_le: string | null;
  modifie_par: string | null;
};
type Data = {
  items: Template[];
  variables: Record<string, { aide: string; exemple: string }>;
};

export function TemplatesPage() {
  const actor = useActor();
  const { data, error, loading, refresh } = useResource<Data>(
    actor.roles.includes("coordination") ? "modeles" : null,
  );
  const [code, setCode] = useState("preselection");
  if (!actor.roles.includes("coordination"))
    return (
      <p className="error">Cet espace est réservé à la Coordination Concours.</p>
    );
  const current = data?.items.find((t) => t.code === code);
  return (
    <>
      <p className="eyebrow">COORDINATION CONCOURS</p>
      <div className="page-title">
        <div>
          <h1>Modèles de courriers</h1>
          <p className="muted">
            Modifiez le texte des courriers envoyés aux candidats, puis
            vérifiez l’aperçu et enregistrez. Les documents gardent toujours
            les couleurs de l’ISCAE (or et bleu nuit).
          </p>
        </div>
      </div>
      <Loading loading={loading && !data} error={error} />
      {data && (
        <>
          <nav className="template-tabs" aria-label="Courriers">
            {data.items.map((t) => (
              <button
                key={t.code}
                type="button"
                aria-current={t.code === code ? "page" : undefined}
                onClick={() => setCode(t.code)}
              >
                <strong>{t.titre}</strong>
                <small>
                  {t.format === "email" ? "E-mail" : "PDF + e-mail"} · version{" "}
                  {t.version}
                </small>
              </button>
            ))}
          </nav>
          {current && (
            <Editor
              key={current.code + ":" + current.version}
              template={current}
              data={data}
              onSaved={refresh}
            />
          )}
        </>
      )}
    </>
  );
}

/** Listes : une ligne par élément, sans lignes vides ni puces recopiées. */
const clean = (c: Content): Content =>
  Object.fromEntries(
    Object.entries(c).map(([k, v]) => [
      k,
      Array.isArray(v)
        ? v.map((l) => l.replace(/^\s*[-•]\s*/, "").trim()).filter(Boolean)
        : v,
    ]),
  );
const LABELS: Record<string, { label: string; help: string; rows?: number }> = {
  objet: { label: "Objet de l’e-mail", help: "La ligne d’objet que le candidat voit dans sa boîte de réception." },
  message: {
    label: "Message",
    help: "Le texte de l’e-mail. Laissez une ligne vide entre deux paragraphes. Un bouton « Accéder à mon espace » est ajouté automatiquement en bas.",
    rows: 12,
  },
  titre: { label: "Titre du document", help: "Le grand titre en haut de la page." },
  sousTitre: { label: "Sous-titre", help: "Une ligne sous le titre. Laissez vide pour ne rien afficher." },
  introduction: {
    label: "Texte d’introduction",
    help: "Le paragraphe qui suit « Madame, Monsieur … ». Laissez une ligne vide entre deux paragraphes.",
    rows: 5,
  },
  accueilMinutes: {
    label: "Accueil des candidats (minutes avant l’heure)",
    help: "Le candidat est invité à se présenter à l’accueil ce nombre de minutes avant le début de l’épreuve ou son heure de passage. 0 pour ne pas afficher d’heure d’accueil.",
  },
  documents: { label: "Documents à apporter", help: "Une ligne par document. Laissez vide pour retirer l’encadré.", rows: 4 },
  consignes: { label: "Consignes", help: "Une ligne par consigne. Laissez vide pour retirer l’encadré.", rows: 5 },
  contact: { label: "Bloc contact", help: "Adresse et contact de la coordination, en bas de la convocation. Laissez vide pour le retirer.", rows: 3 },
  mailObjet: { label: "Objet de l’e-mail d’envoi", help: "L’objet de l’e-mail auquel la convocation PDF est jointe." },
  mailIntro: {
    label: "Texte de l’e-mail d’envoi",
    help: "Le message de l’e-mail. La date, l’heure et le lieu sont ajoutés automatiquement sous ce texte.",
    rows: 4,
  },
  corps: {
    label: "Corps de la lettre",
    help: "Le texte de la lettre. Laissez une ligne vide entre deux paragraphes.",
    rows: 12,
  },
  etapesTitre: { label: "Titre des prochaines étapes", help: "Le titre de l’encadré des prochaines étapes. Laissez vide pour le retirer." },
  etapes: { label: "Prochaines étapes", help: "Une ligne par étape. Laissez vide pour retirer l’encadré.", rows: 5 },
  formule: { label: "Formule de politesse", help: "La phrase avant la signature." },
  signature: { label: "Signature", help: "Le nom de l’expéditeur, en gras." },
  signatureSous: { label: "Sous la signature", help: "Une ligne sous la signature (exemple : Groupe ISCAE)." },
};
/** Rubriques de l’éditeur, avec une note éventuelle sous le titre. */
const GROUPS: Record<string, { titre: string; champs: string[]; note?: string }[]> = {
  preselection: [{ titre: "E-mail", champs: ["objet", "message"] }],
  convocation: [
    { titre: "Texte du haut", champs: ["titre", "sousTitre", "introduction"] },
    {
      titre: "Partie centrale",
      champs: ["accueilMinutes", "documents", "consignes"],
      note: "La date, l’heure et le lieu de l’épreuve sont ajoutés automatiquement depuis le planning.",
    },
    { titre: "Texte du bas", champs: ["contact"] },
    { titre: "E-mail d’envoi", champs: ["mailObjet", "mailIntro"] },
  ],
  lettre_acceptation: [
    { titre: "Texte de la lettre", champs: ["titre", "objet", "corps", "etapesTitre", "etapes", "formule", "signature", "signatureSous"] },
  ],
};

function Editor({
  template,
  data,
  onSaved,
}: {
  template: Template;
  data: Data;
  onSaved: () => unknown;
}) {
  const [draft, setDraft] = useState<Content>(template.contenu);
  const [preview, setPreview] = useState<{ pdf?: string; html?: string; objet?: string } | null>(null);
  const [copied, setCopied] = useState("");
  const { busy, error, message, run, setMessage } = useAction();
  const lastUrl = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (lastUrl.current) URL.revokeObjectURL(lastUrl.current);
    },
    [],
  );
  const dirty = JSON.stringify(clean(draft)) !== JSON.stringify(template.contenu);
  const isDefault = JSON.stringify(clean(draft)) === JSON.stringify(template.defaut);
  const groups = GROUPS[template.code.startsWith("convocation") ? "convocation" : template.code];
  const set = (k: string, v: Content[string]) => {
    setDraft((d) => ({ ...d, [k]: v }));
    setMessage("");
  };
  const showPreview = () =>
    run(async () => {
      const response = await fetch(`/api/v1/modeles/${template.code}/apercu`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clean(draft)),
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || "Aperçu impossible : vérifiez les champs.");
      }
      if (template.format === "email") {
        const body = (await response.json()) as { objet: string; html: string };
        setPreview({ html: body.html, objet: body.objet });
      } else {
        const url = URL.createObjectURL(await response.blob());
        if (lastUrl.current) URL.revokeObjectURL(lastUrl.current);
        lastUrl.current = url;
        setPreview({ pdf: url });
      }
    }, "Aperçu à jour (avec des valeurs d’exemple).");
  return (
    <div className="template-layout">
      <section className="panel">
        <div className="section-title">
          <h2>{template.titre}</h2>
          <Badge>Version {template.version}</Badge>
        </div>
        <p className="muted">{template.description}</p>
        {template.modifie_par && template.modifie_le && (
          <p className="small muted">
            Modifié par {template.modifie_par} le{" "}
            {new Date(template.modifie_le).toLocaleString("fr-FR")}.
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void run(async () => {
              const r = await send<{ version: number; inchange: boolean }>(
                "modeles/" + template.code,
                "PUT",
                clean(draft),
              );
              if (!r.inchange) await onSaved();
            }, "Modèle enregistré. Les prochains envois utiliseront ce texte.");
          }}
        >
          {template.format === "pdf" && (
            <fieldset className="template-group">
              <legend>Mise en page</legend>
              <div className="question-grid">
                <Field label="Taille du texte" help="« Grande » rend le document plus lisible, sur une page un peu plus remplie.">
                  <select value={String(draft.police)} onChange={(e) => set("police", e.target.value)}>
                    <option value="normale">Normale</option>
                    <option value="grande">Grande</option>
                  </select>
                </Field>
                <Field label="Alignement des paragraphes" help="Justifié : les lignes vont jusqu’aux deux marges. À gauche : bord droit irrégulier.">
                  <select value={String(draft.alignement)} onChange={(e) => set("alignement", e.target.value)}>
                    <option value="justifie">Justifié</option>
                    <option value="gauche">À gauche</option>
                  </select>
                </Field>
              </div>
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={draft.logo === true}
                  onChange={(e) => set("logo", e.target.checked)}
                />
                Afficher le logo du Groupe ISCAE en haut de page
              </label>
              {"qr" in draft && (
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={draft.qr === true}
                    onChange={(e) => set("qr", e.target.checked)}
                  />
                  Afficher le code QR de vérification en bas de page
                </label>
              )}
            </fieldset>
          )}
          {groups.map((g) => (
            <fieldset className="template-group" key={g.titre}>
              <legend>{g.titre}</legend>
              {g.note && <p className="small muted">{g.note}</p>}
              {g.champs
                .filter((k) => k in draft)
                .map((k) => (
                  <TextField key={k} name={k} value={draft[k]} onChange={(v) => set(k, v)} />
                ))}
            </fieldset>
          ))}
          <Feedback error={error} message={message} />
          {dirty && (
            <p className="notice small">
              Modifications non enregistrées. Les courriers déjà envoyés ne
              changent pas.
            </p>
          )}
          <div className="actions">
            <button className="primary" disabled={busy || !dirty}>
              Enregistrer le modèle
            </button>
            <button type="button" className="secondary" disabled={busy} onClick={() => void showPreview()}>
              Voir l’aperçu
            </button>
            <button
              type="button"
              className="text-button"
              disabled={busy || isDefault}
              onClick={() => {
                if (window.confirm("Remplacer le texte affiché par le texte proposé par défaut ? Rien n’est enregistré tant que vous ne cliquez pas sur « Enregistrer le modèle »."))
                  setDraft(template.defaut);
              }}
            >
              Revenir au texte par défaut
            </button>
            <button
              type="button"
              className="text-button"
              disabled={busy || !dirty}
              onClick={() => setDraft(template.contenu)}
            >
              Annuler mes modifications
            </button>
          </div>
        </form>
      </section>
      <aside className="template-side">
        <section className="panel">
          <h2 className="with-help">
            Variables
            <Help text="Écrivez une variable entre accolades dans un texte : elle sera remplacée par la valeur du candidat lors de l’envoi. Cliquez sur une variable pour la copier." />
          </h2>
          <ul className="variable-list">
            {Object.entries(data.variables)
              .filter(([k]) => template.code.startsWith("convocation") || !["date", "heure", "lieu"].includes(k))
              .map(([k, v]) => (
                <li key={k}>
                  <button
                    type="button"
                    className="variable"
                    onClick={() => {
                      void navigator.clipboard?.writeText("{" + k + "}");
                      setCopied(k);
                    }}
                  >
                    {"{" + k + "}"}
                  </button>
                  <span className="small">
                    {v.aide}
                    <span className="muted"> · ex. {v.exemple}</span>
                    {copied === k && <em className="copied"> copié</em>}
                  </span>
                </li>
              ))}
          </ul>
          {template.code === "convocation_oral" && (
            <p className="small muted">
              Le jury n’apparaît jamais sur la convocation : le candidat
              ne connaît que son heure de passage et le lieu.
            </p>
          )}
        </section>
        <section className="panel template-preview">
          <h2>Aperçu</h2>
          {!preview ? (
            <p className="small muted">
              Cliquez sur « Voir l’aperçu » pour afficher le courrier avec des
              valeurs d’exemple.
            </p>
          ) : preview.pdf ? (
            <>
              <iframe title={"Aperçu · " + template.titre} src={preview.pdf} />
              <a className="small" href={preview.pdf} download={`apercu-${template.code}.pdf`}>
                Télécharger l’aperçu (PDF)
              </a>
            </>
          ) : (
            <>
              <p className="small">
                <strong>Objet :</strong> {preview.objet}
              </p>
              <iframe title={"Aperçu · " + template.titre} sandbox="" srcDoc={preview.html} />
            </>
          )}
        </section>
      </aside>
    </div>
  );
}

function TextField({
  name,
  value,
  onChange,
}: {
  name: string;
  value: Content[string];
  onChange: (v: Content[string]) => void;
}) {
  const meta = LABELS[name] ?? { label: name, help: "" };
  if (typeof value === "number")
    return (
      <Field label={meta.label} help={meta.help}>
        <input
          type="number"
          min={0}
          max={240}
          step={5}
          value={value}
          onChange={(e) =>
            onChange(Math.max(0, Math.min(240, Math.round(Number(e.target.value) || 0))))
          }
        />
      </Field>
    );
  if (Array.isArray(value))
    return (
      <Field label={meta.label} help={meta.help} hint="Une ligne par élément (12 au maximum).">
        <textarea
          rows={meta.rows ?? 4}
          value={value.join("\n")}
          onChange={(e) => onChange(e.target.value.split("\n").slice(0, 12))}
        />
      </Field>
    );
  return (
    <Field label={meta.label} help={meta.help}>
      {meta.rows ? (
        <textarea rows={meta.rows} value={String(value)} onChange={(e) => onChange(e.target.value)} maxLength={6000} />
      ) : (
        <input type="text" value={String(value)} onChange={(e) => onChange(e.target.value)} maxLength={200} />
      )}
    </Field>
  );
}
