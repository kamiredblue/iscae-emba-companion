"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="import-status">
      <h1>Le service est momentanément indisponible</h1>
      <p>
        Vérifiez que PostgreSQL est démarré, que les migrations sont appliquées
        et que .env.local est configuré.
      </p>
      <button className="primary" onClick={reset}>
        Réessayer
      </button>{" "}
      <Link href="/">Retour à l’accueil</Link>
    </main>
  );
}
