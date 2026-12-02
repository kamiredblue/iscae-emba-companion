-- Modèle de convocation v2 : texte d'introduction du PDF Executive MBA.
-- Texte provisoire, à faire approuver par l'ISCAE. Les convocations déjà émises gardent leur contenu figé.
INSERT INTO modele_message(code, version, objet, corps, publie_le)
VALUES (
  'convocation',
  2,
  'Convocation au concours d''entrée — Executive MBA',
  'Nous avons le plaisir de vous informer que votre dossier de candidature à l''Executive MBA du Groupe ISCAE a été déclaré recevable. Vous êtes convoqué(e) à l''épreuve du concours d''entrée décrite ci-dessous. Nous vous remercions de vous présenter muni(e) des documents demandés et de respecter les consignes indiquées.',
  now()
)
ON CONFLICT (code, version) DO NOTHING;
