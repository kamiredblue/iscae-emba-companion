-- Pièce d’identité : un même numéro (CIN, passeport ou carte de séjour) ne peut figurer
-- que sur une seule candidature déposée par campagne, quel que soit le compte utilisé.
-- La clé est écrite dans la transaction du dépôt. Extension à valider par l’ISCAE.
CREATE TABLE cle_identite (
 campagne_id uuid NOT NULL REFERENCES campagne,
 type text NOT NULL CHECK (length(type) BETWEEN 1 AND 40),
 numero text NOT NULL CHECK (numero ~ '^[A-Z0-9]{4,20}$'),
 candidature_id uuid NOT NULL UNIQUE REFERENCES candidature,
 enregistre_le timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (campagne_id, type, numero)
);

-- Assistant de candidature : le candidat a lu l’information sur la protection des
-- données avant la première utilisation (date conservée, aucun contenu de conversation).
ALTER TABLE session_assistee ADD COLUMN consentement_le timestamptz;
