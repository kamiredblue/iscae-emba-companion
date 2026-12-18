# ISCAE EMBA Companion

Application web en **Next.js 16, React 19, TypeScript strict et PostgreSQL**, alignée sur [L1 v0.2](docs/Cahier_analyse_fonctionnelle_ISCAE_EMBA_Phase1.pdf) et [L2 v0.3](docs/Dossier_architecture_ISCAE_EMBA_Phase1.pdf). M1 et le parcours M2 écrit/oral utilisent réellement la base. Le logo officiel, Inter local et les couleurs ISCAE sont servis par l’application.

Les dossiers, réponses, pièces, propositions de l’assistant, dépôts, comptes et historiques sont enregistrés dans PostgreSQL. Le chatbot utilise soit un adaptateur déterministe simulé (par défaut), soit un modèle d’IA local via Ollama, sans service externe ni clé (voir « Assistant : modèle d’IA local »). Les anciens écrans simulés et leur outil d’import ont été retirés. Le site fonctionne de manière autonome ; le logo est conservé dans `public/brand/`.

## Installation locale sur ce PC Windows

### Lancement en un double-clic

Ouvrir **[Demarrer-ISCAE.bat](Demarrer-ISCAE.bat)** à la racine du dépôt. Une seule fenêtre suffit : elle démarre PostgreSQL, l’assistant IA local (Ollama, avec téléchargement du modèle `ministral-3:8b` la première fois, environ 6 Go, puis chargement en mémoire) et le site, puis ouvre le navigateur sur l’adresse locale. Si Ollama n’est pas installé, le lanceur l’indique et le site fonctionne quand même (le chat renvoie vers le formulaire). Garder cette fenêtre ouverte ; appuyer sur **Entrée** ou **Ctrl+C** pour arrêter les services qu’elle a démarrés. Les services déjà en cours d’exécution sont réutilisés et ne sont pas arrêtés par ce lanceur. Les données du dossier sont conservées.

Le premier lancement peut installer les dépendances, créer `.env.local` si nécessaire, appliquer les migrations et charger les comptes fictifs **uniquement si la base est vide et `DEMO_SEED_ENABLED=true`**. La configuration, les comptes existants et les réponses ne sont pas réinitialisés. Le lanceur détecte également un autre lanceur déjà ouvert et un port occupé par un autre service.

Équivalent depuis un seul terminal :

```powershell
npm.cmd run local
```

**Mise à jour M2 d’une base existante** : installer les nouvelles dépendances avec `npm.cmd ci` après avoir arrêté le lanceur, puis lancer `npm.cmd run local -- --seed`. Cette commande démarre PostgreSQL si nécessaire, applique les migrations, ajoute explicitement les nouvelles données fictives sans réinitialiser les dossiers, puis lance le site. Elle exige `DEMO_SEED_ENABLED=true` hors production. Pour les démarrages suivants, le double-clic ou `npm.cmd run local` suffit. Si un lanceur tourne déjà, conserver sa fenêtre et exécuter `npm.cmd run db:migrate` puis `npm.cmd run db:seed` dans un autre terminal.

La troisième fenêtre mentionnée plus bas sert uniquement à la recette automatique ; elle n’est jamais nécessaire pour utiliser l’application. Les commandes séparées restent disponibles pour le développement ou le diagnostic. La version fonctionnelle du projet se trouve sur la branche `main` ; une ancienne branche de prototype ne contient pas les services PostgreSQL.

### Lancement manuel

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

| Compte fictif                                 | Rôle                                                                        |
| --------------------------------------------- | --------------------------------------------------------------------------- |
| `salma@example.test`                          | Candidate, dossier 2026/2027 en brouillon                                   |
| `concours@example.test`                       | Amal, candidate présélectionnée (dossier recevable 2026/2027)               |
| `coordination@example.test`                   | Coordination Concours : candidatures, documents, courriers, concours        |
| `fonctionnel@example.test`                    | Responsable pédagogique Executive MBA : grille de l’oral, coefficients, seuil |
| `jury-a@example.test` … `jury-d@example.test` | Jury Oral, présidents des jurys A à D : saisissent la note de l’oral        |
| `evaluateur@example.test` … `evaluateur4@…`   | Jury Oral, membres des jurys                                                |
| `correcteur@example.test`                     | Évaluateur épreuve écrite : note sur 20 de l’écrit                          |
| `admin@example.test`                          | Administrateur : création de comptes et habilitations                       |

Mot de passe commun de tous les comptes de ce poste : **`00000000`** (huit zéros, pour simplifier les essais). Le seed crée aussi 55 candidats fictifs (`prenom.nom@example.test`, même mot de passe) : 35 dossiers déposés pour la session 2026/2027 (ouverte) et 20 pour la session 2025/2026 (fermée). Ne pas utiliser ces identifiants pour des données réelles. Les anciens comptes, mots de passe et dossiers déjà présents ne sont pas réinitialisés.

L’inscription est disponible sur [Créer un compte](http://localhost:3000/inscription), depuis l’accueil et depuis la connexion. Saisir le nom, l’e-mail et un mot de passe de 8 caractères minimum : le compte candidat et son profil sont créés en PostgreSQL, puis la personne rejoint son espace. L’inscription publique attribue uniquement le rôle candidat, sans privilège administratif dérivé du navigateur.

### Compte administrateur

Se connecter sur `/connexion` avec **`admin@example.test` / `00000000`**. L’administrateur arrive sur `/administration`, où il peut rechercher les comptes, créer un candidat ou un compte avec des rôles explicites, activer/désactiver un compte, et attribuer les campagnes autorisées à la coordination. Un compte créé par l’administrateur peut ensuite utiliser la connexion normale du site.

Les changements de droits sont transactionnels et audités, avec contrôle de révision. La désactivation révoque les sessions du compte. Le site empêche de supprimer son propre accès administrateur ou le dernier administrateur actif. Le rôle technique seul n’autorise ni l’instruction M1, ni l’organisation du concours, ni la configuration des grilles, ni la saisie de notes. Les rôles sont explicites et cumulatifs. Pour tester toutes les fonctions avec un même compte, lui attribuer dans **Comptes et rôles** `admin_fonctionnel`, `coordination` et ses campagnes, et `evaluateur` si nécessaire ; les évaluations doivent toujours lui être affectées. Le seed refuse de promouvoir une adresse de recette déjà utilisée sans le rôle privilégié attendu.

`db:seed` nécessite `DEMO_SEED_ENABLED=true` et refuse `NODE_ENV=production`. Une session correspond à une année universitaire : le seed crée la session 2026/2027 (ouverte ; une ancienne campagne `ESSAI-M1` est convertie), ses versions de formulaire (v5 : sexe, secteur d’activité, motivation écrite ou lettre en PDF, justificatif de paiement des frais de dossier de 1 000 DH ; v6 : plusieurs attestations de travail, motivation obligatoire au choix ; v7 : « Autres diplômes et formations » sans condition de date) et ses sources de recette, puis la session 2025/2026 (fermée). Il est rejouable et n’efface ni les dossiers ni les mots de passe existants.

Le complément M2 du seed publie la grille de l’oral `ORAL-EMBA` (5 + 6 + 9 = 20 points, sans coefficient) et crée pour chaque session son concours avec deux épreuves : l’épreuve écrite (une note sur 20, sans grille ni jury) et l’entretien oral (grille). Les dossiers fictifs ont leurs réponses, leurs pièces PDF fictives, un dépôt figé et l’historique de leurs statuts. Le seed ne crée ni notes, ni résultats, ni décision : la règle de calcul par défaut (écrit × 1, oral × 1) s’applique tant que le responsable pédagogique ne la modifie pas.

## Page d’accueil

L’accueil est celui du **portail de candidature**, pas une copie du site officiel : héros bleu nuit avec un aperçu animé d’un dossier qui se remplit, chiffres clés, **test d’éligibilité interactif** (diplôme, années d’expérience, projet ; résultat indicatif), parcours en deux couloirs (« en ligne, à votre rythme » puis « la sélection avec le jury », jusqu’à la lettre d’admission), grille « Ce que vous allez vivre », aperçu animé de l’assistant, questions fréquentes en accordéon et appel final. Les faits (24 mois, vendredi 15h–22h et samedi 9h–17h, conditions, frais, AMBA, Eduniversal 2021) viennent du [site officiel du Groupe ISCAE](https://groupeiscae.ma/fr/executive-mba/), reformulés ; le site officiel fait foi et son lien figure en bas de page, avec l’[album de la promotion](https://digitalpublishing.cloud/EMBA-ISCAE-/).

Animations en CSS avec un petit script (apparition au défilement, compteurs, anneau de progression) ; elles se coupent si le système demande moins de mouvement et le contenu reste lisible sans JavaScript. Polices locales : Inter et Playfair Display.

## Mode démonstration

Le site s’affiche par défaut comme un portail réel : aucune mention « fictif » ou « essai » n’apparaît (seul l’assistant de candidature reste explicitement simulé). Pour une présentation, cliquer en bas de l’accueil sur **Activer le mode démonstration** :

- l’accueil propose des profils fictifs en un clic (Nouveau candidat, Salma candidate, Nora coordination, Lina administration fonctionnelle, Hicham évaluateur, Amal candidate acceptée, administrateur) et un parcours conseillé ; « Nouveau candidat » crée à chaque clic un compte fictif vierge, pour remplir un dossier depuis zéro avec la dernière version du formulaire ;
- un bandeau jaune en haut de toutes les pages permet de **changer de profil** à tout moment, ou de **quitter** le mode (déconnexion et retour à l’accueil) ;
- les convocations PDF téléchargées portent la mention « Mode démonstration : données fictives » ;
- l’assistant de candidature reste **simulé** (réponses programmées, reproductibles), même si le modèle d’IA local est configuré pour l’usage réel.

Le bouton n’existe que si `DEMO_SEED_ENABLED=true` **et** si l’administrateur l’autorise : un grand interrupteur « Mode démonstration » en haut de **Comptes et rôles** l’active ou le désactive pour tout le monde (réglage enregistré en base, avec la date et l’auteur du dernier changement). Désactivé, le bouton disparaît de l’accueil, le bandeau ne s’affiche plus et la connexion aux profils fictifs est refusée, même pour une personne qui avait déjà ouvert le mode. La recette `test:m1` exige que le mode soit autorisé. Les profils utilisent les comptes créés par `npm.cmd run db:seed` ; le mot de passe reste côté serveur. Le choix est mémorisé dans un cookie du navigateur (`iscae_demo`) ; il n’accorde aucun droit supplémentaire.

## Photo de profil

Chaque compte peut ajouter une photo dans **Mon profil** (menu de gauche ou clic sur l’avatar en haut à droite) : glisser-déposer ou choix du fichier, aperçu, enregistrement ou retrait. Formats JPEG, PNG ou WebP, 2 Mo au plus, contrôlés par leur contenu ; les métadonnées EXIF des JPEG (dont la position GPS) sont retirées. La photo apparaît dans l’en-tête, sur le dossier du candidat et dans la liste des candidatures de la coordination. Elle est stockée en base et n’est servie qu’au titulaire et aux personnes ayant accès au dossier (même contrôle que le dossier). Sans photo, les initiales s’affichent. Usage et conservation des photos à faire valider avec l’ISCAE (données personnelles).

## Rubriques répétables du dossier (« + »)

La version 2 du formulaire de la campagne fictive ajoute deux rubriques répétables :

- **Études** → « Autres formations suivies après ce diplôme » (« Autres diplômes et formations » à partir de la version 7) : formation, diplôme ou certificat ; établissement ; année d’obtention (ou de fin prévue) ;
- **Expérience** → « Autres expériences professionnelles » : poste ; employeur ; année de début ; année de fin (vide = en poste).

Le candidat clique sur **+ Ajouter une formation** ou **+ Ajouter une expérience** autant de fois que nécessaire (10 formations et 15 expériences au plus), et peut retirer un élément. Chaque champ a son aide « ? ». Les éléments enregistrés apparaissent, numérotés, dans le **Récapitulatif**, au-dessus de la case de confirmation et du bouton de dépôt, ainsi que dans le dossier consulté par la coordination et dans l’instantané figé au dépôt.

Le serveur ignore les éléments entièrement vides, refuse tout champ inconnu ou toute année hors bornes, accepte un brouillon partiel, et exige au dépôt les champs obligatoires de chaque élément ajouté (par exemple « Expérience 2 : Année de début est obligatoire »). Le type `groupe` décrit ses champs dans les options de la question (`champs`, `element`, `ajout`, `maxElements`) : toute nouvelle rubrique répétable se configure sans code.

Une version publiée étant immuable, `npm.cmd run db:seed` publie cette **version 2** et retire la version 1 pour les **nouveaux dossiers**. Les dossiers déjà créés (par exemple celui de Salma) restent sur leur version, sans migration automatique ; pour voir le « + », utiliser un nouveau compte ou le profil de démonstration « Nouveau candidat ». Le contenu exact des rubriques répétables du dossier officiel reste à valider par l’ISCAE (L1 §3 et §12).

## Version 3 du formulaire : pièce d’identité et expérience

`npm.cmd run db:seed` publie une **version 3** pour les nouveaux dossiers (les dossiers existants gardent leur version) :

- **Pièce d’identité au choix** : CIN, passeport ou carte de séjour, puis le numéro correspondant (le libellé devient « Numéro de CIN », « Numéro de passeport »… selon la réponse) et une date de validité facultative. L’assistant demande d’abord quelle pièce la personne possède, puis le numéro de cette pièce.
- **Clé unique** : le type et le numéro (en majuscules, sans espaces ni tirets) sont obligatoires et ne peuvent servir qu’à **une seule candidature déposée par campagne**, même depuis un autre compte. La réservation se fait au dépôt (table `cle_identite`, migration 010) ; un brouillon qui saisit un numéro déjà déposé est averti tout de suite. La coordination est invitée à traiter les erreurs.
- **Alerte d’expérience** : sous 5 ans d’expérience, le formulaire, le récapitulatif et l’assistant affichent une alerte (« en l’état, votre dossier ne sera pas recevable »). L’alerte ne bloque pas le dépôt : la coordination décide. Le seuil et le message se règlent dans les options de la question (`alerteMin`).

## Version 4 du formulaire : contrôles de saisie

Le test de charge de 100 comptes (7 décembre 2026) a montré que la v3 acceptait un téléphone sans chiffre, une date de naissance dans le futur, une pièce expirée et un diplôme daté de 2095. `npm.cmd run db:seed` publie une **version 4** pour les nouveaux dossiers, avec ces contrôles. Le seed publie les versions manquantes **dans l’ordre** (2, 3 puis 4) : une base restée en v2 reçoit la v3 puis la v4, et un numéro de version a le même contenu sur chaque base. Lancer `npm.cmd run db:migrate` avant, pour la table `cle_identite` (migration 010).

| Champ | Contrôle (option de la question) |
| --- | --- |
| Nom, prénom | Lettres, espaces, tirets et apostrophes (`format: "nom"`) |
| Téléphone | 8 à 15 chiffres, « + » au début pour l’international ; espaces superflus retirés (`format: "telephone"`) |
| Date de naissance | Entre 18 et 80 ans (`dates: { min: "aujourdhui-80a", max: "aujourdhui-18a" }`) |
| Fin de validité de la pièce | **Obligatoire**, pas expirée, au plus 20 ans (`dates: { min: "aujourdhui", max: "aujourdhui+20a" }`) |
| Année d’obtention du diplôme | Pas dans le futur (`anneeMax: 0`) et au moins 15 ans après la naissance (`coherenceNaissance`) |
| Années d’expérience | Au plus l’âge moins 15 ans (`coherenceNaissance`, sens `duree`) |
| Autres formations | Année au plus dans 5 ans (formation en cours) et 15 ans après la naissance |
| Autres expériences | Début et fin pas dans le futur, fin pas avant le début (`apres: "debut"`) |
| Motivation | Au moins 100 caractères **au dépôt** ; le brouillon reste libre (`minLength`) |

Les règles sont dans `src/lib/controles.ts`, partagé par la page et le serveur. Le serveur fait foi : chaque enregistrement (formulaire, réponses enregistrées par l’assistant, dépôt) passe par `validatedAnswers`, qui refuse avec `REPONSE_INVALIDE` ou `REPONSE_INCOHERENTE` et un message qui explique quoi corriger. Une modification est comparée aux réponses déjà enregistrées (une année de diplôme saisie après la date de naissance, par exemple). Une modification sans rapport n’est pas bloquée par une ancienne incohérence. La page affiche le même message sous le champ dès qu’on le quitte, borne les calendriers et liste au récapitulatif les réponses à corriger. L’assistant n’enregistre aucune valeur refusée par ces règles et répond avec le message de la règle. La date du jour est celle du Maroc (`Africa/Casablanca`).

## Version 6 du formulaire : attestations multiples et motivation au choix

Lancer `npm.cmd run db:migrate` (migration `012_pieces_multiples.sql`) puis `npm.cmd run db:seed`, qui publie la **version 6** pour les nouveaux dossiers :

- **Attestations de travail** : la catégorie accepte plusieurs fichiers (une attestation par employeur, 10 au plus). La colonne `categorie_piece_version.multiple` l’indique ; un nouveau fichier s’ajoute au lieu de remplacer le précédent. Les autres pièces gardent un seul fichier courant (un nouvel envoi remplace l’ancien).
- **Retirer un fichier** : `POST /api/v1/pieces/:id/retrait` avec la révision du dossier, tant que le dossier est modifiable. La pièce n’est pas effacée : `piece.retire_le` est renseigné une seule fois (le déclencheur `proteger_piece` l’autorise) et la pièce disparaît des pièces courantes (constante `PIECE_COURANTE` de [m1.ts](src/server/m1.ts)). Le retrait est journalisé (`piece_retiree`).
- **Motivation obligatoire, au choix** : la question « Motivation et projet professionnel » porte `options.ouPiece = "motivation"`. Le candidat choisit « Je l’écris ici » ou « Je joins ma lettre de motivation » ; l’un des deux est exigé au dépôt (`CHAMP_REQUIS`, voir `alternativesMissing` dans [dossier.ts](src/lib/dossier.ts)). Dans la conversation, le bouton « Je joins plutôt ma lettre » ouvre l’envoi de la lettre, puis l’assistant passe à la question suivante.

Le seed fictif joint une deuxième attestation (employeur précédent) aux candidats qui ont une autre expérience.

## Version 7 du formulaire : autres diplômes et formations

`npm.cmd run db:seed` publie la **version 7** pour les nouveaux dossiers ; les dossiers existants gardent leur version. La rubrique « Autres formations suivies après ce diplôme » devient **« Autres diplômes et formations »** : elle reçoit tous les autres diplômes (une licence obtenue avant le master, par exemple), certificats et formations continues, sans condition de date, comme le dossier de candidature de l’ISCAE. La question garde le code `autres_etudes` et porte `options.tousDiplomes = true` ; la lecture du CV (`cvAnswers`) y range alors tous les diplômes autres que le dernier, alors qu’en version 6 elle n’y range que les certificats et les diplômes obtenus après le dernier. Règle proposée, à valider par l’ISCAE.

**Nationalité** : quel que soit le mode (formulaire, conversation, CV), le serveur enregistre la nationalité sous sa forme usuelle ([nationalite.ts](src/lib/nationalite.ts)) : « marocain », « je suis marocain », « Maroc » ou « moroccan » deviennent « Marocaine » ; « marocain / français » devient « Marocaine et Française ». Un texte non reconnu est gardé tel quel, avec une majuscule.

## Frais de dossier et RIB

Dans le dossier, l’encadré **Frais de dossier** affiche le montant (1 000 DH), le numéro de compte, le titulaire et la banque, avec un bouton **Télécharger le RIB (PDF)**. Les valeurs sont dans [frais.ts](src/lib/frais.ts). L’attestation est `ressources/rib-iscae.pdf` ; elle est servie par `GET /api/v1/frais/rib` aux seules personnes connectées (401 sinon). Le candidat joint ensuite son justificatif de paiement dans « Pièces ». L’attestation fournie date du 11/07/2019 : le compte et le montant sont à faire confirmer par l’ISCAE.

## Utiliser M2 depuis le site

Chaque espace tient sur **une seule page**. Partout, un petit **?** à côté d’une case explique ce qu’elle fait en mots simples (survol, clic ou clavier).

| Qui                          | Menu                  | Ce qu’on y fait                                                                                                                                                   |
| ---------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Administrateur               | **Comptes et rôles**  | Créer un évaluateur, attribuer les rôles et les campagnes, activer/désactiver un compte                                                                            |
| Administration fonctionnelle | **Grilles et règles** | Onglet 1 : créer une grille, ajouter les critères (note min/max, poids, commentaire conseillé), publier, créer une nouvelle version. Onglet 2 : règle de calcul |
| Coordination                 | **Concours**          | Choisir ou créer une session, puis suivre 7 étapes numérotées (voir ci-dessous). Un cadre jaune « Prochaine étape » indique toujours quoi faire                     |
| Évaluateur                   | **Mes évaluations**   | Liste des candidats à noter → « Noter » → enregistrer (reprise possible) → valider définitivement                                                                 |
| Candidat                     | **Mon espace**        | Dossier, statut expliqué en une phrase et section « Mes convocations » (téléchargement PDF)                                                                       |

Les 7 étapes du concours (coordination), dans [planning.tsx](src/components/m2/planning.tsx) :

1. **Présélection** : lettre de présélection aux dossiers recevables.
2. **Épreuve écrite** : horaire, salle, évaluateur, inscriptions et convocations.
3. **Présences à l’écrit** (facultatif) : Présent/Absent et incidents, pour l’épreuve écrite seulement.
4. **Jurys** : nombre de jurys, répartition équilibrée proposée par le site, puis président et autres membres de chaque jury. Un message confirme la répartition (nombre de candidats par jury). **Une personne ne siège que dans un jury** : une personne choisie dans un jury apparaît grisée, avec « déjà dans Jury B », dans les autres jurys (président et membres), et le serveur refuse ce cas (`MEMBRE_AUTRE_JURY`).
5. **Entretien oral** : pour chaque jury, jour, premier passage, durée d’un entretien, salle et **pause** (début et fin, 12 h 30 à 13 h 30 proposé, deux cases vides pour ne pas faire de pause). Aucun entretien ne chevauche la pause : un candidat qui la déborderait passe à la fin de la pause ([passages.ts](src/lib/passages.ts)). La liste des passages affiche une ligne « Pause ».
6. **Présences à l’oral** (facultatif) : même tableau, pour l’entretien oral seulement.
7. **Notes et résultats** : notes, admissions, courriers et exports.

L’avancement de chaque étape est calculé à partir des données (coche verte). Les anciennes adresses (`/concours/:id`, `/evaluations/:id`, `/configuration/grilles…`, `/configuration/regles`, `/convocations`) redirigent vers ces pages uniques. Les codes techniques des grilles et des critères sont générés à partir des noms saisis.

Les droits sont vérifiés côté serveur à chaque opération. La coordination est limitée à ses campagnes et peut consulter les notes brutes, commentaires et historiques via **Voir les notes** (étape 3), sans pouvoir les modifier et sans dépendre d’une règle de calcul. L’administration fonctionnelle voit les métadonnées des sessions nécessaires à leur configuration, sans dossiers ni notes ; un compte qui possède aussi ce rôle peut créer la règle directement depuis l’étape 6. L’évaluateur ne reçoit aucune pièce privée M1 et n’ouvre que ses propres évaluations actives. Le candidat n’accède à aucune note ou résultat de coordination.

Les contraintes de filiation campagne/session/épreuve/créneau sont aussi présentes en PostgreSQL. Un dossier n’est inscrit qu’une fois par épreuve. Les évaluateurs désignés doivent être actifs et membres du jury. Un horaire doit tenir dans les dates de la session ; les chevauchements de jury, de membre évaluateur et de candidat sont refusés. Une inscription peut être modifiée tant qu’aucune convocation ni évaluation validée ne la fige ; un évaluateur ayant commencé une saisie ne peut pas être retiré. Un horaire déjà utilisé ne se déplace pas directement. Ces règles conservatrices et la replanification officielle restent à valider avec l’ISCAE.

La publication d’une nouvelle grille retire l’ancienne du catalogue des nouvelles épreuves, mais conserve ses critères et toutes les évaluations qui la référencent. Une épreuve déjà utilisée ne change plus de type ou de grille. Une note ou un commentaire déjà enregistré peut être modifié avec une raison facultative (le champ n’apparaît que dans ce cas) ; l’historique contient auteur, date, critère, anciennes/nouvelles valeurs et raison si elle est donnée. Une validation exige toutes les notes dans leurs barèmes ; les commentaires « conseillés » ne la bloquent jamais ; le bouton enregistre d’abord les changements en cours. Les validations rejouées ne créent pas de doublon ; toute modification ultérieure est refusée par l’API et par des déclencheurs SQL. La procédure de correction après validation n’est pas fournie : aucune réouverture n’est inventée.

Le seul algorithme actuellement disponible est explicitement configuré : `moyenne_ponderee_sur20`. Chaque critère est normalisé par `(note − minimum) / (maximum − minimum) × 20`, puis pondéré par son coefficient ; les évaluateurs affectés ont le même poids ; les épreuves sont pondérées par les poids publiés ; l’arrondi s’applique au total final. Une règle est **provisoire** (valeur `fictive` en base) ou **officielle** ; elle n’est officielle que si l’ISCAE fournit et approuve exactement cette procédure et sa référence. Aucun zéro d’absence, seuil éliminatoire, admission ou classement avec départage n’est déduit. Sans règle compatible, inscription, présence relevée ou note validée attendue, le total reste en attente avec le motif. Une absence bloque le total en attendant une règle officielle adaptée.

Les résultats sont relus à partir des sources actuelles ; un ancien instantané ne se substitue jamais à des notes ou règles modifiées. **Archiver les résultats** conserve un instantané immuable et dédupliqué par empreinte des sources. Les exports reflètent les filtres sélectionnés et indiquent la règle/référence et les motifs d’attente ; ils restent réservés à la coordination habilitée et sont audités. Le CSV protège les cellules de formules injectées ; l’Excel écrit des valeurs littérales ; les PDF utilisent une police locale avec les accents français. Les premières listes sont bornées (200 sessions/grilles, 1 000 évaluateurs/évaluations, 2 000 dossiers/affectations par écran) ; le calcul/export refuse une session dépassant 5 000 affectations. Pagination complète, gros volumes et formats officiels restent à étendre.

### Convocation PDF Executive MBA

La convocation est un PDF A4 d’une page, généré par `pdfkit` et `qrcode` dans [m2-exports.ts](src/server/m2-exports.ts) :

- en-tête avec le logo officiel du Groupe ISCAE (bleu et or, pour le papier blanc), la mention **EXECUTIVE MBA** et le titre « Convocation au concours d’entrée » ;
- référence lisible (`CONV-AAAA-CODE-NN`), date d’édition, nom et identifiant du candidat ;
- texte du modèle publié en base (`modele_message`, version 2 ajoutée par `006_modele_convocation.sql`) ;
- encadré « Votre épreuve » : nature (écrit sur table ou entretien oral), date, horaire, heure d’accueil, lieu, jury (oral) et session ;
- pièces à présenter, consignes adaptées à l’écrit ou à l’oral, contact de la coordination et adresse du Groupe ISCAE ;
- code QR de vérification qui contient uniquement la référence, sans donnée personnelle ;
- en mode démonstration : filigrane et mention « données fictives ».

La référence, le délai d’accueil, les pièces et les consignes sont **figés dans la convocation au moment de sa création** ([convocation-content.ts](src/server/convocation-content.ts)) : un document déjà émis ne change pas si ces textes évoluent. Les convocations créées avant cette version utilisent les textes par défaut.

La page **Modèles de courriers** (coordination) modifie **tout le contenu des convocations** : texte du haut (titre, sous-titre, introduction), partie centrale (minutes d’accueil avant l’épreuve, documents à apporter, consignes), texte du bas (bloc contact), e-mail d’envoi, et la mise en page (taille du texte, alignement, logo, code QR). La date, l’heure et le lieu viennent toujours du planning. Seules les couleurs sont fixes : or et bleu nuit de l’ISCAE, pour les convocations comme pour la lettre d’acceptation. Le serveur ignore tout autre réglage envoyé ([modeles.ts](src/lib/modeles.ts), `MODIFIABLES`).

Les logos `public/brand/iscae-logo-hd.png` (blanc et or, fonds sombres, en-tête du site) et `public/brand/iscae-logo-print.png` (bleu et or, impression) sont détourés à partir du logo publié sur [groupeiscae.ma](https://groupeiscae.ma/fr/). Faire confirmer par l’ISCAE la version de logo et la charte à utiliser.

### Exports des résultats

Les boutons **Excel**, **CSV** et **PDF** de l’onglet Résultats produisent un classement par candidat (rang avec ex aequo, note de chaque épreuve, note finale, état, raisons d’attente) :

- **Excel** : onglet « Résultats » (titre, logo, en-têtes bleu nuit, lignes alternées, couleurs selon la note, filtres, volets figés, impression paysage), onglet « Détail par épreuve » (jury, présence, évaluateurs et notes) et onglet « Synthèse » (moyenne, médiane, extrêmes, règle et méthode de calcul).
- **PDF** : A4 paysage, logo, indicateurs, encadré de la règle, tableau paginé avec en-tête répété, podium, raisons d’attente, filigrane « PROVISOIRE » si la règle n’est pas officielle, numéros de page.
- **CSV** : séparateur `;`, décimales à virgule et encodage UTF-8 avec BOM, pour Excel en français.

Tous rappellent que le classement est indicatif et ne vaut pas décision d’admission.

### E-mails aux candidats

Trois e-mails partent réellement par SMTP, tous depuis le compte configuré dans `.env.local` (`SMTP_USER` / `MAIL_FROM`). Ils partagent la même présentation (`src/server/mail-templates.ts`) et sont personnalisés : prénom, session, épreuves, dates, lieu, référence. **Aucun ne mentionne de note.**

| Moment | Déclencheur | Contenu |
| --- | --- | --- |
| Convocation | Étape 4 « Convocations » → **Envoyer par e-mail** | Épreuve, date, horaire, accueil, lieu, jury (oral), pièces à apporter, consignes ; **convocation PDF jointe** |
| Admission | Résultats → **Admettre et envoyer les lettres** | Félicitations, épreuves passées, prochaines étapes, bouton vers la lettre d’acceptation |
| Réponse négative | Résultats → **Ne pas retenir et envoyer la réponse** | Remerciements, décision du jury formulée avec égards, possibilité de candidater à nouveau, bouton vers le courrier |

Le suivi d’envoi (envoyé, échec avec raison, adresse d’essai, démonstration) s’affiche par candidat, avec un bouton « Renvoyer » en cas d’échec. Un message déjà envoyé n’est jamais renvoyé. Les adresses d’essai (`.test`, `example.com`…) ne reçoivent jamais d’e-mail ; en mode démonstration, l’envoi est simulé.

**Relire les e-mails** : `npm run mail:apercu -- relecteur@exemple.ma` envoie un exemplaire de chaque e-mail (données fictives, sujet préfixé « [Aperçu] ») ; `npm run mail:apercu -- --local` écrit seulement les fichiers HTML, texte et PDF dans `.local/apercu-emails/`.

### Décisions et courriers aux candidats

Sous les résultats d’une session, le panneau **Décisions et courriers aux candidats** liste les candidats classés. La coordination **coche elle-même** les candidats retenus par le jury (raccourci « Cocher les N premiers »), clique sur **Admettre et envoyer les lettres**, puis coche les autres (« Tout cocher ») et clique sur **Ne pas retenir et envoyer la réponse**. Pour chaque candidat :

1. la décision est enregistrée une seule fois, avec un courrier figé et une référence `EMBA-ADM-…` (admission) ou `EMBA-REP-…` (réponse) ; table `admission`, migrations 008 et 009, non modifiable ;
2. le candidat voit dans son espace un bandeau « Félicitations » ou une carte sobre « Réponse du jury », et télécharge son **courrier PDF** (lettre d’acceptation ou réponse à sa candidature) ;
3. l’e-mail correspondant part. Le courrier n’est pas joint : il se télécharge après connexion.

**Configurer Gmail** (dans `.env.local`, jamais dans le dépôt) :

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=adresse@gmail.com
SMTP_PASS=mot-de-passe-d-application
MAIL_FROM="Executive MBA ISCAE <adresse@gmail.com>"
APP_URL=http://localhost:3000
```

Gmail refuse le mot de passe habituel du compte : il faut activer la validation en deux étapes du compte Google, puis créer un **mot de passe d’application** (https://myaccount.google.com/apppasswords, 16 lettres) et le mettre dans `SMTP_PASS`. `APP_URL` est l’adresse mise dans l’e-mail : `localhost` ne fonctionne que sur ce PC ; pour des candidats, utiliser l’adresse publique du site.

### Refaire la recette M2

PostgreSQL et le site étant démarrés, les commandes exactes sont :

```powershell
cd C:\Users\kamir\Projets\iscae-emba-companion
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run test:m2
```

Pour installer et démarrer en une commande après `npm.cmd ci`, fermer l’ancien lanceur puis utiliser `npm.cmd run local -- --seed`. Le double-clic reste suffisant les jours suivants. Pour le mode manuel : terminal 1 `npm.cmd run db:local` ; terminal 2 `npm.cmd run db:migrate`, `npm.cmd run db:seed`, puis `npm.cmd run dev` (ne pas démarrer un second serveur déjà actif).

Clics dans le site (le plus simple : **Activer le mode démonstration** en bas de l’accueil, puis changer de profil avec le bandeau jaune) :

1. **Lina** → **Grilles et règles** → **+ Nouvelle grille** → nom → **Créer la grille**. Remplir « Ce qui est noté », notes minimum/maximum, poids, cocher éventuellement « Commentaire obligatoire » → **Publier la grille**. (La grille d’exemple `ESSAI-M2` est déjà publiée.)
2. **Nora** → **Concours** → **+ Nouvelle session** (ou « Commencez par créer une session ») → nom, premier et dernier jour → **Créer la session**.
3. Étape 1 : le formulaire d’épreuve est déjà ouvert (nom et type préremplis) → choisir la grille → **Ajouter l’épreuve**. Ouvrir **+ Ajouter un jury** (« Jury A » prérempli) → cocher Hicham → **Ajouter le jury**. Cliquer **Y aller →** dans le cadre jaune.
4. Étape 2 : salle, jour et heures → **Ajouter l’horaire** → **Y aller →**.
5. Étape 3 : l’horaire est choisi → cocher **Amal Fictive** → **Inscrire 1 candidat**. Un nouvel essai doit utiliser un jour qui ne chevauche pas les autres inscriptions d’Amal.
6. Étape 4 : **Créer les convocations manquantes**, télécharger le PDF, **Préparer les e-mails**. Étape 5 : **Présent**, puis éventuellement **Signaler un incident**.
7. **Hicham** → **Mes évaluations** → **Noter** → saisir les notes et le commentaire obligatoire → **Enregistrer (je termine plus tard)**. Modifier une note : le champ « Pourquoi modifiez-vous… » apparaît. Cocher la confirmation → **Valider définitivement** : les champs deviennent inactifs. Avec **Sara** (`evaluateur2@example.test`), l’adresse `/evaluations?id=…` est refusée et l’évaluation n’est pas listée.
8. **Lina** → **Grilles et règles** → **2. Règle de calcul** → choisir la session, poids et arrondi, type **Provisoire** → cocher la confirmation → **Publier la règle**. **Nora** → étape 6 **Résultats** : note finale, motifs d’attente, **Archiver les résultats**, exports. **Amal** → **Mon espace** → « Mes convocations ».

La recette automatisée crée ses propres comptes évaluateur/coordination hors périmètre/candidat brouillon, grilles et sessions fictives sans suppression de données. Elle réutilise le dossier d’Amal et prend un jour distinct des recettes précédentes. Les limites de connexion restent actives ; les scripts attendent une minute et réessaient si nécessaire. Les PDF/XLSX de contrôle sont placés dans `.local/qa-m2/`, ignoré par Git. Détail des preuves et limites : [RECETTE_M2.md](docs/RECETTE_M2.md).

## Refaire le scénario demandé

1. Se connecter avec `salma@example.test`. Depuis `/espace`, cliquer sur « Créer ou reprendre mon dossier ». Noter l’URL `/candidatures/<id>`.
2. Dans « Identité », saisir le prénom et le nom, puis cliquer sur **Enregistrer le brouillon**.
3. Ouvrir **Remplir avec l’assistant** (assistant simulé). Envoyer : `Un master en finance à l’Université Atlas en 2024.` Les valeurs comprises sont enregistrées aussitôt et apparaissent dans un reçu vert. Une valeur déjà enregistrée n’est remplacée que si le candidat répond à la question qui la concerne ; une autre valeur trouvée au passage ne l’écrase pas.
4. Recharger la page, revenir au formulaire : prénom et diplôme sont présents dans **le même dossier et la même version de formulaire**. Une déconnexion/reconnexion conserve les mêmes données.
5. Compléter les rubriques obligatoires : nom, prénom, téléphone, diplôme, établissement, année, expérience, motivation et déclaration d’exactitude. Dans « Pièces », joindre un **vrai PDF, PNG ou JPEG** pour le CV et le diplôme (5 Mo maximum par fichier).
6. Ouvrir **Vérifier et déposer** (onglet Récapitulatif), relire les réponses enregistrées et les pièces, cocher la confirmation explicite, puis cliquer sur **Confirmer le dépôt**. Le statut devient « Déposé » (`soumis` en base) et le dossier est en lecture seule.
7. Se déconnecter, puis ouvrir une session `coordination@example.test`. Dans **Candidatures**, rechercher le candidat, ouvrir son dossier, télécharger ses pièces et cliquer sur **Prendre en charge** (statut « En vérification »). Les contrôles des pièces, une demande de complément datée et la décision de recevabilité sont disponibles. Chaque changement de statut est historisé.
8. Se déconnecter, puis se connecter avec `youssef@example.test`. Le dossier A n’apparaît pas dans sa liste. Coller son URL ou son URL de téléchargement direct : l’accès est refusé. Son propre dossier reste indépendant.

Si le dossier Salma a déjà été déposé, créer un nouveau compte fictif pour recommencer ; les dossiers soumis ne sont pas réinitialisés. Le test automatique ci-dessous crée ses propres comptes à chaque exécution.

**Terminal 3**, PostgreSQL et Next.js restant démarrés :

```powershell
cd C:\Users\kamir\Projets\iscae-emba-companion
npm.cmd run test:m1
```

Le test appelle les véritables routes HTTP, conserve des sessions par cookies séparées et vérifie directement les instantanés PostgreSQL. Il crée des comptes `recette-…@example.test`, des dossiers et une campagne fermée de recette, sans supprimer les données préexistantes. Un succès affiche **RECETTE M1 RÉUSSIE**, avec l’identifiant du dossier. Si l’authentification renvoie 429 après plusieurs essais rapprochés, attendre une minute : les limites de fréquence restent actives pendant les tests.

La recette couvre : persistance formulaire/chatbot après reconnexion, extraction partielle et ambiguë, correction et remplacement explicite, reprise après FAQ, confirmation répétée, dépôt incomplet ou non confirmé, dépôt répété, fichiers faux ou trop grands, lecture privée des pièces, accès à un autre dossier/session, questions hors formulaire, périmètre de coordination, compte désactivé, protection intersite, écritures concurrentes et conflits de révision, période fermée, complément, recevabilité et immutabilité des versions/dépôts. IA-05 est vérifié directement sur les services serveur avec l’assistant désactivé ; le reste du scénario passe par HTTP.

## Fenêtre de discussion

L’assistant de candidature, la page d’aide et l’assistant de sélection partagent la même fenêtre de discussion (`src/components/chat/`) : fil complet qui défile, bulles du candidat à droite, réponses à gauche avec leurs sources, indicateur « en train d’écrire », suggestions de départ, zone de saisie qui s’agrandit (Entrée pour envoyer, Maj+Entrée pour aller à la ligne) et bouton pour revenir au dernier message. Le fil n’existe que dans la page : rien n’est conservé côté serveur.

### Conversation guidée du dossier

**On entre dans le dossier par l’assistant** : « Commencer mon dossier » et « Continuer mon dossier » (brouillon) ouvrent la conversation (`/candidatures/:id/assistant`), qui commence par le CV. Le formulaire reste à un clic (« Remplir le formulaire » dans Mon espace, « Le formulaire » dans le dossier). Si l’administrateur désactive l’assistant, la conversation renvoie aussitôt vers le formulaire. Un dossier déposé s’ouvre en lecture seule, dans le formulaire.

En haut du dossier, un bandeau **« 2 façons de remplir »** présente la conversation (marquée « Recommandé ») puis le formulaire : la façon en cours est entourée, l’autre est proposée d’un clic. Les deux écrivent dans le même dossier.

En mode conversation, l’assistant pose les questions du formulaire une par une, en langage courant et dans l’ordre du formulaire (`src/lib/conversation.ts`) : « C’est parti : quel est votre nom de famille ? », « Impeccable ! Et votre prénom ? », « Enchanté, Younes ! À quel numéro de téléphone peut-on vous joindre ? », « Passons à vos études »… Une barre indique l’avancement du dossier.

- **Réponses courtes lues sans modèle** : « oui » ou « non » à une déclaration, un nombre (« 8 ans »), une date (« 14/03/1988 »), une option ou un texte court (« Alaoui ») sont compris immédiatement. La page envoie le code de la question affichée ; le serveur vérifie qu’il appartient à la version du formulaire du dossier.
- **Phrases complètes** (« J’ai un master en finance de l’université Hassan II, obtenu en 2018 ») : analysées par le modèle local, qui peut remplir plusieurs rubriques d’un coup.
- **Enregistrement immédiat** : chaque valeur comprise est enregistrée sans question de confirmation, puis un reçu vert montre ce qui vient d’être enregistré et la question suivante arrive. Pour corriger, le candidat répond de nouveau à la question ou modifie la réponse au récapitulatif. La page passe toujours par la route de confirmation du serveur (révision, validations M1, transaction, rejeu sans doublon) ; seule l’étape d’approbation à l’écran a été retirée. Ce choix s’écarte d’AGENTS.md et reste à valider par l’ISCAE.
- **Autres formations et expériences** : l’assistant demande de les citer toutes en une phrase (« Chef de projet chez Lydec de 2012 à 2016, puis contrôleur de gestion chez Marjane… »). Le modèle local découpe la liste en éléments (intitulé, établissement ou employeur, années) ; chaque valeur rendue doit figurer dans le message. Sans modèle, une lecture par règles prend le relais. « Non » ou le bouton « Non, aucune autre… » enregistre une liste vide.
- **Sexe et secteur d’activité déduits** : ces deux questions ne sont jamais posées. Le sexe est déduit du prénom (liste de prénoms, puis le modèle local avec le seul prénom) et le secteur de l’employeur et du poste (mots-clés, puis le modèle local qui décrit l’activité de l’employeur s’il la connaît). Le reçu affiche « (déduit) » ; si rien n’est sûr, la valeur reste vide et le candidat la choisit au récapitulatif. Cette déduction est à valider par l’ISCAE.
- **Réponses rapides** : boutons « Oui, je certifie », « Oui / Non », options d’une liste, « Passer cette question » (facultative) ou « Passer pour l’instant » (obligatoire, reposée à la fin). Le candidat peut aussi poser une question sur la candidature à tout moment ; l’assistant répond avec ses sources puis revient au dossier.
- **Fin du remplissage** : un bouton **« Aller vers le récapitulatif → »** affiche tout le dossier ; « ← Revenir à la conversation » ramène au fil.

### Information sur la protection des données

Avant le premier échange, une carte explique en mots simples ce que fait l’assistant : chaque enregistrement est montré et reste modifiable au récapitulatif avant le dépôt, aucune conversation n’est conservée, l’IA tourne sur le serveur de l’application (ou est simulée), les droits d’accès, de rectification et d’opposition de la loi n° 09-08 s’appliquent, et le formulaire reste disponible. Le candidat clique sur **« J’ai compris, je commence »** (date enregistrée dans `session_assistee.consentement_le`) ou **« Je préfère le formulaire »**. Tant que l’accord n’est pas donné, le serveur refuse les messages et la lecture du CV (409). Le lien **« Retirer mon accord »** l’annule et écarte les propositions en attente.

### Commencer par le CV

Pour un nouveau dossier, l’assistant demande d’abord le **CV à jour** (PDF). Le fichier est joint au dossier par le service M1 des pièces, puis lu : identité, téléphone, pièce d’identité, dernier diplôme, poste et employeur actuels, autres formations et expériences, années d’expérience. Les valeurs trouvées sont enregistrées aussitôt et listées dans le reçu ; une réponse déjà enregistrée n’est jamais écrasée par le CV. Avec le modèle local, seul le texte du CV, sans e-mails ni liens et limité à 4 000 caractères, lui est transmis ; chaque valeur rendue doit figurer dans le CV. Le modèle répond en JSON compact sur une seule ligne, ce qui réduit d’un tiers le texte qu’il écrit. Les champs simples que le modèle laisse vides (adresse, nationalité, téléphone…) et les diplômes ou certificats qu’il oublie (rubrique « Certifications », par exemple) sont repris de la lecture par règles (`mergeCv`), et un nom écrit en capitales est remis en minuscules (« BENJELLOUN » → « Benjelloun »). Sans modèle (démonstration ou IA indisponible), la lecture par règles seule prend le relais ; elle suit les rubriques du CV (Formation, Expérience, Certifications), recolle les lignes coupées par la mise en page (« (2023) » sous l’intitulé) et lit un intitulé écrit au-dessus de la ligne datée (« Master en … » puis « Université …, Casablanca | 2016 - 2018 »). Essai du 16/12/2026 sur un CV fictif avec Ministral : 14 réponses enregistrées en 13 secondes (15 en mode démonstration, sexe et secteur déduits compris). Essai du 18/12/2026 sur un autre CV fictif (deux diplômes, deux certifications) : lecture par le modèle en 4,3 s au lieu de 6 à 8 s, 11 réponses enregistrées en 5,9 s au total ; 10 réponses en 0,1 s par la lecture par règles. Un CV scanné sans texte n’est pas lu : l’assistant passe alors aux questions.

### Pièces dans la conversation

Le trombone ou un glisser-déposer dans la conversation ajoute des pièces : l’assistant devine la catégorie d’après le nom du fichier (« CV_… », « passeport… », « diplôme… »), le candidat la confirme ou la change, puis le fichier est rangé dans le dossier avec les mêmes contrôles de format et de poids que le formulaire. L’assistant rappelle ensuite les pièces obligatoires qui manquent.

### Récapitulatif

Le récapitulatif sépare les rubriques en cartes (Informations personnelles, Études et formations, Expérience professionnelle, Motivation et projet, Déclarations, Pièces), avec les valeurs en gras, un anneau d’avancement et la liste de ce qui manque. Chaque carte a un bouton **« Modifier »** pour corriger sur place puis **« Enregistrer cette rubrique »**. La carte des pièces a un bouton **Joindre**, **Remplacer** ou **Ajouter** (attestations) par pièce : on joint un fichier sans quitter le récapitulatif. Les onglets du dossier suivent l’historique du navigateur (`#recapitulatif`, `#pieces`…) : après être passé du récapitulatif à un onglet, le bouton « Retour » du navigateur ou « ← Retour au récapitulatif » ramène au récapitulatif, y compris en mode conversation. Les alertes (expérience insuffisante) s’affichent au-dessus du bouton de dépôt.

### Pièces du dossier

Chaque pièce affiche les fichiers joints (nom, format, poids, date d’ajout, aperçu pour les images, état de vérification) et une zone d’envoi par clic ou glisser-déposer. Pour les attestations de travail, chaque fichier a un lien **Retirer**. Le format et le poids sont contrôlés avant l’envoi, avec un message clair (« scan.pdf pèse 6 Mo : la limite est de 5 Mo ») ; le serveur refait les mêmes contrôles.

## Assistant de sélection (coordination)

Une bulle « Assistant de sélection » en bas à droite, visible des comptes coordination, permet de demander en langage courant, même avec des fautes : « les ingés avec plus de 5 ans d’xp », « formation en finance ou en gestion », « parmi eux ceux chez OCP », « les 5 plus expérimentés parmi les recevables », « CV qui mentionne la gestion de projet ».

- **L’IA ne lit que la demande.** Avec Ollama, le modèle traduit la phrase en filtres (champ, opérateur, valeurs) ; il ne reçoit aucun dossier. Sans modèle (démonstration ou IA indisponible), une lecture par règles prend le relais.
- **Le serveur trie** les dossiers déposés du périmètre de la coordination : formulaire (diplômes, établissements, postes, employeurs, rubriques « + », motivation) et texte des **CV et lettres de motivation en PDF** (extraction locale avec `unpdf` ; un scan sans texte n’est pas lu). La recherche tolère fautes, pluriels et abréviations (RH, compta, info, ingé…).
- **Chaque résultat est expliqué** (extrait du CV ou du champ trouvé) ; les critères compris s’affichent en étiquettes que l’on peut retirer ; la liste se télécharge en CSV. Les questions qui affinent (« parmi eux… ») gardent les critères précédents.
- **Aucune décision** : l’assistant ne change aucun statut. L’âge, le sexe, la nationalité ou la situation familiale ne sont jamais des critères. Chaque recherche est journalisée sans le texte de la demande.

## Assistant : modèle d’IA local (Ollama)

L’assistant peut s’appuyer sur un modèle d’IA qui tourne sur la machine, via [Ollama](https://ollama.com). Rien n’est envoyé à un service externe. Modèle conseillé et réglé par défaut : **Ministral 3 8B** (`ministral-3:8b`, Mistral AI, licence Apache 2.0). Sur le banc d’essai fictif (40 extractions, 14 questions), il obtient 40/40 et 14/14 contre 38/40 et 14/14 pour Qwen3.5 9B. Sur le test bilingue (120 cas avec fautes, style SMS, abréviations et diminutifs), il obtient 39/40 et 40/40 extractions justes, 20/20 et 20/20 questions, en français et en anglais, sans information inventée, en 0,6 s environ par réponse. Il répond dans la langue de la question. Aucun entraînement n’est nécessaire : voir [COMPARAISON_MODELES.md](docs/COMPARAISON_MODELES.md).

**Usage réel** (inscription, connexion, dossier d’un vrai compte) : le modèle d’IA local. **Mode démonstration** : toujours l’assistant simulé.

1. Installer Ollama depuis ollama.com (une fois).
2. Dans `.env.local` : `ASSISTANT_PROVIDER=ollama` (écrit automatiquement à la création de `.env.local` si Ollama est installé ; si besoin `OLLAMA_URL`, `OLLAMA_MODEL`). Le site recharge la configuration automatiquement.
3. Lancer [Demarrer-ISCAE.bat](Demarrer-ISCAE.bat) : il démarre Ollama si nécessaire, télécharge le modèle la première fois et le charge en mémoire.
4. Vérifier : `npm.cmd run test:ollama` ; comparer des modèles : `npm.cmd run bench:assistant` (rapport : [COMPARAISON_MODELES.md](docs/COMPARAISON_MODELES.md)).
5. Test bilingue (120 cas français/anglais avec fautes, style SMS, abréviations et diminutifs) : `npm.cmd run bench:langues` (rapport : [TEST_LANGUES.md](docs/TEST_LANGUES.md)).

Fonctionnement, conforme au L2 §14 et à AGENTS.md :

- **Questions** (page d’aide et chat) : le serveur choisit les extraits utiles parmi les sources **approuvées et publiées** de la campagne et ne transmet qu’eux. La réponse n’est affichée que si le modèle cite au moins un de ces extraits ; sinon le message oriente vers la coordination.
- **Remplissage du dossier** : le modèle reçoit seulement le message du candidat, la question en attente et les libellés et types des champs. Il ne reçoit ni les réponses déjà enregistrées, ni les pièces, ni d’identifiant. Sa sortie est contrainte par un schéma JSON, puis le serveur écarte tout champ hors formulaire, toute valeur absente du message, les nombres hors bornes, les dates dont le jour ou le mois n’est pas écrit, les années ambiguës, et les rubriques de texte long (motivation) ou un long message recopié hors de la question posée. Les cases de déclaration ne sont jamais proposées par le modèle : seule une réponse explicite du candidat (« oui », « Oui, je certifie ») à la déclaration affichée l’enregistre. Il reste ensuite les validations M1 habituelles.
- **Écriture** : les valeurs comprises sont enregistrées sans approbation à l’écran (choix à valider par l’ISCAE) ; une valeur existante n’est remplacée que par une réponse à la question qui la concerne. Le modèle est appelé sans verrou sur le dossier ; la révision est revérifiée avant d’enregistrer les propositions (conflit 409 si le formulaire a changé entre-temps).
- **Indisponibilité** : si Ollama est arrêté ou trop lent (`OLLAMA_TIMEOUT_MS`, 120 s par défaut), le chat l’indique et renvoie au formulaire ; la page d’aide revient aux réponses du référentiel sans modèle. Le modèle est préchargé à l’ouverture de l’assistant (premier chargement : 10 à 60 s).
- **Lecture du CV** : écart assumé avec la règle « ne pas transmettre les pièces au modèle » (L2 §14, AGENTS.md), limité au **texte** du CV, au modèle **local**, après accord du candidat, sans e-mails ni liens ; les valeurs inventées sont écartées. À faire valider par l’ISCAE ; sinon, désactiver ce chemin et garder la lecture par règles.
- **Confidentialité** : aucune conversation n’est stockée ni journalisée ; seules les propositions temporaires (24 h) le sont, comme avant.
- **Réglages** : température 0 et graine fixe, pour que la même question donne toujours la même réponse ; contexte limité à 3072 jetons (`OLLAMA_NUM_CTX`) pour que le modèle tienne entièrement dans 8 Go de mémoire vidéo ; modèle gardé en mémoire 1 h après la dernière question (`OLLAMA_KEEP_ALIVE`).
- **Performances mesurées sur ce PC** (RTX 5070 portable, 8 Go) : environ 0,5 à 2 s par réponse une fois le modèle chargé.
- **Langue** : la langue de la question (français ou anglais) est détectée par le serveur et imposée au modèle ; le message d’orientation vers la coordination existe dans les deux langues. Les textes de l’interface restent en français. Répondre en anglais est un choix à valider par l’ISCAE (L1 §12, langues de l’interface).

La recette automatique `test:m1` travaille en mode démonstration (cookie `iscae_demo`) : elle vérifie donc l’assistant simulé, aux réponses reproductibles, même quand Ollama est configuré. `test:ollama` vérifie les garde-fous du modèle local (IA-01, IA-02, message piégé, valeur inventée, repli si Ollama est arrêté).

## Recette sur une base séparée

Les scripts `test:m1`, `test:m2` et `test:accounts` créent des comptes, sessions et grilles de recette. Pour ne pas encombrer la base de travail, les lancer sur une base séparée (`emba_qa`) et un serveur de recette sur le port 3100 : créer la base `emba_qa` sur le PostgreSQL local, puis lancer `scripts/migrate.mjs`, `scripts/seed.mjs`, `next build`, `next start --port 3100` et les recettes avec `DATABASE_URL`, `DATABASE_ADMIN_URL` (base `emba_qa`), `BETTER_AUTH_URL=http://localhost:3100` et `NEXT_DIST_DIR=.next-qa` définis dans le terminal.

## Vérifier et compiler

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run test:accounts
npm.cmd run test:m2       # en retard : s’arrête à la publication d’une grille (barème sur 20)
npm.cmd run test:ollama   # si Ollama est installé
```

Pour une compilation et un lancement de production locaux, arrêter le serveur de développement avec `Ctrl+C`, puis, en gardant PostgreSQL actif :

```powershell
npm.cmd run build
npm.cmd run start
```

Les contrôles réalisés comprennent les tests unitaires, les recettes HTTP/PostgreSQL M1/comptes/M2 et la compilation de production. Les recettes nécessitent le serveur et PostgreSQL démarrés et créent des données fictives sans supprimer les données existantes. La recette M2 vérifie aussi écrit/oral, commentaires requis, conservation de grille, convocations, présences/incidents, attente de calcul, calcul fictif, invalidation des résultats devenus obsolètes et les trois exports. Les PDF ont été extraits pour contrôler leur contenu et l’export de résultats a été rendu visuellement ; l’Excel a été relu après téléchargement. Le 2 décembre 2026, les parcours ont aussi été joués par de vrais clics dans Microsoft Edge (mode sans fenêtre, piloté par puppeteer-core) : mode normal sans mention fictive, activation du mode démonstration, connexion en un clic, parcours M2 complet ci-dessus jusqu’à la note finale et la convocation d’Amal, dossier candidat avec aides « ? », liste et dossier de coordination, éditeur de grille et publication, administration des comptes. Aucune erreur de console n’a été relevée. L’accessibilité complète (lecteur d’écran) et le rendu sur un vrai téléphone restent à contrôler manuellement. Les recettes HTTP ont utilisé le serveur de développement ; la compilation a utilisé un répertoire isolé `.next-qa` pour préserver celui-ci.

## Configuration et PostgreSQL existant

[.env.example](.env.example) contient uniquement des valeurs de remplacement. Aucun secret ni aucune base n’est versionné. Les variables restent côté serveur, sans préfixe `NEXT_PUBLIC_`.

| Variable             | Utilisation                                                                            |
| -------------------- | -------------------------------------------------------------------------------------- |
| `DATABASE_URL`       | Connexion de l’application, compte SQL sans privilège de création                      |
| `DATABASE_ADMIN_URL` | Compte de migrations/seed ; à défaut, ces scripts utilisent `DATABASE_URL`             |
| `BETTER_AUTH_SECRET` | Secret aléatoire d’au moins 32 caractères                                              |
| `BETTER_AUTH_URL`    | Origine exacte de l’application, par défaut `http://localhost:3000`                    |
| `ASSISTANT_ENABLED`  | `false` désactive propositions et confirmations ; le formulaire continue à fonctionner |
| `ASSISTANT_PROVIDER` | `simule` (défaut, réponses programmées) ou `ollama` (modèle d’IA local)               |
| `OLLAMA_URL`         | Adresse d’Ollama, par défaut `http://127.0.0.1:11434`                                 |
| `OLLAMA_MODEL`       | Modèle utilisé, par défaut `ministral-3:8b`                                            |
| `OLLAMA_NUM_CTX`, `OLLAMA_TIMEOUT_MS`, `OLLAMA_KEEP_ALIVE` | Contexte (3072 jetons), délai maximal (120 000 ms) et maintien en mémoire (1h), facultatifs |
| `DEMO_SEED_ENABLED`  | Autorise les données fictives du seed et de la recette, et affiche le bouton du mode démonstration |
| `LOCAL_DB`           | `1` uniquement pour le serveur PostgreSQL local fourni                                 |

Pour utiliser un autre PostgreSQL, renseigner `.env.local` à partir de l’exemple, retirer `LOCAL_DB`, créer la base et les rôles SQL avec votre administrateur, puis lancer `db:migrate` et `db:seed`. Générer un secret avec `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`. Après chaque migration, le rôle d’application doit recevoir `USAGE` sur le schéma et `SELECT, INSERT, UPDATE, DELETE` sur les tables nécessaires, à l’exclusion de `schema_migration`. Le script local applique ces droits automatiquement au rôle `emba_app`, distinct du compte propriétaire des migrations. Ne pas mettre des secrets en argument de commande ou dans le dépôt.

Les migrations SQL ordonnées sont dans `db/migrations/`. `db:migrate` utilise un verrou PostgreSQL, une transaction par migration et une empreinte pour refuser une migration déjà appliquée qui aurait été modifiée. Les différences de fins de ligne Windows/Unix sont tolérées, sans réécrire l’historique appliqué ; une modification du SQL reste refusée. Toute évolution passe par un **nouveau fichier**. Il n’existe pas de commande de remise à zéro destructive. Sauvegarder la base avant une migration d’un environnement partagé.

Les pièces de cette première implémentation sont stockées en `bytea` dans PostgreSQL, hors de `public/`. Elles sont donc sauvegardées avec les données du dossier. Leur contenu est servi uniquement par `/api/v1/pieces/:id/contenu`, après authentification et autorisation sur le dossier, avec téléchargement forcé et cache privé désactivé. Le serveur contrôle taille et signature de format ; il ne réalise pas d’analyse antivirus. Le remplacement conserve une nouvelle référence, afin de préserver les pièces des dépôts précédents. Pour un déploiement institutionnel, remplacer cet adaptateur par un stockage privé approuvé si le volume le nécessite, avec analyse des fichiers et procédure de restauration testée.

## Architecture et garanties M1

```text
src/app/                 Accueil, connexion, aide et pages M1/M2
src/app/api/auth/         Better Auth : comptes et sessions PostgreSQL
src/app/api/v1/           API HTTP M1/M2, erreurs et protection intersite
src/components/m1/       Interface fonctionnelle ISCAE
src/components/m2/       Concours guidé, grilles et règles, évaluations, résultats, aides « ? »
src/components/mode-demonstration.tsx  Bandeau, bouton et profils du mode démonstration
src/lib/mode-demonstration.ts  Profils fictifs et parcours de démonstration
src/server/mode-demonstration.ts  Disponibilité du mode et connexion en un clic (comptes du seed)
src/server/              Authentification, autorisations, validations, transactions
src/lib/m1-types.ts       Contrats partagés avec l’interface
db/migrations/           Schéma versionné, contraintes et protections d’historique
scripts/                 Configuration locale, PostgreSQL, migrations, seed, recette
public/brand/            Logo institutionnel local
tests/                   Tests unitaires M1, comptes, M2 et lancement local
```

Les comptes et sessions sont gérés par [Better Auth](https://better-auth.com/docs/integrations/next). Le candidat possède un profil stable. Les rôles et les campagnes attribuées à la coordination sont lus en base à chaque requête. Un rôle technique ne donne aucun droit implicite sur un dossier ou une pièce. Les contrôles s’appliquent à chaque route, y compris aux téléchargements, et un dossier privé hors périmètre répond 404. Les écritures M1 par cookie exigent une origine conforme à `BETTER_AUTH_URL` ; Better Auth protège ses propres routes et limite les tentatives de connexion.

Un dossier au plus est créé par candidat et campagne. Les questions, catégories de pièces et réponses sont rattachées à sa version de formulaire ; des clés étrangères composées empêchent une réponse ou pièce d’une autre version. Une définition publiée ne peut plus être éditée, y compris par SQL. Les formulaires sont rendus depuis leurs questions versionnées. Les brouillons partiels sont acceptés ; le dépôt vérifie les types, bornes, champs obligatoires, déclaration, pièces et calendrier côté serveur.

Formulaire, confirmation du chatbot, téléversement et dépôt prennent un verrou sur le même dossier. Une révision périmée produit 409 ; l’interface demande une relecture avant de réessayer. Le dépôt possède une clé d’idempotence et crée dans la même transaction l’instantané immuable, le statut, l’historique et un accusé de réception en attente. Aucun e-mail n’est effectivement envoyé : le travailleur et le fournisseur d’envoi restent à brancher. Les métadonnées d’audit excluent réponses et conversations ; les lectures de pièces sont tracées.

Le chatbot ne peut pas déposer une candidature par un message libre. Ses propositions ciblent uniquement les questions de la version du dossier et passent par les mêmes validations et services d’écriture que le formulaire. Côté serveur, le remplacement d’une réponse exige toujours un accord explicite dans la requête ; la page ne le donne que pour la question à laquelle le candidat vient de répondre. Les confirmations sont transactionnelles et rejouables sans double écriture. Les exemples reconnus comprennent diplôme/établissement/année, poste/employeur/expérience et `code: valeur` (par exemple `year: 2024`). Avec l’adaptateur simulé, l’extraction reste limitée et déterministe ; avec Ollama, elle passe par le modèle local et les garde-fous décrits plus haut. Les propositions expirent après 24 h et sont purgées à la reprise d’une session ; aucune transcription brute n’est stockée. La reprise conserve les réponses et recalcule la question en attente. Les pièces ne transitent jamais par le chatbot.

Le référentiel de recette est explicitement **fictif et non officiel**. Les réponses générales n’utilisent que les sources marquées approuvées et publiées pour cette campagne d’essai, avec références affichées. Une information absente renvoie vers la coordination. Cela ne constitue pas une approbation des sources par l’ISCAE pour des candidats réels.

## Règles provisoires à valider avec l’ISCAE

Les sections 12 du L1 et 15 du L2 restent applicables. Les règles suivantes sont **des paramètres d’essai ou des choix provisoires**, et non des règles officielles :

- Un dossier par candidat et campagne ; version conservée dès sa création. Aucune migration automatique d’un brouillon vers une nouvelle version.
- Champs obligatoires du seed et liste de pièces simplifiés : CV, diplôme et justificatif de paiement obligatoires, autres catégories facultatives, un fichier courant par catégorie sauf les attestations de travail (10 au plus), PDF/PNG/JPEG, 5 Mo. Le retrait d’un fichier par le candidat avant le dépôt et la motivation obligatoire « écrite ou en lettre jointe » sont aussi à valider. Le formulaire Word complet, rubriques répétables, recommandations séparées, exigences conditionnelles et modalités numériques de consentement/signature doivent être approuvés.
- Calendrier en UTC en base, affiché dans le fuseau du navigateur. Écritures autorisées de l’ouverture incluse à la clôture exclue. Fuseau et horaire officiels à confirmer.
- Transitions : `brouillon → soumis → en_verification → recevable / non_recevable`, ou `en_verification → incomplet → en_verification`. Une demande de complément comporte une échéance future (14 jours par défaut) et un message facultatif (texte générique par défaut) ; elle autorise des corrections jusqu’à cette échéance, même après la clôture initiale. Toutes les rubriques sont alors modifiables. Ce périmètre, ces délais et les réouvertures après décision restent à valider.
- Complétude distincte de recevabilité : aucune décision n’est calculée automatiquement. Sous 5 ans d’expérience, une alerte s’affiche sans bloquer le dépôt ; son texte (« ne sera pas recevable ») ne tient pas compte de l’exception éventuelle prévue au L1 (R1) et doit être validé. La coordination décide ; les motifs, messages et commentaires sont tous facultatifs.
- Contrôles de saisie (formulaire v4) : seuils fictifs à valider. Âge entre 18 et 80 ans, 15 ans d’écart minimal entre la naissance et le diplôme ou le début d’activité, téléphone de 8 à 15 chiffres, validité de 20 ans au plus et 100 caractères de motivation. Restent aussi à valider : la date de validité obligatoire, et le contrôle de la pièce à la date du jour plutôt qu’à la date des épreuves.
- Pièce d’identité : liste des pièces acceptées (CIN, passeport, carte de séjour), unicité par type et numéro (une même personne qui change de type de pièce n’est pas détectée), message affiché en cas de doublon (il confirme qu’un numéro est déjà utilisé) et traitement des erreurs de saisie à valider.
- Assistant de candidature : texte de l’information sur la protection des données, formalités CNDP, lecture du CV par le modèle local et durée de conservation des propositions à valider. Restent aussi à valider l’enregistrement sans confirmation de chaque réponse (écart avec AGENTS.md) et la déduction automatique du sexe et du secteur d’activité.
- Frais de dossier : montant de 1 000 DH et RIB (attestation de 2019) à confirmer.
- Concours : une personne dans un seul jury par session, pause de l’oral choisie par la coordination (aucun entretien pendant la pause) et présences notées séparément après l’écrit et après l’oral. L’absence à l’écrit n’empêche pas la convocation à l’oral : la règle est à définir avec l’ISCAE.
- Périmètre de coordination par campagne ; accès détaillés aux champs, gestion institutionnelle des habilitations et cycle de vie des comptes à confirmer. La gestion des comptes et des rôles est disponible à l’administrateur ; les procédures d’approbation institutionnelles restent à valider.
- Choix d’identité locale pour les essais. Vérification d’e-mail, récupération de compte, SSO éventuel, fournisseur d’envoi, HTTPS, sauvegardes/restauration, hébergement, analyse des pièces et formalités de protection des données à définir avant des comptes réels.
- Assistant simulé ou modèle local Ollama, référentiel fictif, propositions conservées 24 h et audit minimal : durée, sources officielles, message d’information, choix du modèle, hébergement (une carte graphique est nécessaire sur le serveur), approbation du périmètre et activation pour des candidats réels à valider. Aucun service d’IA externe n’est appelé.
- Convocation : texte du modèle v2, accueil 30 minutes avant l’épreuve, pièces à présenter (convocation, CIN ou passeport) et consignes écrit/oral sont des propositions à faire approuver, comme l’adresse et le contact affichés.
- Assistant de sélection : usage de l’IA pour trier les candidatures, lecture du texte des CV, critères autorisés, information des candidats et formalités de protection des données (loi 09-08, CNDP) à valider. L’outil ne décide jamais.
- Admissions et réponses négatives : le texte des courriers et des e-mails, le signataire, les prochaines étapes, l’adresse d’expédition (un compte Gmail sert pour la démonstration ; une adresse institutionnelle est préférable), le fait d’annoncer la décision par e-mail et la possibilité de candidater à nouveau sont des propositions. Les heures sont affichées avec le fuseau `Africa/Casablanca` de la base horaire de Node (tzdata 2026e : UTC+0 à partir de fin 2026) : à vérifier sur une convocation réelle. Une admission enregistrée ne s’annule pas dans l’application ; la procédure de correction reste à définir.
- Les exports M2 PDF/CSV/Excel sont opérationnels et réservés à la coordination habilitée. Les exports individuels du dossier M1, imports et vues sauvegardées restent à développer ; les formats officiels et droits fins restent à valider.

## Limites restantes M2 et reprises M1

- **M2 métier** : validation par ISCAE des grilles et barèmes, poids écrit/oral et entre évaluateurs, normalisation des critères, arrondis, notes attendues, absences/incidents, seuils, départage, diffusion des résultats et décisions. L’algorithme proposé couvre seulement la formule explicitement décrite ci-dessus ; toute autre règle officielle nécessite une implémentation et des tests adaptés.
- **M2 procédures** : correction après validation, réaffectation après convocation/notation, annulation et remplacement d’une convocation, réouverture d’une session clôturée. Cette version refuse ces opérations au lieu de modifier l’historique. La clôture est refusée tant qu’une évaluation active reste en brouillon. Capacité des salles/créneaux, quorum et séparation des fonctions sont à définir.
- **Notifications M1/M2** : accusés de dépôt et convocations sont en `message_sortant` avec déduplication ; les convocations sont disponibles dans l’espace candidat. Convocations, admissions et réponses négatives partent réellement par SMTP (voir « E-mails aux candidats ») ; l’accusé de dépôt M1, les reprises automatiques et les preuves de remise restent à brancher. L’interface ne prétend jamais qu’un message en attente a été envoyé. Le modèle fictif est versionné en base ; son éditeur fonctionnel reste à ajouter.
- **M1 identité** : récupération de mot de passe et vérification d’e-mail non branchées. L’inscription, la connexion, la désactivation et la gestion des rôles fonctionnent déjà ; ne pas présenter une réinitialisation manuelle du hash comme une récupération utilisateur.
- **M1 exports** : export individuel du dossier et de ses instantanés de dépôt à réaliser ; les exports M2 sont déjà branchés. Formats institutionnels, sauvegardes, rétention, pagination complète et charges importantes restent à valider.
- **Recette navigateur** : parcours M1/M2 joués dans Edge sans fenêtre (voir « Vérifier et compiler ») ; contrôle avec lecteur d’écran et sur téléphone réel restant à faire.

## Accès permanent depuis Internet

Le fichier `.bat` lance le site sur ce PC : celui-ci doit rester allumé et la fenêtre du lanceur ouverte. Pour disposer d’une URL accessible sans démarrer ce PC, il faut héberger l’application Next.js et PostgreSQL sur des services serveur. [Next.js prend en charge un déploiement sur serveur Node.js ou conteneur](https://nextjs.org/docs/app/getting-started/deploying).

Le déploiement utilisera `npm ci`, les migrations contrôlées, `npm run build` puis `npm run start`, ainsi qu’une base PostgreSQL persistante, les secrets serveur, une URL HTTPS dans `BETTER_AUTH_URL` et des sauvegardes. Les pièces étant actuellement en base, leur transfert devra être inclus si l’on souhaite reprendre les dossiers existants. Le serveur PostgreSQL local intégré et le lanceur `.bat` sont réservés au développement ; ils ne sont pas le service d’hébergement.

Aucun hébergement distant n’a été créé ni aucune donnée publiée. L’hébergement, les coûts, les comptes institutionnels et l’activation pour des candidats réels restent à valider avec l’ISCAE, selon L1 section 12 et L2 section 15.

## Références

- [AGENTS.md](AGENTS.md).
- [L1 v0.2 — Analyse fonctionnelle](docs/Cahier_analyse_fonctionnelle_ISCAE_EMBA_Phase1.pdf).
- [L2 v0.3 — Architecture](docs/Dossier_architecture_ISCAE_EMBA_Phase1.pdf).
- [Recette M1](docs/RECETTE_M1.md).
- [Recette M2](docs/RECETTE_M2.md).
