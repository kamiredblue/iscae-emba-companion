-- Sessions annuelles, jurys présidés et courriers modifiables (extension à valider par l’ISCAE).

-- Rôle « Évaluateur épreuve écrite » : corrige l’écrit, qui se passe sans jury.
ALTER TABLE compte_role DROP CONSTRAINT compte_role_role_check;
ALTER TABLE compte_role ADD CONSTRAINT compte_role_role_check CHECK (role IN
 ('candidat','coordination','evaluateur','correcteur_ecrit','admin_fonctionnel','admin_technique'));

-- Une session = une année universitaire (« 2026/2027 ») ; la coordination ouvre ou
-- ferme les candidatures d’un clic.
ALTER TABLE campagne ADD COLUMN annee text UNIQUE CHECK (annee ~ '^[0-9]{4}/[0-9]{4}$');
ALTER TABLE campagne ADD COLUMN ouverte boolean NOT NULL DEFAULT true;

-- Jury : une équipe d’évaluateurs, dont un président qui saisit la note de l’oral.
ALTER TABLE commission ADD COLUMN president_id uuid REFERENCES compte;

-- L’écrit n’a pas de jury : l’horaire désigne l’évaluateur de l’épreuve écrite.
ALTER TABLE creneau ALTER COLUMN commission_id DROP NOT NULL;
ALTER TABLE creneau ADD COLUMN correcteur_id uuid REFERENCES compte;

-- Oral : heure de passage de chaque candidat devant son jury.
ALTER TABLE affectation ADD COLUMN passage_debut timestamptz;
ALTER TABLE affectation ADD COLUMN passage_fin timestamptz;
ALTER TABLE affectation ADD CONSTRAINT affectation_passage_check
 CHECK (passage_debut IS NULL OR (passage_fin IS NOT NULL AND passage_fin > passage_debut));

-- Répartition des candidats présélectionnés entre les jurys, avant l’oral.
CREATE TABLE repartition (
 session_id uuid NOT NULL REFERENCES session_concours,
 candidature_id uuid NOT NULL REFERENCES candidature,
 commission_id uuid NOT NULL REFERENCES commission,
 modifie_le timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (session_id, candidature_id)
);
CREATE INDEX repartition_commission ON repartition (commission_id);

-- Modèles de courriers modifiables par la coordination (textes et mise en page).
-- Chaque enregistrement crée une nouvelle version ; les documents émis restent figés.
ALTER TABLE modele_message ADD COLUMN contenu jsonb NOT NULL DEFAULT '{}';
ALTER TABLE modele_message ADD COLUMN auteur_id uuid REFERENCES compte;

-- Lettre de présélection : un e-mail par candidature, version du modèle utilisée.
ALTER TABLE message_sortant ADD COLUMN candidature_id uuid REFERENCES candidature;
ALTER TABLE message_sortant ADD COLUMN modele_id uuid REFERENCES modele_message;
CREATE INDEX message_sortant_candidature ON message_sortant (candidature_id, type);
