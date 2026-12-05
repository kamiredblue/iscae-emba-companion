# Recette M2 — concours écrit et oral

Exécution locale du 17 novembre 2026, uniquement avec des données fictives. Références : L1 v0.2 (M2.1 à M2.5, scénarios 05 à 07) et L2 v0.3 (droits, modèle de données, API). Aucun service IA ou d’envoi de courriel n’est appelé.

## Commandes reproductibles

Depuis la racine du dépôt, avec PostgreSQL et Next.js démarrés :

```powershell
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run typecheck
npm.cmd test
npm.cmd run test:m2
npm.cmd run test:m1
npm.cmd run test:accounts
```

Les tests attendent une minute et réessaient si Better Auth limite les connexions rapprochées ; la protection n’est pas désactivée. Les données de recette restent en base pour inspection. Les dossiers et comptes préexistants ne sont ni supprimés ni réinitialisés. Le seed refuse la production et les collisions d’adresses de recette avec des comptes sans les rôles privilégiés attendus.

Compilation isolée pendant que le serveur de développement fonctionne :

```powershell
$env:NEXT_DIST_DIR = '.next-qa'
npm.cmd run build
Remove-Item Env:NEXT_DIST_DIR
```

Pour lancer au quotidien : `npm.cmd run local` ou `Demarrer-ISCAE.bat`. Après installation des nouvelles dépendances par `npm.cmd ci`, `npm.cmd run local -- --seed` applique les migrations et ajoute le jeu M2 avant de démarrer le site, si aucun autre lanceur n’est déjà actif. En mode manuel : `npm.cmd run db:local`, puis dans un autre terminal migrations, seed et `npm.cmd run dev`.

## Preuves automatisées

| Cas                  | Contrôle                                                                                                                 | Résultat                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| Comptes              | Un administrateur crée un évaluateur via HTTP ; le compte se connecte avec le rôle choisi                                | Vérifié                    |
| Séparation des rôles | Administrateur technique seul refusé à la publication de grille et à l’organisation ; coordination hors campagne refusée | Vérifié                    |
| Grilles              | Publication, refus de modification publiée, nouvelle version publiée, évaluation conservée en v1                         | Vérifié                    |
| Planning             | Session, écrit, oral, commission et créneaux persistés ; dates hors session et chevauchement de commission refusés       | Vérifié                    |
| M1 vers M2           | Même `candidature.id`, dossier recevable de campagne ; brouillon refusé ; affectation rejouée sans doublon               | Vérifié                    |
| Isolation évaluateur | Évaluation non désignée absente de la liste et accès direct 404 ; candidat sans rôle évaluateur refusé                   | Vérifié                    |
| Brouillon            | Note/commentaire retrouvés par une nouvelle lecture puis après déconnexion/reconnexion                                   | Vérifié                    |
| Validation           | Note hors barème, critère étranger, note manquante et commentaire obligatoire absent refusés                             | Vérifié                    |
| Corrections          | Révision périmée refusée ; motif exigé pour modifier une valeur ; historique ancien/nouveau/auteur/date/motif relu       | Vérifié                    |
| Verrouillage         | Validation répétée sans doublon ; modification postvalidation refusée par HTTP et par UPDATE SQL direct                  | Vérifié                    |
| Convocations         | Génération rejouée sans doublon ; candidat propriétaire télécharge le PDF ; autre candidat refusé                        | Vérifié                    |
| Notifications        | Mise en file dédupliquée ; état `a_traiter`, aucun faux envoi                                                            | Vérifié                    |
| Présence/incidents   | Écriture et utilisation de la présence dans le calcul ; incident enregistré                                              | Vérifié                    |
| Calcul incomplet     | Absence de règle, ajout d’une épreuve non couverte par la règle et évaluation non validée produisent l’attente           | Vérifié                    |
| Calcul fictif        | Écrit 16/20, oral 12/20, poids 2 et 1, arrondi à 2 décimales : 14,67/20                                                  | Vérifié                    |
| Instantanés          | Recalcul inchangé sans doublon ; absence rend le total indisponible et l’ancien instantané non courant                   | Vérifié                    |
| Exports              | CSV UTF-8, Excel relu par ExcelJS, PDF téléchargé ; export hors périmètre ou par évaluateur seul refusé                  | Vérifié                    |
| Injection CSV        | Cellules commençant par une formule neutralisées, guillemets et accents conservés                                        | Vérifié en test unitaire   |
| M1                   | Sauvegarde formulaire et chatbot dans le même brouillon, dépôt, pièces, complément et recevabilité                       | Recette M1 complète passée |
| Comptes M1           | Inscription publique, création administrative, rôles/périmètres, désactivation, protection des droits                    | Recette comptes passée     |
| Compilation          | TypeScript strict et build Next.js de production                                                                         | Passés                     |

La consultation des notes brutes et de leur historique par la coordination est également vérifiée : accès sur sa campagne, refus hors périmètre et pour les rôles évaluateur/fonctionnel seuls, refus de modification des notes par une coordination sans rôle évaluateur.

Les contraintes composées PostgreSQL empêchent les filiations incohérentes entre campagne, candidature, session, épreuve, créneau et grille. Les écritures de planning et de notes prennent les verrous nécessaires sur la session ; les notes ont aussi un verrou SQL sur l’évaluation. Les critères publiés, évaluations validées, convocations et résultats archivés sont protégés contre les modifications SQL.

Les documents téléchargés sont dans `.local/qa-m2/` (ignoré par Git). Leur contenu PDF a été relu avec pypdf, avec vérification des accents ; l’export de résultats a été rendu par Poppler et inspecté visuellement sans texte coupé. La police WOFF locale est utilisée pour éviter une erreur de sous-ensemble WOFF2 observée pendant la recette. Le classeur téléchargé a été relu et son résultat numérique vérifié.

## Recette navigateur — 2 décembre 2026 (interface simplifiée)

Exécutée par de vrais clics dans Microsoft Edge sans fenêtre, piloté par puppeteer-core, contre le serveur de développement et PostgreSQL local, avec les comptes fictifs du seed. Aucune erreur de console ni d’exception de page n’a été relevée.

| Parcours | Résultat |
| --- | --- |
| Accueil en mode normal | Aucune mention « fictif », « essai » ou « simulé » ; seul le bouton « Activer le mode démonstration » apparaît en bas |
| Activation du mode démonstration | Bandeau jaune sur toutes les pages, six profils en un clic, changement de profil et sortie (déconnexion) |
| Coordination, nouvelle session | Création, puis étapes 1 à 5 : épreuve écrite avec grille, Jury A avec Hicham, horaire Salle B12, inscription d’Amal, convocation créée, e-mail mis en file, présence, demande de raison pour corriger la présence, incident |
| Étape 6 sans règle | Message « Il manque la règle de calcul » |
| Évaluateur | Liste filtrée, brouillon enregistré, raison exigée pour modifier une note enregistrée, validation avec enregistrement automatique, verrouillage |
| Administration fonctionnelle | Règle provisoire publiée ; nouvelle grille créée (codes générés), deux critères, brouillon enregistré puis publiée |
| Résultats | Note finale calculée et affichée (16/20 avec la grille d’exemple), exports proposés |
| Candidate Amal | Convocation visible et téléchargeable dans « Mon espace » |
| Candidate Salma, coordination M1, administrateur | Aides « ? » visibles au survol, dossier, pièces, liste et dossier de coordination, création de compte avec aide par rôle |

Recettes HTTP rejouées après la refonte : `test:m2`, `test:m1` et `test:accounts` réussies ; `npm test` (12 tests), `typecheck` et compilation de production isolée réussis. Restent à contrôler manuellement : lecteur d’écran, navigation complète au clavier et rendu sur un vrai téléphone.

## Recette — 2 décembre 2026 (soir) : exports, admissions, sélection

Jouée sur une **base séparée** (`emba_qa`) et un serveur de production isolé (port 3100), pour ne pas ajouter de données de recette dans la base de travail.

| Parcours | Résultat |
| --- | --- |
| Exports | CSV (`;`, décimales à virgule), Excel en trois onglets (« Résultats » avec note finale lue par la recette, « Détail par épreuve », « Synthèse ») et PDF paysage paginé avec podium, raisons d’attente et filigrane « PROVISOIRE » |
| Admission | La coordination coche Amal et confirme : lettre figée `EMBA-ADM-…`, état « adresse d’essai : pas d’envoi » ; second envoi sans doublon ; candidat hors session refusé (422) ; coordination hors périmètre refusée (404) ; autre candidat refusé (403) |
| Candidate Amal | Bandeau « Félicitations » et lettre d’acceptation PDF téléchargeable dans « Mon espace » |
| Assistant de sélection | « les candidats recevables avec au moins 2 ans d’xp » : critères affichés en étiquettes, 1 dossier trouvé avec la raison, liste CSV |
| Chat du dossier (Ollama) | « J’ai un master en finance de l’université Hassan II, obtenu en 2018 » : trois valeurs proposées dans la carte de confirmation, enregistrées, puis question suivante |
| Aide publique | Suggestion « Quelles pièces dois-je fournir ? » : réponse avec source citée |

`test:m2` (avec le nouveau contrôle des admissions), `test:m1`, `test:accounts` et `npm test` (21 tests, dont 7 pour la lecture des demandes de sélection) réussis. L’envoi réel d’un e-mail Gmail n’a pas été joué : la connexion SMTP est refusée tant qu’un mot de passe d’application Google n’est pas configuré.

## Recette — 3 décembre 2026 : e-mails de convocation et de décision

| Parcours | Résultat |
| --- | --- |
| Connexion SMTP du compte d’envoi (Gmail, mot de passe d’application) | Acceptée |
| Convocation envoyée à une adresse d’essai | État « adresse d’essai : pas d’envoi », second clic sans nouvel envoi |
| Décision « non retenu » après une admission | Ignorée : la décision enregistrée reste « admis » |
| Courriers et e-mails (tests unitaires) | Admission et réponse négative personnalisées, aucune note, nom échappé dans le HTML, PDF valides |
| Aperçus réels (`npm run mail:apercu`) | Convocation écrite, convocation orale (PDF joint), admission et réponse négative reçues sur l’adresse de relecture |

`test:m2`, `test:m1` et `npm test` (28 tests) réussis sur la base `emba_qa`.

## Limites explicites

- Règles et barèmes du seed et de la recette fictifs, aucune règle officielle supposée. Les politiques d’absence, incidents, corrections après validation, replanification, quorum, admission et départage nécessitent les décisions ISCAE (L1 §12, L2 §15).
- Convocation PDF et espace candidat fonctionnels ; envoi externe et accusés M1 en attente du travailleur et du fournisseur de messagerie, avec procédures de reprise/échec et preuves de remise.
- Récupération de mot de passe, vérification de l’adresse e-mail et exports individuels M1 non branchés. Exports de résultats M2 PDF/CSV/Excel opérationnels, formats officiels à faire valider.
- Pas de test de charge, de mise en production, de diffusion publique de résultats ni d’activation de l’assistant pour des candidats réels.
