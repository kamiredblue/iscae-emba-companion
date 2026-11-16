# ISCAE EMBA Companion

Application web en **Next.js 16, React 19, TypeScript strict et PostgreSQL**, alignée sur [L1 v0.2](docs/Cahier_analyse_fonctionnelle_ISCAE_EMBA_Phase1.pdf) et [L2 v0.3](docs/Dossier_architecture_ISCAE_EMBA_Phase1.pdf). L’accueil, l’inscription, les espaces candidat, coordination et administration sont fonctionnels. Le logo officiel, Inter local et les couleurs ISCAE sont servis par l’application.

Les dossiers, réponses, pièces, propositions confirmées, dépôts, comptes et historiques sont enregistrés dans PostgreSQL. Le chatbot utilise exclusivement un adaptateur déterministe simulé, sans fournisseur IA ni clé externe. Les anciens écrans simulés et leur outil d’import ont été retirés. Le site fonctionne de manière autonome ; le logo est conservé dans `public/brand/`.

## Installation locale sur ce PC Windows

Prérequis : Node.js 24 et npm 11, déjà disponibles sur ce PC. Les commandes ci-dessous utilisent `npm.cmd` pour éviter un blocage de `npm.ps1` par PowerShell. Fermer puis rouvrir le terminal si Node vient d’être installé et si `npm` n’est pas reconnu.

**Terminal 1**, à la racine du dépôt :

```powershell
cd C:\Users\kamir\Projets\iscae-emba-companion
npm.cmd ci
npm.cmd run setup:local
npm.cmd run db:local
```

Garder ce terminal ouvert. `setup:local` crée `.env.local` avec des secrets aléatoires, sans remplacer une configuration existante. `db:local` lance un véritable serveur PostgreSQL 18 sur `127.0.0.1:54329`, sans Docker ni installation système. Les binaires proviennent de la dépendance de développement `embedded-postgres`. Les données sont conservées dans `.local/postgres`, ignoré par Git. `Ctrl+C` arrête le serveur ; relancer `db:local` retrouve les données.

**Terminal 2** :

```powershell
cd C:\Users\kamir\Projets\iscae-emba-companion
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000), puis « Se connecter ». Utiliser **localhost**, conformément à `BETTER_AUTH_URL`, pour que l’origine des écritures et les cookies correspondent. Si le port est occupé, réutiliser le serveur du dépôt déjà lancé ou l’arrêter avant de relancer la commande. Pour changer de port, adapter également `BETTER_AUTH_URL` dans `.env.local` et redémarrer Next.js.

| Compte fictif               | Rôle                                                  |
| --------------------------- | ----------------------------------------------------- |
| `salma@example.test`        | Candidat A                                            |
| `youssef@example.test`      | Candidat B                                            |
| `coordination@example.test` | Coordination, campagne d’essai                        |
| `admin@example.test`        | Administrateur : création de comptes et habilitations |

Mot de passe fictif commun : **`Emba-Essai-2026!`**. Le seed conserve **trois comptes d’essai** (Salma, Youssef et coordination), **plus le compte administrateur**. Ne pas utiliser ces identifiants pour des données réelles. Les anciens comptes et dossiers déjà présents ne sont pas supprimés.

L’inscription est disponible sur [Créer un compte](http://localhost:3000/inscription), depuis l’accueil et depuis la connexion. Saisir le nom, l’e-mail et un mot de passe de 12 caractères minimum : le compte candidat et son profil sont créés en PostgreSQL, puis la personne rejoint son espace. L’inscription publique attribue uniquement le rôle candidat, sans privilège administratif dérivé du navigateur.

### Compte administrateur

Se connecter sur `/connexion` avec **`admin@example.test` / `Emba-Essai-2026!`**. L’administrateur arrive sur `/administration`, où il peut rechercher les comptes, créer un candidat ou un compte avec des rôles explicites, activer/désactiver un compte, et attribuer les campagnes autorisées à la coordination. Un compte créé par l’administrateur peut ensuite utiliser la connexion normale du site.

Les changements de droits sont transactionnels et audités, avec contrôle de révision. La désactivation révoque les sessions du compte. Le site empêche de supprimer son propre accès administrateur ou le dernier administrateur actif. Le rôle technique seul n’autorise pas à lire les dossiers et pièces : l’instruction exige le rôle coordination et une campagne explicitement attribuée. Les rôles Évaluateur et Administration fonctionnelle peuvent être préparés, mais leurs fonctions M2/configuration restent à développer. Si l’adresse `admin@example.test` appartient déjà à un compte non administrateur, le seed refuse de le promouvoir automatiquement.

`db:seed` nécessite `DEMO_SEED_ENABLED=true` et refuse `NODE_ENV=production`. Il crée la campagne fictive `ESSAI-M1`, sa version de formulaire et ses sources de recette. Il est rejouable et n’efface ni les dossiers ni les mots de passe existants. Le calendrier d’essai est fixé au premier chargement : ouverture la veille, clôture 365 jours après. Une campagne réellement close reste close après un nouveau seed.

## Refaire le scénario demandé

1. Se connecter avec `salma@example.test`. Depuis `/espace`, cliquer sur « Créer ou reprendre mon dossier ». Noter l’URL `/candidatures/<id>`.
2. Dans « Identité », saisir le prénom et le nom, puis cliquer sur **Enregistrer le brouillon**.
3. Ouvrir **Assistant simulé**. Envoyer : `Un master en finance à l’Université Atlas en 2024.` Les valeurs proposées sont modifiables et ne sont pas encore des réponses. Cliquer sur **Confirmer et enregistrer les valeurs**. Si une valeur existe déjà, cocher aussi sa confirmation de remplacement.
4. Recharger la page, revenir au formulaire : prénom et diplôme sont présents dans **le même dossier et la même version de formulaire**. Une déconnexion/reconnexion conserve les mêmes données.
5. Compléter les rubriques obligatoires : nom, prénom, téléphone, diplôme, établissement, année, expérience, motivation et déclaration d’exactitude. Dans « Pièces », joindre un **vrai PDF, PNG ou JPEG** pour le CV et le diplôme (5 Mo maximum par fichier).
6. Ouvrir **Récapitulatif**, relire les réponses enregistrées et les pièces, cocher la confirmation explicite, puis cliquer sur **Confirmer le dépôt**. Le statut devient « Soumis » et le dossier est en lecture seule.
7. Se déconnecter, puis ouvrir une session `coordination@example.test`. Dans **Candidatures**, rechercher le candidat, ouvrir son dossier, télécharger ses pièces et enregistrer « En vérification ». Les contrôles des pièces, une demande de complément datée et la décision de recevabilité sont disponibles. Chaque changement de statut est historisé.
8. Se déconnecter, puis se connecter avec `youssef@example.test`. Le dossier A n’apparaît pas dans sa liste. Coller son URL ou son URL de téléchargement direct : l’accès est refusé. Son propre dossier reste indépendant.

Si le dossier Salma a déjà été déposé, créer un nouveau compte fictif pour recommencer ; les dossiers soumis ne sont pas réinitialisés. Le test automatique ci-dessous crée ses propres comptes à chaque exécution.

**Terminal 3**, PostgreSQL et Next.js restant démarrés :

```powershell
cd C:\Users\kamir\Projets\iscae-emba-companion
npm.cmd run test:m1
```

Le test appelle les véritables routes HTTP, conserve des sessions par cookies séparées et vérifie directement les instantanés PostgreSQL. Il crée des comptes `recette-…@example.test`, des dossiers et une campagne fermée de recette, sans supprimer les données préexistantes. Un succès affiche **RECETTE M1 RÉUSSIE**, avec l’identifiant du dossier. Si l’authentification renvoie 429 après plusieurs essais rapprochés, attendre une minute : les limites de fréquence restent actives pendant les tests.

La recette couvre : persistance formulaire/chatbot après reconnexion, extraction partielle et ambiguë, correction et remplacement explicite, reprise après FAQ, confirmation répétée, dépôt incomplet ou non confirmé, dépôt répété, fichiers faux ou trop grands, lecture privée des pièces, accès à un autre dossier/session, questions hors formulaire, périmètre de coordination, compte désactivé, protection intersite, écritures concurrentes et conflits de révision, période fermée, complément, recevabilité et immutabilité des versions/dépôts. IA-05 est vérifié directement sur les services serveur avec l’assistant désactivé ; le reste du scénario passe par HTTP.

## Vérifier et compiler

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run test:accounts
```

Pour une compilation et un lancement de production locaux, arrêter le serveur de développement avec `Ctrl+C`, puis, en gardant PostgreSQL actif :

```powershell
npm.cmd run build
npm.cmd run start
```

Les contrôles réalisés comprennent les tests unitaires, la recette HTTP/PostgreSQL et la compilation. `test:accounts` exige le serveur et PostgreSQL démarrés, comme `test:m1` : il vérifie inscription, création administrative, connexion, rôles, campagnes, désactivation et refus des accès non autorisés. Les deux recettes créent leurs propres utilisateurs fictifs sans supprimer les données existantes. Aucun navigateur pilotable n’était connecté à cette session : les clics, le rendu visuel et l’accessibilité en navigateur restent à vérifier manuellement avec les étapes ci-dessus. Le contrôle de production a porté sur la compilation ; les recettes HTTP ont utilisé le serveur local de développement.

## Configuration et PostgreSQL existant

[.env.example](.env.example) contient uniquement des valeurs de remplacement. Aucun secret ni aucune base n’est versionné. Les variables restent côté serveur, sans préfixe `NEXT_PUBLIC_`.

| Variable             | Utilisation                                                                            |
| -------------------- | -------------------------------------------------------------------------------------- |
| `DATABASE_URL`       | Connexion de l’application, compte SQL sans privilège de création                      |
| `DATABASE_ADMIN_URL` | Compte de migrations/seed ; à défaut, ces scripts utilisent `DATABASE_URL`             |
| `BETTER_AUTH_SECRET` | Secret aléatoire d’au moins 32 caractères                                              |
| `BETTER_AUTH_URL`    | Origine exacte de l’application, par défaut `http://localhost:3000`                    |
| `ASSISTANT_ENABLED`  | `false` désactive propositions et confirmations ; le formulaire continue à fonctionner |
| `DEMO_SEED_ENABLED`  | Autorise explicitement les seules données fictives du seed et de la recette            |
| `LOCAL_DB`           | `1` uniquement pour le serveur PostgreSQL local fourni                                 |

Pour utiliser un autre PostgreSQL, renseigner `.env.local` à partir de l’exemple, retirer `LOCAL_DB`, créer la base et les rôles SQL avec votre administrateur, puis lancer `db:migrate` et `db:seed`. Générer un secret avec `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`. Après chaque migration, le rôle d’application doit recevoir `USAGE` sur le schéma et `SELECT, INSERT, UPDATE, DELETE` sur les tables nécessaires, à l’exclusion de `schema_migration`. Le script local applique ces droits automatiquement au rôle `emba_app`, distinct du compte propriétaire des migrations. Ne pas mettre des secrets en argument de commande ou dans le dépôt.

Les migrations SQL ordonnées sont dans `db/migrations/`. `db:migrate` utilise un verrou PostgreSQL, une transaction par migration et une empreinte pour refuser une migration déjà appliquée qui aurait été modifiée. Toute évolution passe par un **nouveau fichier**. Il n’existe pas de commande de remise à zéro destructive. Sauvegarder la base avant une migration d’un environnement partagé.

Les pièces de cette première implémentation sont stockées en `bytea` dans PostgreSQL, hors de `public/`. Elles sont donc sauvegardées avec les données du dossier. Leur contenu est servi uniquement par `/api/v1/pieces/:id/contenu`, après authentification et autorisation sur le dossier, avec téléchargement forcé et cache privé désactivé. Le serveur contrôle taille et signature de format ; il ne réalise pas d’analyse antivirus. Le remplacement conserve une nouvelle référence, afin de préserver les pièces des dépôts précédents. Pour un déploiement institutionnel, remplacer cet adaptateur par un stockage privé approuvé si le volume le nécessite, avec analyse des fichiers et procédure de restauration testée.

## Architecture et garanties M1

```text
src/app/                 Accueil, connexion, aide et pages M1
src/app/api/auth/         Better Auth : comptes et sessions PostgreSQL
src/app/api/v1/           API HTTP M1, erreurs et protection intersite
src/components/m1/       Interface fonctionnelle ISCAE
src/server/              Authentification, autorisations, validations, transactions
src/lib/m1-types.ts       Contrats partagés avec l’interface
db/migrations/           Schéma versionné, contraintes et protections d’historique
scripts/                 Configuration locale, PostgreSQL, migrations, seed, recette
public/brand/            Logo institutionnel local
tests/                   Tests unitaires des validations M1 et des comptes
```

Les comptes et sessions sont gérés par [Better Auth](https://better-auth.com/docs/integrations/next). Le candidat possède un profil stable. Les rôles et les campagnes attribuées à la coordination sont lus en base à chaque requête. Un rôle technique ne donne aucun droit implicite sur un dossier ou une pièce. Les contrôles s’appliquent à chaque route, y compris aux téléchargements, et un dossier privé hors périmètre répond 404. Les écritures M1 par cookie exigent une origine conforme à `BETTER_AUTH_URL` ; Better Auth protège ses propres routes et limite les tentatives de connexion.

Un dossier au plus est créé par candidat et campagne. Les questions, catégories de pièces et réponses sont rattachées à sa version de formulaire ; des clés étrangères composées empêchent une réponse ou pièce d’une autre version. Une définition publiée ne peut plus être éditée, y compris par SQL. Les formulaires sont rendus depuis leurs questions versionnées. Les brouillons partiels sont acceptés ; le dépôt vérifie les types, bornes, champs obligatoires, déclaration, pièces et calendrier côté serveur.

Formulaire, confirmation du chatbot, téléversement et dépôt prennent un verrou sur le même dossier. Une révision périmée produit 409 ; l’interface demande une relecture avant de réessayer. Le dépôt possède une clé d’idempotence et crée dans la même transaction l’instantané immuable, le statut, l’historique et un accusé de réception en attente. Aucun e-mail n’est effectivement envoyé : le travailleur et le fournisseur d’envoi restent à brancher. Les métadonnées d’audit excluent réponses et conversations ; les lectures de pièces sont tracées.

Le chatbot ne peut pas déposer une candidature par un message libre. Ses propositions ciblent uniquement les questions de la version du dossier et passent par les mêmes validations et services d’écriture que le formulaire. Les corrections sont possibles avant confirmation ; le remplacement d’une réponse demande une confirmation séparée. Les confirmations sont transactionnelles et rejouables sans double écriture. Les exemples reconnus comprennent diplôme/établissement/année, poste/employeur/expérience et `code: valeur` (par exemple `year: 2024`). L’extraction reste limitée et déterministe. Les propositions expirent après 24 h et sont purgées à la reprise d’une session ; aucune transcription brute n’est stockée. La reprise conserve les réponses et recalcule la question en attente. Les pièces ne transitent jamais par le chatbot.

Le référentiel de recette est explicitement **fictif et non officiel**. Les réponses générales n’utilisent que les sources marquées approuvées et publiées pour cette campagne d’essai, avec références affichées. Une information absente renvoie vers la coordination. Cela ne constitue pas une approbation des sources par l’ISCAE pour des candidats réels.

## Règles provisoires à valider avec l’ISCAE

Les sections 12 du L1 et 15 du L2 restent applicables. Les règles suivantes sont **des paramètres d’essai ou des choix provisoires**, et non des règles officielles :

- Un dossier par candidat et campagne ; version conservée dès sa création. Aucune migration automatique d’un brouillon vers une nouvelle version.
- Champs obligatoires du seed et liste de pièces simplifiés : CV et diplôme obligatoires, autres catégories facultatives, un fichier courant par catégorie, PDF/PNG/JPEG, 5 Mo. Le formulaire Word complet, rubriques répétables, recommandations séparées, exigences conditionnelles et modalités numériques de consentement/signature doivent être approuvés.
- Calendrier en UTC en base, affiché dans le fuseau du navigateur. Écritures autorisées de l’ouverture incluse à la clôture exclue. Fuseau et horaire officiels à confirmer.
- Transitions : `brouillon → soumis → en_verification → recevable / non_recevable`, ou `en_verification → incomplet → en_verification`. Une demande de complément motivée comporte une échéance future et autorise des corrections jusqu’à cette échéance, même après la clôture initiale. Toutes les rubriques sont alors modifiables. Ce périmètre, ces délais et les réouvertures après décision restent à valider.
- Complétude distincte de recevabilité : aucun seuil de diplôme ou d’expérience, aucune exception ni décision d’admission n’est calculé automatiquement. La coordination décide et motive les décisions.
- Périmètre de coordination par campagne ; accès détaillés aux champs, gestion institutionnelle des habilitations et cycle de vie des comptes à confirmer. La gestion des comptes et des rôles est disponible à l’administrateur ; les procédures d’approbation institutionnelles restent à valider.
- Choix d’identité locale pour les essais. Vérification d’e-mail, récupération de compte, SSO éventuel, fournisseur d’envoi, HTTPS, sauvegardes/restauration, hébergement, analyse des pièces et formalités de protection des données à définir avant des comptes réels.
- Assistant simulé, référentiel fictif, propositions conservées 24 h et audit minimal : durée, sources officielles, message d’information, approbation du périmètre et activation pour des candidats réels à valider. Aucun fournisseur IA n’est appelé.
- Exports individuels PDF, exports CSV/Excel, imports et vues sauvegardées ne sont pas branchés à la base dans cette étape. Les formats et droits restent à valider.

## Ce qui reste pour M2

M2 doit réutiliser `candidat.id` et `candidature.id`, et n’accepter à l’affectation que les dossiers `recevable` contrôlés côté serveur. Restent à créer : migrations des sessions, épreuves, créneaux, commissions et affectations ; convocations et travailleur d’envoi ; présences/incidents ; évaluations affectées et grilles versionnées ; verrouillage des notes, coefficients et calculs officiels ; résultats et exports autorisés. Les règles écrit/oral, barèmes, absences, corrections et arrondis doivent être validées avant leur implémentation.

## Références

- [AGENTS.md](AGENTS.md).
- [L1 v0.2 — Analyse fonctionnelle](docs/Cahier_analyse_fonctionnelle_ISCAE_EMBA_Phase1.pdf).
- [L2 v0.3 — Architecture](docs/Dossier_architecture_ISCAE_EMBA_Phase1.pdf).
- [Recette M1](docs/RECETTE_M1.md).
