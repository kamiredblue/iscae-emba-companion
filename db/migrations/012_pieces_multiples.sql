-- Pièces : plusieurs fichiers par catégorie et retrait d’un fichier joint
-- (extension proposée, à valider par l’ISCAE).

-- Une catégorie « multiple » accepte plusieurs fichiers (par exemple plusieurs
-- attestations de travail) : un nouveau fichier s’ajoute au lieu de remplacer le
-- précédent. Les versions déjà publiées gardent un seul fichier par catégorie.
ALTER TABLE categorie_piece_version ADD COLUMN multiple boolean NOT NULL DEFAULT false;

-- Un fichier joint par erreur peut être retiré tant que le dossier est modifiable.
-- Le fichier reste en base pour l’historique : seule sa date de retrait est posée,
-- une seule fois.
ALTER TABLE piece ADD COLUMN retire_le timestamptz;
CREATE OR REPLACE FUNCTION proteger_piece() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Piece historique immuable'; END IF;
 IF NEW.id<>OLD.id OR NEW.candidature_id<>OLD.candidature_id OR NEW.categorie_version_id<>OLD.categorie_version_id
  OR NEW.formulaire_version_id<>OLD.formulaire_version_id OR NEW.objet_cle<>OLD.objet_cle OR NEW.nom_original<>OLD.nom_original
  OR NEW.mime<>OLD.mime OR NEW.octets<>OLD.octets OR NEW.contenu<>OLD.contenu OR NEW.depose_le<>OLD.depose_le
  OR NEW.remplace_id IS DISTINCT FROM OLD.remplace_id
  OR (OLD.retire_le IS NOT NULL AND NEW.retire_le IS DISTINCT FROM OLD.retire_le) THEN
  RAISE EXCEPTION 'Piece historique immuable';
 END IF;
 RETURN NEW;
END $$;
