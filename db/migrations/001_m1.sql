-- Better Auth 1.7: identity and sessions. Business accounts reference these UUIDs.
CREATE TABLE "user" (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, email text NOT NULL UNIQUE,
 "emailVerified" boolean NOT NULL DEFAULT false, image text,
 "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE session (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), "userId" uuid NOT NULL REFERENCES "user" ON DELETE CASCADE,
 token text NOT NULL UNIQUE, "expiresAt" timestamptz NOT NULL, "ipAddress" text, "userAgent" text,
 "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON session("userId");
CREATE TABLE account (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), "userId" uuid NOT NULL REFERENCES "user" ON DELETE CASCADE,
 "accountId" text NOT NULL, "providerId" text NOT NULL, "accessToken" text, "refreshToken" text, "idToken" text,
 "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz, scope text, password text,
 "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now(), UNIQUE("providerId","accountId")
);
CREATE INDEX ON account("userId");
CREATE TABLE verification (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), identifier text NOT NULL, value text NOT NULL,
 "expiresAt" timestamptz NOT NULL, "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON verification(identifier);
CREATE TABLE "rateLimit" (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), key text NOT NULL UNIQUE, count integer NOT NULL, "lastRequest" bigint NOT NULL);

CREATE TABLE compte (id uuid PRIMARY KEY REFERENCES "user" ON DELETE CASCADE, actif boolean NOT NULL DEFAULT true);
CREATE TABLE compte_role (compte_id uuid NOT NULL REFERENCES compte, role text NOT NULL CHECK(role IN ('candidat','coordination','evaluateur','admin_fonctionnel','admin_technique')), PRIMARY KEY(compte_id,role));
CREATE TABLE candidat (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), compte_id uuid NOT NULL UNIQUE REFERENCES compte,
 code_candidat text NOT NULL UNIQUE DEFAULT ('EMBA-' || upper(substr(gen_random_uuid()::text,1,8))));
CREATE TABLE campagne (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE, libelle text NOT NULL,
 ouverture timestamptz NOT NULL, cloture timestamptz NOT NULL, CHECK(cloture>ouverture));
CREATE TABLE perimetre_coord (compte_id uuid NOT NULL REFERENCES compte, campagne_id uuid NOT NULL REFERENCES campagne, PRIMARY KEY(compte_id,campagne_id));
CREATE TABLE formulaire_version (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), campagne_id uuid NOT NULL REFERENCES campagne,
 numero integer NOT NULL CHECK(numero>0), etat text NOT NULL CHECK(etat IN ('brouillon','publie','retire')), publie_le timestamptz,
 auteur_id uuid NOT NULL REFERENCES compte, UNIQUE(campagne_id,numero), UNIQUE(id,campagne_id));
CREATE UNIQUE INDEX ON formulaire_version(campagne_id) WHERE etat='publie';
CREATE TABLE question_version (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), formulaire_version_id uuid NOT NULL REFERENCES formulaire_version,
 code text NOT NULL, libelle text NOT NULL, rubrique text NOT NULL, type text NOT NULL CHECK(type IN ('texte','nombre','date','booleen','choix','groupe')),
 obligatoire boolean NOT NULL, ordre integer NOT NULL, options jsonb NOT NULL DEFAULT '{}', UNIQUE(formulaire_version_id,code), UNIQUE(id,formulaire_version_id));
CREATE TABLE categorie_piece_version (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), formulaire_version_id uuid NOT NULL REFERENCES formulaire_version,
 code text NOT NULL, libelle text NOT NULL, obligatoire boolean NOT NULL, formats text[] NOT NULL, max_octets integer NOT NULL CHECK(max_octets BETWEEN 1 AND 5242880),
 UNIQUE(formulaire_version_id,code), UNIQUE(id,formulaire_version_id));
CREATE TABLE candidature (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), candidat_id uuid NOT NULL REFERENCES candidat,
 campagne_id uuid NOT NULL REFERENCES campagne, formulaire_version_id uuid NOT NULL,
 statut text NOT NULL DEFAULT 'brouillon' CHECK(statut IN ('brouillon','soumis','en_verification','incomplet','recevable','non_recevable')),
 cree_le timestamptz NOT NULL DEFAULT now(), depose_le timestamptz, revision integer NOT NULL DEFAULT 0 CHECK(revision>=0),
 UNIQUE(candidat_id,campagne_id), UNIQUE(id,formulaire_version_id),
 FOREIGN KEY(formulaire_version_id,campagne_id) REFERENCES formulaire_version(id,campagne_id));
CREATE INDEX ON candidature(campagne_id,statut,cree_le);
CREATE TABLE reponse (candidature_id uuid NOT NULL, question_version_id uuid NOT NULL, formulaire_version_id uuid NOT NULL,
 valeur jsonb NOT NULL, PRIMARY KEY(candidature_id,question_version_id),
 FOREIGN KEY(candidature_id,formulaire_version_id) REFERENCES candidature(id,formulaire_version_id),
 FOREIGN KEY(question_version_id,formulaire_version_id) REFERENCES question_version(id,formulaire_version_id));
CREATE TABLE piece (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), candidature_id uuid NOT NULL, categorie_version_id uuid NOT NULL,
 formulaire_version_id uuid NOT NULL, objet_cle uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(), nom_original text NOT NULL,
 mime text NOT NULL, octets integer NOT NULL CHECK(octets>0 AND octets<=5242880), contenu bytea NOT NULL,
 depose_le timestamptz NOT NULL DEFAULT now(), remplace_id uuid REFERENCES piece, etat_verification text NOT NULL DEFAULT 'a_verifier' CHECK(etat_verification IN ('a_verifier','conforme','a_remplacer')),
 verifie_par uuid REFERENCES compte, verifie_le timestamptz, commentaire text,
 FOREIGN KEY(candidature_id,formulaire_version_id) REFERENCES candidature(id,formulaire_version_id),
 FOREIGN KEY(categorie_version_id,formulaire_version_id) REFERENCES categorie_piece_version(id,formulaire_version_id));
CREATE INDEX ON piece(candidature_id,categorie_version_id,depose_le);
CREATE TABLE depot (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), candidature_id uuid NOT NULL REFERENCES candidature,
 formulaire_version_id uuid NOT NULL REFERENCES formulaire_version, numero integer NOT NULL, depose_le timestamptz NOT NULL DEFAULT now(),
 instantane jsonb NOT NULL, UNIQUE(candidature_id,numero));
CREATE TABLE historique_statut (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), candidature_id uuid NOT NULL REFERENCES candidature,
 acteur_id uuid NOT NULL REFERENCES compte, ancien text, nouveau text NOT NULL, date_action timestamptz NOT NULL DEFAULT now(), motif text);
CREATE TABLE complement (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), candidature_id uuid NOT NULL REFERENCES candidature,
 auteur_id uuid NOT NULL REFERENCES compte, demande text NOT NULL, cree_le timestamptz NOT NULL DEFAULT now(), echeance timestamptz NOT NULL,
 etat text NOT NULL DEFAULT 'ouvert' CHECK(etat IN ('ouvert','repondu')), reponse_depot_id uuid REFERENCES depot, reponse_texte text);
CREATE UNIQUE INDEX ON complement(candidature_id) WHERE etat='ouvert';
CREATE TABLE idempotence (compte_id uuid NOT NULL REFERENCES compte, operation text NOT NULL, cle text NOT NULL,
 empreinte text NOT NULL, reponse jsonb NOT NULL, PRIMARY KEY(compte_id,operation,cle));
CREATE TABLE audit (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), acteur_id uuid REFERENCES compte, date_action timestamptz NOT NULL DEFAULT now(),
 action text NOT NULL, cible_type text NOT NULL, cible_id uuid NOT NULL);
CREATE TABLE message_sortant (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), destinataire_id uuid NOT NULL REFERENCES compte,
 type text NOT NULL, dedup_cle text NOT NULL UNIQUE, etat text NOT NULL DEFAULT 'a_traiter', cree_le timestamptz NOT NULL DEFAULT now());
CREATE TABLE session_assistee (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), candidature_id uuid NOT NULL UNIQUE REFERENCES candidature,
 question_courante uuid REFERENCES question_version, modifie_le timestamptz NOT NULL DEFAULT now(), expire_le timestamptz NOT NULL DEFAULT now()+interval '24 hours');
CREATE TABLE proposition_assistee (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), session_id uuid NOT NULL REFERENCES session_assistee,
 question_id uuid NOT NULL REFERENCES question_version, valeur jsonb NOT NULL, revision_base integer NOT NULL,
 etat text NOT NULL DEFAULT 'a_confirmer' CHECK(etat IN ('a_confirmer','appliquee','rejetee')), cree_le timestamptz NOT NULL DEFAULT now(), expire_le timestamptz NOT NULL DEFAULT now()+interval '24 hours');
CREATE TABLE source_assistant (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), campagne_id uuid NOT NULL REFERENCES campagne,
 titre text NOT NULL, reference text NOT NULL, version text NOT NULL, contenu text NOT NULL, approuve boolean NOT NULL DEFAULT false,
 publie_le timestamptz, UNIQUE(campagne_id,reference));

-- Published definitions and formal deposits are immutable, including for direct SQL writes.
CREATE FUNCTION proteger_definition() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE vid uuid;
BEGIN
 vid := CASE WHEN TG_OP='DELETE' THEN OLD.formulaire_version_id ELSE NEW.formulaire_version_id END;
 IF EXISTS(SELECT 1 FROM formulaire_version WHERE id=vid AND etat<>'brouillon')
 OR (TG_OP='UPDATE' AND EXISTS(SELECT 1 FROM formulaire_version WHERE id=OLD.formulaire_version_id AND etat<>'brouillon')) THEN
  RAISE EXCEPTION 'Definition publiee immuable';
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
CREATE TRIGGER question_immuable BEFORE INSERT OR UPDATE OR DELETE ON question_version FOR EACH ROW EXECUTE FUNCTION proteger_definition();
CREATE TRIGGER categorie_immuable BEFORE INSERT OR UPDATE OR DELETE ON categorie_piece_version FOR EACH ROW EXECUTE FUNCTION proteger_definition();
CREATE FUNCTION interdire_modification() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'Historique immuable'; END $$;
CREATE TRIGGER depot_immuable BEFORE UPDATE OR DELETE ON depot FOR EACH ROW EXECUTE FUNCTION interdire_modification();
CREATE TRIGGER historique_immuable BEFORE UPDATE OR DELETE ON historique_statut FOR EACH ROW EXECUTE FUNCTION interdire_modification();
CREATE TRIGGER audit_immuable BEFORE UPDATE OR DELETE ON audit FOR EACH ROW EXECUTE FUNCTION interdire_modification();
