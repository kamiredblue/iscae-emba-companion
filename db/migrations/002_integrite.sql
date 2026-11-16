CREATE FUNCTION proteger_version() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF OLD.etat<>'brouillon' THEN
  IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Version publiee immuable'; END IF;
  IF NEW.id<>OLD.id OR NEW.campagne_id<>OLD.campagne_id OR NEW.numero<>OLD.numero
    OR NEW.auteur_id<>OLD.auteur_id OR NEW.publie_le IS DISTINCT FROM OLD.publie_le OR NEW.etat='brouillon' THEN
   RAISE EXCEPTION 'Version publiee immuable';
  END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
CREATE TRIGGER version_immuable BEFORE UPDATE OR DELETE ON formulaire_version FOR EACH ROW EXECUTE FUNCTION proteger_version();
CREATE FUNCTION proteger_piece() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Piece historique immuable'; END IF;
 IF NEW.id<>OLD.id OR NEW.candidature_id<>OLD.candidature_id OR NEW.categorie_version_id<>OLD.categorie_version_id
  OR NEW.formulaire_version_id<>OLD.formulaire_version_id OR NEW.objet_cle<>OLD.objet_cle OR NEW.nom_original<>OLD.nom_original
  OR NEW.mime<>OLD.mime OR NEW.octets<>OLD.octets OR NEW.contenu<>OLD.contenu OR NEW.depose_le<>OLD.depose_le
  OR NEW.remplace_id IS DISTINCT FROM OLD.remplace_id THEN RAISE EXCEPTION 'Piece historique immuable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER piece_immuable BEFORE UPDATE OR DELETE ON piece FOR EACH ROW EXECUTE FUNCTION proteger_piece();
