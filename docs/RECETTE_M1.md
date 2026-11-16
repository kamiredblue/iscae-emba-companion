# Recette M1 — 16 novembre 2026

Périmètre : pages fonctionnelles M1, API Next.js, sessions Better Auth et PostgreSQL local. Toutes les données sont fictives. Les références sont L1 v0.2 (M1.1 à M1.8, IA-01 à IA-05) et L2 v0.3 (sections 9, 10 et 14).

## Résultat constaté

`npm.cmd run typecheck`, `npm.cmd test` (4 tests de validation M1/comptes) et `npm.cmd run build` ont réussi. La compilation a été isolée dans `.next-qa` pour conserver le serveur de développement déjà ouvert. Les recettes `npm.cmd run test:m1` et `npm.cmd run test:accounts` ont réussi contre les routes HTTP du serveur local et une véritable base PostgreSQL 18, avec lecture directe des instantanés M1.

Dernier dossier de recette : `8dbbbe2c-75d4-47a4-81c9-c859463bb91b`. Compte candidat fictif correspondant : `recette-ab489c0b-a@example.test`. Le script affiche de nouveaux identifiants à chaque exécution et conserve les données existantes. Le dossier Salma existant est toujours au statut brouillon, révision 5, avec 16 réponses.

La recette comptes vérifie la création d’un candidat par `/inscription`, l’impossibilité d’obtenir un rôle admin depuis l’inscription publique, la création d’un compte par l’administrateur, sa connexion, la modification des rôles et campagnes, le conflit de révision, la désactivation/réactivation et la protection de l’accès administrateur. Les anciennes routes simulées répondent désormais 404. L’accueil et le logo sont servis localement.

| Vérification | Résultat |
| --- | --- |
| Inscription et sessions distinctes de deux candidats | Réussite |
| Création répétée dans la même campagne | Même dossier retourné |
| Réponse enregistrée depuis le formulaire | Persistante dans `reponse` |
| Extraction simulée partielle, année ambiguë et correction | Propositions séparées des réponses, demande de précision |
| Confirmation du chatbot | Écriture dans le même dossier/version que le formulaire |
| Déconnexion/reconnexion et nouvelle lecture HTTP | Prénom et diplôme retrouvés ensemble |
| Remplacement d’une réponse existante | Refus sans confirmation explicite |
| Ancienne proposition après une écriture du formulaire | Conflit 409, aucune écriture périmée |
| Confirmation répétée, puis répétition avec autre valeur | Aucun doublon ; autre valeur refusée |
| Question avec source et information absente | Référence fictive affichée ; orientation vers la coordination |
| Question informative pendant la collecte | Question en attente conservée à la reprise |
| Champ ou proposition hors formulaire | Refus 422 |
| Second candidat : liste, lecture, écriture, dépôt, session et confirmation du dossier A | Absence de la liste / refus 404 |
| Pièce privée téléchargée par propriétaire ou coordination habilitée | Octets récupérés et accès audité |
| Accès à la pièce par autre candidat ou personne non connectée | Refus 404 / 401 |
| Faux PDF et fichier trop volumineux | Refus 415 / 413 |
| Dépôt incomplet, pièce manquante ou confirmation absente | Refus 422 |
| Dépôt complet puis rejeu identique | Un instantané unique, même résultat |
| Réutilisation d’une clé pour une autre demande | Conflit 409 |
| Modification après dépôt | Refus 409 |
| Coordination : liste soumise, pièces, instruction et décision | Dossier et réponses retrouvés, statuts historisés |
| Coordination hors périmètre / rôle technique seul | Aucun accès implicite au dossier |
| Complément demandé, transmis par candidat et repris | Nouvel instantané et retour en vérification |
| Deux sauvegardes simultanées sur la même révision | Une réussite, un conflit 409 |
| Campagne fermée et compte désactivé | Écritures refusées / accès refusé |
| Origine intersite | Refus 403 avant écriture |
| Formulaire avec assistant désactivé | Sauvegarde PostgreSQL maintenue ; message assistant refusé 503 |
| Modification SQL d’une définition publiée ou d’un dépôt | Refus par les protections PostgreSQL |
| Arrêt puis redémarrage de PostgreSQL | Dossiers, dépôts, réponses et références de pièces conservés |

IA-05 est exécuté directement contre les services serveur, dans le processus de recette avec `ASSISTANT_ENABLED=false`, puis contrôlé par lecture HTTP. Les autres opérations du scénario passent par les routes HTTP publiques ou authentifiées. Les tests SQL de refus ne modifient pas les définitions publiées existantes.

## Limites de la vérification

Aucun navigateur pilotable n’était connecté (`apps: []`, `browsers: []`). Les pages et leurs routes ont été servies, mais la navigation par clics, le rendu visuel, les téléchargements depuis un navigateur et la recette d’accessibilité restent à contrôler manuellement selon le README. La compilation de production a réussi ; la recette HTTP ne prétend pas être un test navigateur ni un test d’un déploiement de production.

Les sources de l’assistant, pièces et identités sont fictives. Le stockage des petits fichiers est privé en PostgreSQL ; aucun antivirus ni stockage institutionnel externe n’est connecté. Les e-mails sont inscrits dans une file d’attente et ne sont pas envoyés. M2, les exports et l’administration des configurations restent à brancher. Les décisions métier encore ouvertes sont consignées dans le README.
