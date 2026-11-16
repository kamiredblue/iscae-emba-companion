# Import du prototype Figma

Source : [ISCAE EMBA Companion](https://www.figma.com/design/Yx3tDmoZ6nNd6Ukb3TFlTt/Sans-titre?node-id=0-1).

107 écrans sur 107 ont été récupérés via get_design_context avec capture de référence, puis adaptés en React/TypeScript et CSS natif. Les composants sont dans src/generated/figma/.

Le logo officiel est conservé dans public/figma/iscae-logo.png, sans URL temporaire. Les écrans sont accessibles depuis le catalogue /demo/ecrans.

Tous les écrans du manifeste sont importés. Aucun onglet ne renvoie vers une attente d’import.

## Navigation et démonstration

Les espaces candidat, coordination, évaluateur et administration sont reliés. Les onglets Comptes et rôles, Opérations et journaux, Configuration et Vues et exports sont disponibles. Les incidents et habilitations peuvent être enregistrés dans les scénarios fictifs.

L’assistant utilise la nouvelle interface Figma : historique défilant, boutons Début du fil / Dernier échange et saisie fixe. Les propositions, corrections et validations restent distinctes des réponses enregistrées. Les clarifications et réponses sont déterministes et simulées, sans modèle IA.

## Vérification et limites

Les contrôles locaux couvrent TypeScript, la compilation, les transitions et validations du prototype, ainsi que les réponses HTTP des écrans importés. Aucun navigateur connecté n’était disponible pour vérifier le rendu visuel ou les interactions de bout en bout ; ce contrôle reste à effectuer.

Les parcours utilisent des données fictives. Aucun compte, message, export, décision d’admission ou téléversement réel n’est produit. Les réponses confirmées sont partagées dans la mémoire du navigateur ; recharger la page réinitialise les données.
