-- Published invitation templates are snapshots just like grading grids.
CREATE FUNCTION proteger_modele_message() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
 IF OLD.publie_le IS NOT NULL THEN RAISE EXCEPTION 'Modele publie immuable'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
CREATE TRIGGER modele_message_immuable BEFORE UPDATE OR DELETE ON modele_message FOR EACH ROW EXECUTE FUNCTION proteger_modele_message();

-- Lock the evaluation during every note write, also for direct SQL operations,
-- so concurrent validation cannot race with an insert/update/delete of a note.
CREATE OR REPLACE FUNCTION proteger_note() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE eid uuid; state text; mini numeric; maxi numeric; BEGIN
 eid:=CASE WHEN TG_OP='DELETE' THEN OLD.evaluation_id ELSE NEW.evaluation_id END;
 SELECT etat INTO state FROM evaluation WHERE id=eid FOR UPDATE;
 IF state='validee' THEN RAISE EXCEPTION 'Evaluation verrouillee'; END IF;
 IF TG_OP='UPDATE' AND (NEW.evaluation_id<>OLD.evaluation_id OR NEW.critere_id<>OLD.critere_id OR NEW.grille_version_id<>OLD.grille_version_id) THEN RAISE EXCEPTION 'References note immuables'; END IF;
 IF TG_OP<>'DELETE' AND NEW.valeur IS NOT NULL THEN
  SELECT note_min,note_max INTO mini,maxi FROM critere WHERE id=NEW.critere_id;
  IF NEW.valeur<mini OR NEW.valeur>maxi OR NEW.valeur::text IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'Note hors bareme'; END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;

CREATE INDEX ON audit(cible_type,cible_id,date_action DESC);
CREATE INDEX ON convocation(affectation_id);
CREATE INDEX ON note_critere(evaluation_id);
