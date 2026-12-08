"use client";
import "./chat.css";
import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type ChatSource = { title: string; reference: string; version?: string };
export type ChatItem = {
  id: string;
  role: "assistant" | "user";
  text?: string;
  sources?: ChatSource[];
  tone?: "error" | "success" | "warn";
  /** Bloc riche affiché sous le texte (carte de confirmation, résultats…). */
  content?: ReactNode;
  /** Bloc affiché avant le texte (reçu d’enregistrement…). */
  before?: ReactNode;
};

/** Réponse rapide : texte simple, ou bouton principal / discret. */
export type Suggestion = string | { label: string; kind?: "main" | "soft" };

let counter = 0;
export const chatId = () => `m${Date.now().toString(36)}${(counter++).toString(36)}`;

export function Spark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5c.5 3.9 1.6 6.3 3.2 7.8 1.6 1.5 3.9 2.4 6.3 2.7-2.4.3-4.7 1.2-6.3 2.7-1.6 1.5-2.7 3.9-3.2 7.8-.5-3.9-1.6-6.3-3.2-7.8C7.2 14.2 4.9 13.3 2.5 13c2.4-.3 4.7-1.2 6.3-2.7 1.6-1.5 2.7-3.9 3.2-7.8Z" />
    </svg>
  );
}

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** Texte simple : paragraphes, listes « - » et **gras**. Aucun HTML interprété. */
export function RichText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length)
      blocks.push(
        <ul key={blocks.length}>
          {list.map((l, i) => (
            <li key={i}>{inline(l)}</li>
          ))}
        </ul>,
      );
    list = [];
  };
  for (const line of text.split(/\n/)) {
    const bullet = line.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)$/);
    if (bullet) list.push(bullet[1]);
    else {
      flush();
      if (line.trim()) blocks.push(<p key={blocks.length}>{inline(line)}</p>);
    }
  }
  flush();
  return <div className="cw-text">{blocks}</div>;
}

function Typing({ hint }: { hint?: string }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="cw-msg assistant" role="status" aria-label="Réponse en cours">
      <span className="cw-avatar">
        <Spark />
      </span>
      <div className="cw-body">
        <span className="cw-typing" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        {slow && hint && <span className="cw-hint">{hint}</span>}
      </div>
    </div>
  );
}

export function ChatWindow({
  title,
  status,
  statusTone,
  items,
  busy,
  busyHint,
  empty,
  suggestions,
  quick,
  onSuggestion,
  value,
  onChange,
  onSend,
  placeholder,
  disabled,
  actions,
  after,
  footer,
  progress,
  style,
  className,
  onFiles,
  accept,
  attachLabel = "Joindre un document",
}: {
  title: string;
  status?: string;
  statusTone?: "live" | "demo" | "off";
  items: ChatItem[];
  busy?: boolean;
  busyHint?: string;
  empty?: { title: string; text: string };
  suggestions?: Suggestion[];
  /** Réponses rapides alignées sous le dernier message (plutôt que centrées). */
  quick?: boolean;
  onSuggestion?: (s: string) => void;
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  placeholder?: string;
  disabled?: boolean;
  actions?: ReactNode;
  after?: ReactNode;
  footer?: ReactNode;
  /** Avancement affiché sous l’en-tête : { done, total, label }. */
  progress?: { done: number; total: number; label: string };
  style?: CSSProperties;
  className?: string;
  /** Fichiers joints par le trombone ou par glisser-déposer dans la fenêtre. */
  onFiles?: (files: File[]) => void;
  accept?: string;
  attachLabel?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const canAttach = !!onFiles && !disabled;
  const stick = useRef(true);
  const [away, setAway] = useState(false);
  const last = items[items.length - 1];
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (stick.current || last?.role === "user")
      el.scrollTo({ top: el.scrollHeight });
  }, [items.length, last, busy, after]);
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 180) + "px";
  }, [value]);
  const canSend = !disabled && !busy && value.trim().length > 0;
  const toneClass =
    statusTone === "demo" ? " demo" : statusTone === "off" ? " off" : "";
  return (
    <section
      className={"cw" + (className ? " " + className : "") + (dragging ? " dragging" : "")}
      style={style}
      onDragOver={(e) => {
        if (!canAttach || !e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        if (!canAttach) return;
        e.preventDefault();
        setDragging(false);
        const files = [...e.dataTransfer.files];
        if (files.length) onFiles!(files);
      }}
    >
      {dragging && (
        <div className="cw-dropzone" aria-hidden="true">
          <span>Déposez vos documents ici</span>
        </div>
      )}
      <header className="cw-top">
        <div className="cw-id">
          <span className="cw-avatar">
            <Spark />
          </span>
          <div>
            <strong>{title}</strong>
            {status && (
              <span className={"cw-status" + toneClass}>
                <i aria-hidden="true" />
                {status}
              </span>
            )}
          </div>
        </div>
        {actions && <div className="cw-top-actions">{actions}</div>}
      </header>
      {progress && progress.total > 0 && (
        <div className="cw-progress">
          <span>{progress.label}</span>
          <div
            className="cw-progress-bar"
            role="progressbar"
            aria-label="Avancement du dossier"
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.done}
          >
            <i style={{ width: (100 * progress.done) / progress.total + "%" }} />
          </div>
          <b>{Math.round((100 * progress.done) / progress.total)} %</b>
        </div>
      )}
      <div
        className="cw-scroll"
        ref={scroller}
        tabIndex={0}
        aria-label="Fil de la discussion"
        onScroll={(e) => {
          const el = e.currentTarget;
          const near = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
          stick.current = near;
          setAway(!near);
        }}
      >
        <div className="cw-inner" aria-live="polite">
          {!items.length && empty && (
            <div className="cw-empty">
              <span className="cw-avatar">
                <Spark />
              </span>
              <h3>{empty.title}</h3>
              <p>{empty.text}</p>
            </div>
          )}
          {items.map((m, i) => (
            <div
              key={m.id}
              className={`cw-msg ${m.role}${m.tone ? " tone-" + m.tone : ""}${
                items[i - 1]?.role === m.role ? " cont" : ""
              }`}
            >
              {m.role === "assistant" && (
                <span className="cw-avatar" aria-hidden="true">
                  <Spark />
                </span>
              )}
              <div className="cw-body">
                {m.before}
                {m.text &&
                  (m.role === "user" ? (
                    <div className="cw-text">{m.text}</div>
                  ) : (
                    <RichText text={m.text} />
                  ))}
                {m.content}
                {!!m.sources?.length && (
                  <div className="cw-sources" aria-label="Sources">
                    {m.sources.map((s) => (
                      <span key={s.reference + s.title}>
                        {s.title} · {s.reference}
                        {s.version ? " · " + s.version : ""}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {after}
          {busy && <Typing hint={busyHint} />}
          {!busy && !!suggestions?.length && (
            <div className={"cw-suggest" + (quick ? " quick" : "")}>
              {suggestions.map((s) => {
                const label = typeof s === "string" ? s : s.label;
                const kind = typeof s === "string" ? undefined : s.kind;
                return (
                  <button
                    type="button"
                    key={label}
                    className={kind}
                    disabled={disabled}
                    onClick={() => onSuggestion?.(label)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      {away && (
        <button
          type="button"
          className="cw-jump"
          aria-label="Aller au dernier message"
          onClick={() => {
            const el = scroller.current;
            stick.current = true;
            el?.scrollTo({ top: el.scrollHeight });
          }}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </button>
      )}
      <form
        className="cw-compose"
        onSubmit={(e) => {
          e.preventDefault();
          if (canSend) {
            stick.current = true;
            onSend();
          }
        }}
      >
        <div className="cw-field">
          {onFiles && (
            <>
              <button
                type="button"
                className="cw-attach"
                disabled={!canAttach || busy}
                aria-label={attachLabel}
                title={attachLabel}
                onClick={() => picker.current?.click()}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20.5 11.5l-8.1 8.1a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8" />
                </svg>
              </button>
              <input
                ref={picker}
                type="file"
                multiple
                accept={accept}
                hidden
                onChange={(e) => {
                  const files = [...(e.target.files ?? [])];
                  e.target.value = "";
                  if (files.length) onFiles(files);
                }}
              />
            </>
          )}
          <label htmlFor={`cw-${title}`} className="visually-hidden">
            Votre message
          </label>
          <textarea
            id={`cw-${title}`}
            ref={input}
            rows={1}
            value={value}
            maxLength={4000}
            placeholder={placeholder}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                if (canSend) {
                  stick.current = true;
                  onSend();
                }
              }
            }}
          />
          <button className="cw-send" disabled={!canSend} aria-label="Envoyer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>
        </div>
        {footer && <p className="cw-foot">{footer}</p>}
      </form>
    </section>
  );
}
