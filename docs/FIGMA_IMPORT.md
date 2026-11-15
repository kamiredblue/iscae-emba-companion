# Import du prototype Figma

Source : [ISCAE EMBA Companion](https://www.figma.com/design/Yx3tDmoZ6nNd6Ukb3TFlTt/Sans-titre?node-id=0-1).

86 écrans sur 107 ont été récupérés via `get_design_context` avec capture de référence, puis adaptés en React/TypeScript et CSS natif. Les composants correspondants sont dans `src/generated/figma/`. Le logo est enregistré dans `public/figma/iscae-logo.png`, sans URL temporaire.

Le quota MCP du compte Figma Education a bloqué la lecture des écrans restants. Ils ne sont pas inventés : leur route affiche le statut de l’import, et ils sont repérés dans le catalogue `/demo/ecrans`.

## Écrans restant à importer

| Nœud Figma | Écran |
| --- | --- |
| 18:194 | E12 — Vue enregistrée et export |
| 18:196 | E13 — Comptes et rôles |
| 18:198 | E13 — Opérations et journaux autorisés |
| 18:4307 | E08 — Incident enregistré |
| 18:4376 | E13 — Habilitations enregistrées |
| 18:5309 | E05 — Consultation • EMBA-011 |
| 18:5387 | E05 — Consultation • EMBA-009 |
| 18:5465 | E05 — Consultation • EMBA-008 |
| 18:5543 | E05 — Consultation • EMBA-007 |
| 18:5621 | E05 — Consultation • EMBA-006 |
| 18:5699 | E05 — Consultation • EMBA-005 |
| 18:5777 | E05 — Consultation • EMBA-004 |
| 18:5855 | E05 — Consultation • EMBA-003 |
| 29:1634 | E03-B — Vérifier ma candidature • Éléments manquants |
| 29:1684 | E03-B — Dépôt bloqué par la validation |
| 29:1734 | E03-B — Vérifier ma candidature |
| 29:1834 | E03-A — Préciser l’établissement |
| 29:1884 | E03-A — Préciser l’année |
| 29:1934 | E02-A — Brouillon enregistré avec l’assistant |
| 29:2894 | E03-A — Question sans réponse dans les sources |
| 29:2963 | E03-B — Candidature soumise • Lecture seule |

## Vérification et limites

Les contrôles locaux couvrent TypeScript, la compilation, les transitions et validations du prototype, et les réponses HTTP des écrans importés. Aucun navigateur connecté n’était disponible pour vérifier le rendu visuel ou les interactions de bout en bout. La conformité visuelle finale et les écrans manquants restent donc à vérifier.

Les parcours sont des simulations avec données fictives. Aucun compte, message, export, décision d’admission ou téléversement réel n’est produit. Le formulaire et l’assistant partagent les réponses confirmées dans la mémoire du navigateur ; recharger la page réinitialise les données.
