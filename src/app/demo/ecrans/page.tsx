import Link from "next/link";
import manifest from "@/data/figma-manifest.json";
import report from "@/data/figma-import.json";
import { screenHref } from "@/lib/demo-model";

export default function ScreensPage() {
  return <main className="screen-catalogue"><Link href="/demo">← Parcours de démonstration</Link><h1>Les écrans du prototype</h1><p>{report.imported.length} écrans importés depuis le code Figma. {report.missing.length ? `${report.missing.length} écrans restent à importer.` : "Tous les écrans et onglets sont disponibles."}</p><p>Les comptes, envois, documents et notes sont fictifs. La démonstration ne crée aucun compte réel et ne décide d’aucune admission.</p><ul>{manifest.map(screen => <li key={screen.id}><Link href={screenHref(screen.id)}>{screen.name}</Link><span>{report.imported.includes(screen.id) ? "Disponible" : "Import à compléter"}</span><a href={`https://www.figma.com/design/Yx3tDmoZ6nNd6Ukb3TFlTt/Sans-titre?node-id=${screen.id.replace(":", "-")}`} target="_blank" rel="noreferrer">Figma ↗</a></li>)}</ul></main>;
}
