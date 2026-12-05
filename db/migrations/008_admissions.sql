-- Décision d’admission prise par la coordination (jamais automatique) et lettre
-- d’acceptation figée au moment de la décision. L’envoi de l’e-mail est suivi dans
-- message_sortant (type « lettre_acceptation »). Extension à valider par l’ISCAE.
CREATE TABLE admission (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 session_id uuid NOT NULL REFERENCES session_concours,
 candidature_id uuid NOT NULL REFERENCES candidature,
 reference text NOT NULL UNIQUE,
 contenu_fige jsonb NOT NULL,
 decide_par uuid NOT NULL REFERENCES compte,
 decide_le timestamptz NOT NULL DEFAULT now(),
 UNIQUE (session_id, candidature_id)
);
CREATE INDEX admission_candidature ON admission (candidature_id);
ALTER TABLE message_sortant ADD COLUMN admission_id uuid REFERENCES admission;
ALTER TABLE message_sortant ADD COLUMN erreur text;

CREATE FUNCTION proteger_admission() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
 RAISE EXCEPTION 'Une admission enregistrée ne se modifie pas.';
END $$;
CREATE TRIGGER admission_immuable BEFORE UPDATE OR DELETE ON admission FOR EACH ROW EXECUTE FUNCTION proteger_admission();
