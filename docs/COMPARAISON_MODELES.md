# Comparaison des modèles de l’assistant

Banc d’essai du 2 décembre 2026 · carte graphique : NVIDIA GeForce RTX 5070 Laptop GPU, 8151 MiB · Ollama 0.40.19.
Jeu fictif : 40 messages à extraire et 14 questions (dont 5 sans réponse dans les sources). Même code que le site, température 0,1, contexte 3072 jetons. Rejouer : `npm.cmd run bench:assistant`.

| Modèle | Extraction F1 (site) | Précision | Rappel | Cas parfaits | F1 sans garde-fous | Questions justes | Inventions | Temps médian | Temps p95 | Chargement |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ministral-3:8b | **100 %** | 100 % | 100 % | 40/40 | 78 % | 14/14 | 0 | 0.6 s | 1.8 s | 2 s |
| qwen3.5:9b | **97 %** | 100 % | 95 % | 38/40 | 86 % | 14/14 | 0 | 0.9 s | 2.2 s | 13 s |

- **Extraction F1** : équilibre entre valeurs justes proposées (précision) et valeurs attendues trouvées (rappel), après les garde-fous du serveur.
- **F1 sans garde-fous** : sortie brute du modèle ; l’écart montre ce que les contrôles du serveur corrigent.
- **Inventions** : questions sans réponse dans les sources auxquelles le modèle a quand même répondu.
- Les réponses d’un modèle peuvent varier légèrement d’une exécution à l’autre ; comparer plusieurs passages avant de conclure sur un écart d’un ou deux cas.

## Écarts constatés

### ministral-3:8b

- Aucun écart en extraction.
- Aucun écart sur les questions.

### qwen3.5:9b

- E16 (emploi) « Je suis responsable financier chez Atlas Industries depuis sept ans. » : position attendu « responsable financier », absent ; company attendu « Atlas Industries », absent
- E17 (emploi) « Directrice marketing à la Banque Populaire, 12 ans d’expérience » : experience attendu « 12 », absent
- Aucun écart sur les questions.

## Faut-il entraîner les modèles ?

Non, pas à ce stade :

- **Connaissances** : l’assistant doit répondre uniquement à partir des sources officielles publiées, avec leurs références (L2 §14, AGENTS.md). Entraîner le modèle sur des informations du programme irait contre cette règle : il répondrait de mémoire, sans source, et ne suivrait pas les mises à jour. La bonne méthode est déjà en place : le serveur fournit les extraits à chaque question.
- **Extraction** : les résultats ci-dessus montrent que les erreurs restantes sont rares et que les garde-fous du serveur écartent les valeurs inventées ; toute valeur reste à confirmer par le candidat.
- **Coût et risque** : un réglage fin (LoRA) d’un modèle de 8 milliards de paramètres sur une carte de 8 Go est possible mais long et fragile, crée un nouveau modèle à faire valider par l’ISCAE, et peut dégrader le français général.

Si un besoin apparaît (formulaire officiel très différent, nouvelles rubriques), la démarche serait : enrichir ce jeu d’évaluation avec des cas réels anonymisés, corriger d’abord la consigne et les garde-fous, et n’envisager un réglage fin que si le score reste insuffisant, avec ce même banc d’essai pour le prouver.
