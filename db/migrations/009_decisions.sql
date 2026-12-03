-- Décision après le concours : admis ou non retenu (jamais automatique, aucune note
-- dans les courriers). Les décisions déjà enregistrées sont des admissions.
-- Extension proposée, à valider par l’ISCAE (L1 §12, L2 §15).
ALTER TABLE admission ADD COLUMN decision text NOT NULL DEFAULT 'admis'
  CHECK (decision IN ('admis', 'non_admis'));
