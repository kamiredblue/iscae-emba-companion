ALTER TABLE candidature ADD CONSTRAINT candidature_id_campagne_uq UNIQUE(id,campagne_id);
ALTER TABLE audit ADD COLUMN motif text;

CREATE TABLE grille_version (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL, numero integer NOT NULL CHECK(numero>0),
 libelle text NOT NULL, etat text NOT NULL DEFAULT 'brouillon' CHECK(etat IN ('brouillon','publie','retire')),
 revision integer NOT NULL DEFAULT 0, auteur_id uuid NOT NULL REFERENCES compte, publie_le timestamptz,
 UNIQUE(code,numero)
);
CREATE UNIQUE INDEX ON grille_version(code) WHERE etat='publie';
CREATE TABLE critere (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), grille_version_id uuid NOT NULL REFERENCES grille_version,
 code text NOT NULL, libelle text NOT NULL, note_min numeric NOT NULL, note_max numeric NOT NULL,
 coefficient numeric NOT NULL CHECK(coefficient>0), ordre integer NOT NULL, commentaire_requis boolean NOT NULL DEFAULT false,
 CHECK(note_max>note_min), UNIQUE(grille_version_id,code), UNIQUE(id,grille_version_id)
);
CREATE TABLE session_concours (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), campagne_id uuid NOT NULL REFERENCES campagne,
 libelle text NOT NULL, etat text NOT NULL DEFAULT 'preparation' CHECK(etat IN ('preparation','ouverte','cloturee')),
 debute_le date NOT NULL, finit_le date NOT NULL, revision integer NOT NULL DEFAULT 0,
 CHECK(finit_le>=debute_le), UNIQUE(id,campagne_id)
);
CREATE TABLE epreuve (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), session_id uuid NOT NULL REFERENCES session_concours,
 libelle text NOT NULL, type text NOT NULL CHECK(type IN ('ecrit','oral')),
 grille_version_id uuid REFERENCES grille_version, revision integer NOT NULL DEFAULT 0, UNIQUE(id,session_id)
);
CREATE TABLE commission (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), session_id uuid NOT NULL REFERENCES session_concours,
 libelle text NOT NULL, revision integer NOT NULL DEFAULT 0, UNIQUE(session_id,libelle), UNIQUE(id,session_id)
);
CREATE TABLE membre_commission (
 commission_id uuid NOT NULL REFERENCES commission, evaluateur_id uuid NOT NULL REFERENCES compte,
 PRIMARY KEY(commission_id,evaluateur_id)
);
CREATE TABLE creneau (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), session_id uuid NOT NULL, epreuve_id uuid NOT NULL,
 commission_id uuid NOT NULL, lieu text NOT NULL, debut timestamptz NOT NULL, fin timestamptz NOT NULL, revision integer NOT NULL DEFAULT 0,
 CHECK(fin>debut), FOREIGN KEY(epreuve_id,session_id) REFERENCES epreuve(id,session_id),
 FOREIGN KEY(commission_id,session_id) REFERENCES commission(id,session_id), UNIQUE(id,epreuve_id,session_id)
);
CREATE TABLE affectation (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), candidature_id uuid NOT NULL, campagne_id uuid NOT NULL,
 session_id uuid NOT NULL, epreuve_id uuid NOT NULL, creneau_id uuid NOT NULL, revision integer NOT NULL DEFAULT 0,
 FOREIGN KEY(candidature_id,campagne_id) REFERENCES candidature(id,campagne_id),
 FOREIGN KEY(session_id,campagne_id) REFERENCES session_concours(id,campagne_id),
 FOREIGN KEY(epreuve_id,session_id) REFERENCES epreuve(id,session_id),
 FOREIGN KEY(creneau_id,epreuve_id,session_id) REFERENCES creneau(id,epreuve_id,session_id), UNIQUE(candidature_id,epreuve_id)
);
CREATE INDEX ON affectation(session_id);
CREATE TABLE evaluation (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), affectation_id uuid NOT NULL REFERENCES affectation,
 evaluateur_id uuid NOT NULL REFERENCES compte, grille_version_id uuid NOT NULL REFERENCES grille_version,
 etat text NOT NULL DEFAULT 'brouillon' CHECK(etat IN ('brouillon','validee')), revision integer NOT NULL DEFAULT 0,
 actif boolean NOT NULL DEFAULT true, validee_le timestamptz,
 UNIQUE(affectation_id,evaluateur_id), UNIQUE(id,grille_version_id)
);
CREATE INDEX ON evaluation(evaluateur_id,actif);
CREATE TABLE note_critere (
 evaluation_id uuid NOT NULL, critere_id uuid NOT NULL, grille_version_id uuid NOT NULL,
 valeur numeric, commentaire text NOT NULL DEFAULT '', PRIMARY KEY(evaluation_id,critere_id),
 FOREIGN KEY(evaluation_id,grille_version_id) REFERENCES evaluation(id,grille_version_id),
 FOREIGN KEY(critere_id,grille_version_id) REFERENCES critere(id,grille_version_id)
);
CREATE TABLE modele_message (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL, version integer NOT NULL,
 objet text NOT NULL, corps text NOT NULL, publie_le timestamptz, UNIQUE(code,version)
);
CREATE TABLE convocation (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), affectation_id uuid NOT NULL REFERENCES affectation,
 modele_id uuid NOT NULL REFERENCES modele_message, numero integer NOT NULL,
 revision_plan integer NOT NULL, contenu_fige jsonb NOT NULL, generee_le timestamptz NOT NULL DEFAULT now(),
 UNIQUE(affectation_id,numero), UNIQUE(affectation_id,modele_id,revision_plan)
);
ALTER TABLE message_sortant ADD COLUMN convocation_id uuid REFERENCES convocation;
ALTER TABLE message_sortant ADD COLUMN tentatives integer NOT NULL DEFAULT 0;
ALTER TABLE message_sortant ADD COLUMN derniere_tentative timestamptz;
ALTER TABLE message_sortant ADD COLUMN reference_externe text;
CREATE TABLE presence (
 affectation_id uuid PRIMARY KEY REFERENCES affectation, statut text NOT NULL CHECK(statut IN ('present','absent')),
 releve_par uuid NOT NULL REFERENCES compte, releve_le timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE incident (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), affectation_id uuid NOT NULL REFERENCES affectation,
 auteur_id uuid NOT NULL REFERENCES compte, description text NOT NULL, date_action timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE regle_calcul_version (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), session_id uuid NOT NULL REFERENCES session_concours, numero integer NOT NULL,
 etat text NOT NULL DEFAULT 'publie' CHECK(etat IN ('publie','retire')), algorithme_code text NOT NULL,
 nature text NOT NULL CHECK(nature IN ('fictive','officielle')), reference text NOT NULL,
 parametres jsonb NOT NULL, auteur_id uuid NOT NULL REFERENCES compte, publie_le timestamptz NOT NULL DEFAULT now(),
 UNIQUE(session_id,numero)
);
CREATE UNIQUE INDEX ON regle_calcul_version(session_id) WHERE etat='publie';
CREATE TABLE resultat (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), session_id uuid NOT NULL REFERENCES session_concours,
 candidature_id uuid NOT NULL REFERENCES candidature, regle_version_id uuid REFERENCES regle_calcul_version,
 calcule_le timestamptz NOT NULL DEFAULT now(), etat text NOT NULL CHECK(etat IN ('en_attente','calcule')),
 valeurs jsonb, sources jsonb NOT NULL, motifs jsonb NOT NULL DEFAULT '[]',
 empreinte text NOT NULL, UNIQUE(session_id,candidature_id,empreinte)
);
CREATE INDEX ON resultat(session_id,candidature_id,calcule_le DESC);

CREATE FUNCTION proteger_grille() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
 IF OLD.etat<>'brouillon' THEN
  IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Grille publiee immuable'; END IF;
  IF (to_jsonb(NEW)-'etat'-'revision') IS DISTINCT FROM (to_jsonb(OLD)-'etat'-'revision') OR NEW.etat='brouillon' THEN RAISE EXCEPTION 'Grille publiee immuable'; END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
CREATE TRIGGER grille_immuable BEFORE UPDATE OR DELETE ON grille_version FOR EACH ROW EXECUTE FUNCTION proteger_grille();
CREATE FUNCTION proteger_critere() RETURNS trigger LANGUAGE plpgsql AS $$ DECLARE vid uuid; BEGIN
 vid:=CASE WHEN TG_OP='DELETE' THEN OLD.grille_version_id ELSE NEW.grille_version_id END;
 IF EXISTS(SELECT 1 FROM grille_version WHERE id=vid AND etat<>'brouillon') OR (TG_OP='UPDATE' AND EXISTS(SELECT 1 FROM grille_version WHERE id=OLD.grille_version_id AND etat<>'brouillon')) THEN RAISE EXCEPTION 'Criteres publies immuables'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
CREATE TRIGGER critere_immuable BEFORE INSERT OR UPDATE OR DELETE ON critere FOR EACH ROW EXECUTE FUNCTION proteger_critere();
CREATE FUNCTION proteger_note() RETURNS trigger LANGUAGE plpgsql AS $$ DECLARE eid uuid; grid uuid; mini numeric; maxi numeric; BEGIN
 eid:=CASE WHEN TG_OP='DELETE' THEN OLD.evaluation_id ELSE NEW.evaluation_id END;
 IF EXISTS(SELECT 1 FROM evaluation WHERE id=eid AND etat='validee') OR (TG_OP='UPDATE' AND EXISTS(SELECT 1 FROM evaluation WHERE id=OLD.evaluation_id AND etat='validee')) THEN RAISE EXCEPTION 'Evaluation verrouillee'; END IF;
 IF TG_OP<>'DELETE' AND NEW.valeur IS NOT NULL THEN
  SELECT note_min,note_max INTO mini,maxi FROM critere WHERE id=NEW.critere_id;
  IF NEW.valeur<mini OR NEW.valeur>maxi THEN RAISE EXCEPTION 'Note hors bareme'; END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
CREATE TRIGGER note_protegee BEFORE INSERT OR UPDATE OR DELETE ON note_critere FOR EACH ROW EXECUTE FUNCTION proteger_note();
CREATE FUNCTION proteger_evaluation() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
 IF OLD.etat='validee' THEN RAISE EXCEPTION 'Evaluation verrouillee'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 IF NEW.grille_version_id<>OLD.grille_version_id OR NEW.affectation_id<>OLD.affectation_id OR NEW.evaluateur_id<>OLD.evaluateur_id THEN RAISE EXCEPTION 'References evaluation immuables'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER evaluation_protegee BEFORE UPDATE OR DELETE ON evaluation FOR EACH ROW EXECUTE FUNCTION proteger_evaluation();
CREATE TRIGGER convocation_immuable BEFORE UPDATE OR DELETE ON convocation FOR EACH ROW EXECUTE FUNCTION interdire_modification();
CREATE TRIGGER resultat_immuable BEFORE UPDATE OR DELETE ON resultat FOR EACH ROW EXECUTE FUNCTION interdire_modification();
CREATE FUNCTION proteger_regle() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Regle publiee immuable'; END IF;
 IF (to_jsonb(NEW)-'etat') IS DISTINCT FROM (to_jsonb(OLD)-'etat') THEN RAISE EXCEPTION 'Regle publiee immuable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER regle_immuable BEFORE UPDATE OR DELETE ON regle_calcul_version FOR EACH ROW EXECUTE FUNCTION proteger_regle();
