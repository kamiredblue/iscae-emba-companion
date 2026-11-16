# ISCAE EMBA Companion

Prototype de démonstration **Next.js / React en TypeScript strict**, construit à partir du [fichier Figma ISCAE EMBA Companion](https://www.figma.com/design/Yx3tDmoZ6nNd6Ukb3TFlTt/Sans-titre?node-id=0-1), sur le socle L3 aligné sur le **L1 v0.2** et le **L2 v0.3** du 15 novembre 2026.

**Les 107 écrans et variantes du Figma sont importés.** Les onglets de comptes, habilitations, opérations et journaux, vues enregistrées, incidents et dossiers secondaires sont disponibles. L’assistant reprend la nouvelle présentation avec historique défilant et saisie fixe en bas. Le [rapport d’import](docs/FIGMA_IMPORT.md) décrit la couverture et les limites. Le prototype ne constitue pas une implémentation des services métier M1/M2.

## Lancer en local

Prérequis : **Node.js 24 LTS** et **npm 11** (fourni avec Node.js 24). Le fichier `.nvmrc` indique la version majeure attendue. Installer Node.js depuis [le site officiel](https://nodejs.org/en/download) si `node --version` ou `npm --version` n’est pas reconnu.

Depuis la racine du dépôt :

```sh
npm ci
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000) pour l’accueil, [les parcours de démonstration](http://localhost:3000/demo) pour choisir un espace, ou [le catalogue complet](http://localhost:3000/demo/ecrans) pour consulter chaque écran. Arrêter le serveur avec `Ctrl+C`.

Le menu **« Espaces et onglets »**, dans la barre de démonstration, donne accès aux espaces candidat, coordination, évaluation et administration. Dans « Comptes et rôles », l’onglet « Opérations et journaux » et l’enregistrement des habilitations sont reliés à leurs écrans respectifs. Les boutons « Début du fil » et « Dernier échange » parcourent l’historique du chat ; Entrée envoie le message et Maj+Entrée ajoute une ligne.

Aucune variable d’environnement, base de données ou clé de service n’est nécessaire à cette étape. `.env.example` documente ce point et contient uniquement un exemple fictif, commenté, pour la future connexion PostgreSQL. Les fichiers `.env` locaux sont ignorés par Git.

Sur Windows, si PowerShell bloque `npm.ps1`, utiliser `npm.cmd` à la place de `npm` dans ces commandes.

Si `npm` n’est pas reconnu après l’installation de Node.js, fermer puis rouvrir l’application qui héberge le terminal (PowerShell, VS Code ou Codex). Pour actualiser le PATH du terminal PowerShell courant sans le redémarrer :

```powershell
$env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
npm --version
```

## Vérifier la compilation

```sh
npm run typecheck
npm test
npm run build
```

`typecheck` génère les types de routes Next.js puis vérifie TypeScript sans produire de JavaScript. `build` produit la version de production et vérifie également les types. Les dépendances sont verrouillées dans `package-lock.json` pour que `npm ci` reproduise l’installation.

Les tests couvrent les 107 composants et leurs styles, les nouveaux onglets, les clarifications, la correction et la confirmation des propositions, les conditions de dépôt de démonstration, les rejeux, le maintien du formulaire quand l’assistant est désactivé, les parcours et le barème fictif. Ils ne remplacent pas une recette dans un navigateur.

Pour servir la version compilée :

```sh
npm run start
```

L’application est alors accessible sur [http://localhost:3000](http://localhost:3000). Il faut exécuter `npm run build` avant `npm run start`.

## Structure et choix techniques

```text
src/app/                Accueil, parcours, catalogue et routes des écrans
src/components/prototype/ État partagé, champs et interactions de démonstration
src/generated/figma/    Composants issus du code Figma, chargés par écran
src/lib/                Styles Figma, navigation et règles du prototype
src/data/               Inventaire, couverture et liaisons des valeurs du Figma
public/figma/           Logo téléchargé depuis Figma, sans URL temporaire
scripts/import-figma.mjs Adaptation reproductible du code fourni par le plugin
tests/                  Tests des parcours et validations de démonstration
docs/                   Références L1/L2 et rapport d’import
```

Le projet utilise Next.js 16, React 19 et l’App Router. Les écrans sont pré-rendus puis deviennent interactifs dans le navigateur. Le code du plugin est converti en styles React/CSS natifs, sans dépendance Tailwind ; chaque écran est chargé dans un module distinct. Le logo est local et la police Inter est servie par l’application via `@fontsource-variable/inter`, sans appel à Google Fonts. La configuration suit [l’installation officielle de Next.js](https://nextjs.org/docs/app/getting-started/installation).

La génération automatique de consignes par Next.js est désactivée (`agentRules: false`) pour préserver le fichier `AGENTS.md` du dépôt.

Le L2 prévoit ensuite une API HTTP dans Next.js sous `/api/v1`, des services métier côté serveur et PostgreSQL. Les contrôles d’accès devront s’appliquer sur chaque ressource ; les pièces devront rester dans un stockage privé. Ces couches seront introduites avec les parcours concernés, après validation des choix nécessaires.

## Périmètre de cette étape

L’interface comprend les écrans importés de candidature, les états de dossier, l’instruction, la planification, les convocations, les présences, la notation, les résultats, la configuration et l’assistant scénarisé. Les comptes et rôles sont des points d’entrée de démonstration ; ils n’authentifient personne. Les actions d’envoi et d’export sont simulées.

Les réponses du formulaire et les propositions de l’assistant partagent un état en mémoire pendant la navigation. Une proposition ne modifie les réponses qu’après confirmation ; le dépôt requiert une action explicite, un diplôme et des champs renseignés. En mode assisté, les rubriques académiques et professionnelles doivent également avoir été confirmées. Les demandes d’information conservent la question de collecte en attente. Les clarifications et l’extraction des exemples sont déterministes, sans appel à un modèle. Un message annonçant un dépôt ne suffit pas à soumettre le dossier : le bouton « Confirmer le dépôt » reste nécessaire.

Un document local n’est pas téléversé : seul son nom est utilisé. Les mots de passe et les conversations ne sont ni persistés ni transmis. Les rôles, périmètres, vues et incidents modifiés restent des paramètres de démonstration en mémoire. Recharger la page ou utiliser « Réinitialiser » rétablit les données fictives.

Les services réels **M1/M2**, l’authentification, les autorisations côté serveur, les API, transactions, migrations PostgreSQL, pièces privées, notifications et exports restent à implémenter. Aucun fournisseur externe ni modèle IA n’est connecté. Les dates 2027/2028, seuil de fichier de 5 Mo et barèmes affichés proviennent de la maquette et sont des paramètres fictifs, à valider pour le réel. Aucune décision d’admission n’est calculée.

Pour réimporter du code après une modification du Figma, fournir au script des fichiers JSON contenant des entrées `{ "id": "18:90", "code": "...code React get_design_context..." }` :

```sh
node scripts/import-figma.mjs chemin/contextes-figma.json
```

Le script met à jour les composants concernés et conserve les autres écrans déjà importés. Les images doivent être téléchargées dans `public/figma/` avant leur utilisation ; aucune URL temporaire d’asset Figma ne doit rester dans le code. Ne pas modifier manuellement les fichiers générés : adapter le script ou les composants partagés.

Le développement et les démonstrations utilisent exclusivement des données fictives, conformément à `AGENTS.md` : Salma El Amrani, EMBA-014 et les autres profils de la maquette.

## Prise en compte de L1 v0.2 et L2 v0.3

Ces révisions conservent la pile technique du socle et ajoutent l’assistant décrit en section 6 du L1 et en section 14 du L2. Les écrans de conversation importés sont accessibles en démonstration. L’extension réelle et son activation pour des candidats restent soumises à validation du périmètre par l’ISCAE.

L’implémentation de M1 devra respecter les points suivants :

- **Sources** : les questions générales peuvent être publiques, avec limitation de fréquence. Utiliser uniquement le référentiel approuvé et publié de la campagne, citer les sources et orienter vers la coordination si l’information manque ou se contredit.
- **Dossier partagé** : la collecte conversationnelle nécessite une authentification et réutilise le brouillon, ses pièces et sa version de formulaire. La reprise conserve la question en attente, y compris après une question informative. Le formulaire reste utilisable si l’assistant est désactivé ou indisponible.
- **Confirmation** : le modèle propose des champs structurés ; le serveur contrôle les codes, les types et les contraintes. Seules les valeurs confirmées ou corrigées par le candidat sont enregistrées. Tout remplacement d’une valeur existante demande une confirmation explicite.
- **Intégrité** : les confirmations vérifient la révision et appliquent les réponses et l’état des propositions dans une même transaction. Les rejeux ne créent pas de doublon. Le dépôt réutilise l’opération M1 après relecture et action explicite du candidat. La recevabilité relève de la coordination.
- **Données** : le modèle reçoit seulement les champs et extraits utiles, sans pièce, secret ou identifiant technique. Les échanges bruts ne sont pas conservés en transcription ni dans les journaux. La reprise utilise les réponses enregistrées et la question en attente ; la conservation des propositions temporaires reste à valider.

Le L2 propose les tables `session_assistee`, `proposition_assistee` et `source_assistant`. Il prévoit au plus une session active par dossier ; les valeurs confirmées alimentent la table M1 `reponse`. Ces tables et leurs migrations seront introduites avec M1.

Les opérations suivantes sont des **contrats à implémenter**, sous le préfixe `/api/v1` :

| Opération | Accès | Rôle prévu |
| --- | --- | --- |
| `POST /assistant/questions` | Public | Réponse sourcée ou orientation vers la coordination |
| `PUT /candidatures/:id/assistant` | Candidat propriétaire | Ouverture ou reprise de la session du brouillon |
| `POST /assistant/:id/messages` | Candidat propriétaire | Question, propositions de champs ou clarification |
| `POST /assistant/:id/confirmations` | Candidat propriétaire | Enregistrement des valeurs confirmées avec contrôle de révision |
| `POST /candidatures/:id/depot` | Candidat propriétaire | Dépôt M1 existant dans le contrat, commun aux deux modes |

Le futur modèle sera isolé derrière un adaptateur côté serveur. Le prototype courant utilise des transitions scénarisées dans le navigateur, sans extraction par un modèle. Aucune dépendance ni clé de service IA n’est nécessaire.

La future recette des services réels couvrira **IA-01 à IA-05** : réponses sourcées, extraction et correction avant confirmation, reprise du brouillon dans les deux modes, dépôt complet et confirmé, et continuité du formulaire lorsque l’assistant est désactivé. Le L2 ajoute les accès à une session d’un autre candidat, les questions hors formulaire, les conflits de révision et les confirmations ou dépôts répétés. La navigation de démonstration et les tests locaux ne remplacent pas cette recette ni les contrôles serveur.

## Décisions à valider avec l’ISCAE

Les documents L1 et L2 restent des propositions à valider. Avant d’implémenter les parcours, confirmer notamment :

- L’hébergement, les fournisseurs d’identité, de stockage privé et d’envoi, ainsi que le contrôle institutionnel des comptes.
- Les règles M1 : campagnes et unicité des dossiers, calendrier, recevabilité, statuts et transitions, corrections et réouvertures.
- Le formulaire officiel, les pièces requises, leurs formats, tailles et quantités, les exigences conditionnelles et les modalités de consentement.
- Les habilitations par rôle et par donnée, la conservation, l’archivage et la restauration.
- Les règles M2 : déroulement écrit/oral, grilles, barèmes, coefficients, calculs, absences et corrections ; les formats d’export et d’import.
- L’assistant : ajout au périmètre, référentiel officiel et publication des sources, message d’information, modalités de reprise, contact de coordination, fournisseur, hébergement et conditions de traitement, conservation des propositions et activation pour des candidats réels.

Ces décisions ne sont pas codées dans le socle actuel. Leur liste détaillée figure dans la section 12 du L1 et la section 15 du L2.

## Références

- [Consignes du dépôt](AGENTS.md).
- [L1 v0.2 — Cahier d’analyse fonctionnelle](docs/Cahier_analyse_fonctionnelle_ISCAE_EMBA_Phase1.pdf).
- [L2 v0.3 — Dossier d’architecture](docs/Dossier_architecture_ISCAE_EMBA_Phase1.pdf).
