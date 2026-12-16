import assert from "node:assert/strict";
import test from "node:test";
import { COULEURS, MODELES_PAR_DEFAUT, withDefaults } from "../src/lib/modeles.ts";

test("couleurs : seulement l’or et le bleu nuit de l’ISCAE", () => {
  assert.deepEqual(Object.keys(COULEURS), ["or"]);
});

test("convocation : tout se modifie, sauf les couleurs", () => {
  const saved = withDefaults("convocation_oral", {
    titre: "Convocation officielle",
    introduction: "Texte du haut modifié.",
    contact: "Texte du bas modifié.",
    mailObjet: "Objet modifié",
    documents: ["Autre document"],
    consignes: [],
    accueilMinutes: 45,
    qr: false,
    logo: false,
    police: "grande",
    // Ignorée : la couleur reste celle de l’ISCAE.
    couleur: "bleu",
  });
  assert.equal(saved.titre, "Convocation officielle");
  assert.equal(saved.introduction, "Texte du haut modifié.");
  assert.equal(saved.contact, "Texte du bas modifié.");
  assert.equal(saved.mailObjet, "Objet modifié");
  assert.deepEqual(saved.documents, ["Autre document"]);
  assert.deepEqual(saved.consignes, []);
  assert.equal(saved.accueilMinutes, 45);
  assert.equal(saved.qr, false);
  assert.equal(saved.logo, false);
  assert.equal(saved.police, "grande");
  assert.equal(saved.couleur, "or");
  // Un réglage absent garde la valeur par défaut.
  assert.equal(saved.alignement, MODELES_PAR_DEFAUT.convocation_oral.alignement);
});

test("lettre d’acceptation : texte et mise en page modifiables, pas la couleur", () => {
  const saved = withDefaults("lettre_acceptation", {
    corps: "Corps modifié.",
    police: "grande",
    couleur: "bordeaux",
  });
  assert.equal(saved.corps, "Corps modifié.");
  assert.equal(saved.police, "grande");
  assert.equal(saved.couleur, "or");
});
