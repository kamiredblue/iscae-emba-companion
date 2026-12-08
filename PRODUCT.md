# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Candidats à l'Executive MBA du Groupe ISCAE** : cadres en poste (Bac+4 ou plus, au moins 5 ans d'expérience de cadre), qui préparent leur dossier surtout sur téléphone, le soir, après le travail. Ils doivent pouvoir tout faire seuls dès la première visite.
- **Équipe ISCAE**, sur ordinateur, au bureau :
  - coordination : instruit les dossiers (recevabilité), organise le concours, les convocations et les résultats ;
  - évaluateurs (jury) : notent uniquement les dossiers qui leur sont affectés ;
  - administration fonctionnelle : grilles d'évaluation et règles de calcul ;
  - administrateur : comptes, rôles et campagnes autorisées.

Dans les prochaines semaines, le site sert d'abord de démonstration à la direction et à la coordination ISCAE pour faire valider le projet, puis il doit être mis en service pour de vrais candidats.

## Product Purpose

Portail de candidature et de sélection de l'Executive MBA ISCAE. M1 : création de compte, dossier guidé enregistré à chaque étape, pièces jointes, dépôt, instruction par la coordination. M2 : concours écrit et oral (planning, convocations, évaluations par grille, résultats, admissions). Réussite : un candidat dépose un dossier complet sans aide, et l'équipe instruit et évalue sans ressaisie.

## Positioning

Un même dossier se remplit au choix avec le formulaire ou en conversation avec un assistant, qui répond uniquement à partir des sources officielles publiées pour la campagne, cite ses références et ne remplit jamais rien sans confirmation du candidat. Le portail ne remplace pas le site officiel du Groupe ISCAE, qui fait foi.

## Operating Context

- Spécifications : `docs/Cahier_analyse_fonctionnelle_ISCAE_EMBA_Phase1.pdf` (L1 v0.2) et `docs/Dossier_architecture_ISCAE_EMBA_Phase1.pdf` (L2 v0.3).
- Programme (faits repris du site officiel, reformulés) : 24 mois, vendredi 15h–22h et samedi 9h–17h, trois semaines sur quatre ; accréditation AMBA ; Eduniversal 2021 ; campus de Casablanca.
- Mode démonstration : activé seulement par un bouton discret en bas de l'accueil, avec des profils fictifs.

## Capabilities and Constraints

- Interface en français. L'assistant comprend aussi l'anglais.
- Vocabulaire simple : jury, horaire, inscription plutôt que commission, créneau, affectation. Une aide « ? » à côté de chaque case. Le moins de pages possible : une page par espace, M2 guidé en étapes numérotées.
- Hors mode démonstration, aucune trace d'essai dans l'interface (« fictif », « essai », « PostgreSQL »), sauf l'assistant, qui reste explicitement simulé.
- Le formulaire reste accessible quand l'assistant est désactivé ou indisponible.
- Le contenu reste lisible sans JavaScript, et les animations se coupent si le système demande moins de mouvement.
- Règles métier encore à valider par l'ISCAE (L1 §12, L2 §15), dont l'activation de l'assistant pour de vrais candidats.

## Brand Commitments

- Le logo officiel du Groupe ISCAE (`public/brand/`) est obligatoire. Les couleurs et les polices actuelles ne sont pas imposées.
- Le site officiel du Groupe ISCAE fait foi ; son lien figure en bas de page.

## Evidence on Hand

- Logo : `public/brand/iscae-logo.png`, `iscae-logo-hd.png`, `iscae-logo-print.png`.
- Faits du programme listés ci-dessus et album de la promotion (lien externe).
- Aucun témoignage, aucune photo de campus ni chiffre de résultats n'est disponible : ne pas en inventer.

## Product Principles

1. Une personne qui découvre le site réussit seule, sans formation.
2. Le candidat garde la main : rien n'est enregistré ni déposé sans sa confirmation.
3. Les sources officielles font foi ; en cas de doute, on oriente vers la coordination.
4. Chaque rôle ne voit que ce qui le concerne.
