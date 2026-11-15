# ISCAE EMBA Companion — Phase 1

Lire les deux PDF dans `docs/` avant de modifier le projet.
- L1 v0.2 définit les parcours, les rôles, les critères de recette et l’extension proposée d’assistant IA de candidature (section 6, M1.6 à M1.8).
- L2 v0.3 définit l’architecture, le MCD, les droits d’accès, les routes d’API proposées et l’architecture de l’assistant (section 14).

Utiliser des données fictives pour le développement et la démonstration.
Signaler les règles métier qui restent à valider par l’ISCAE (L1 section 12 et L2 section 15).

## Assistant de candidature proposé

L’ajout au périmètre et l’activation pour des candidats réels restent à valider par l’ISCAE. Un prototype peut utiliser un adaptateur simulé et des données fictives, conformément au L2.

- Conserver le même dossier M1 et la même version de formulaire dans les modes formulaire et conversation. Le formulaire reste accessible lorsque l’assistant est désactivé ou indisponible.
- Répondre uniquement à partir des sources officielles approuvées et publiées pour la campagne, en indiquant les références. En cas d’information absente, incertaine ou contradictoire, orienter vers la coordination.
- Authentifier le candidat avant toute collecte liée à un dossier et contrôler côté serveur le propriétaire, la période de modification et les questions autorisées par la version du formulaire.
- Traiter les sorties du modèle comme des propositions à valider. Demander confirmation ou correction avant enregistrement, et confirmation explicite avant remplacement d’un champ existant.
- Réutiliser les services M1 pour les écritures, les pièces et le dépôt. Vérifier la révision, appliquer les confirmations dans une transaction et gérer les rejeux sans doublon. Le candidat confirme explicitement le dépôt ; la coordination décide de la recevabilité.
- Reprendre à partir des champs enregistrés et de la question en attente. Ne pas conserver de transcription brute ni journaliser le texte des conversations ; les propositions temporaires ont une durée de conservation à valider.
- Limiter les données transmises au modèle aux seuls champs et extraits nécessaires. Ne pas lui transmettre les pièces, les secrets ou les identifiants techniques.
- Lors de l’implémentation, couvrir IA-01 à IA-05 ainsi que les accès à un autre dossier, les questions hors formulaire, les conflits de révision et les confirmations ou dépôts répétés.
