-- Paramètres réglables par l’administrateur (ex. : affichage du mode démonstration).
CREATE TABLE parametre (
 cle text PRIMARY KEY,
 valeur jsonb NOT NULL,
 modifie_le timestamptz NOT NULL DEFAULT now(),
 modifie_par uuid REFERENCES compte
);

-- Photo de profil facultative, une par compte, servie uniquement après contrôle d’accès.
CREATE TABLE photo_profil (
 compte_id uuid PRIMARY KEY REFERENCES compte ON DELETE CASCADE,
 mime text NOT NULL CHECK (mime IN ('image/png', 'image/jpeg', 'image/webp')),
 octets integer NOT NULL CHECK (octets > 0 AND octets <= 2097152),
 contenu bytea NOT NULL,
 modifie_le timestamptz NOT NULL DEFAULT now()
);
