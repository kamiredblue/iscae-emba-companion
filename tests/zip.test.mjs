import { test } from "node:test";
import assert from "node:assert/strict";
import { inflateRawSync } from "node:zlib";
import { safeName, uniqueName, zipBuffer } from "../src/server/zip.ts";

/** Lecture minimale du répertoire central pour vérifier l’archive produite. */
function readZip(buf) {
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  assert.ok(end >= 0, "fin de répertoire central absente");
  const count = buf.readUInt16LE(end + 10);
  let p = buf.readUInt32LE(end + 16);
  const files = {};
  for (let i = 0; i < count; i++) {
    assert.equal(buf.readUInt32LE(p), 0x02014b50);
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nameLen).toString("utf8");
    const lNameLen = buf.readUInt16LE(local + 26);
    const data = buf.subarray(local + 30 + lNameLen, local + 30 + lNameLen + size);
    files[name] = method === 8 ? inflateRawSync(data) : data;
    p += 46 + nameLen;
  }
  return files;
}

test("archive ZIP lisible, noms UTF-8, compression selon le type", async () => {
  const pdf = Buffer.from("%PDF-1.4 contenu fictif");
  const text = Buffer.from("Bonjour « Salma » ".repeat(200));
  const zip = await zipBuffer([
    { name: "Session 2026-2027/Salma El Amrani/CV.pdf", data: pdf },
    { name: "Session 2026-2027/Salma El Amrani/résumé.txt", data: text },
  ]);
  const files = readZip(zip);
  assert.deepEqual(Object.keys(files).sort(), [
    "Session 2026-2027/Salma El Amrani/CV.pdf",
    "Session 2026-2027/Salma El Amrani/résumé.txt",
  ]);
  assert.deepEqual(files["Session 2026-2027/Salma El Amrani/CV.pdf"], pdf);
  assert.deepEqual(files["Session 2026-2027/Salma El Amrani/résumé.txt"], text);
  assert.ok(zip.length < text.length, "le texte est compressé");
});

test("archive vide valide", async () => {
  const files = readZip(await zipBuffer([]));
  assert.deepEqual(files, {});
});

test("noms sûrs et uniques", () => {
  assert.equal(safeName("../../etc/passwd"), "etc passwd");
  assert.equal(safeName("  "), "fichier");
  assert.equal(safeName('CV: "final"?.pdf'), "CV final .pdf");
  const used = new Set();
  assert.equal(uniqueName(used, "CV.pdf"), "CV.pdf");
  assert.equal(uniqueName(used, "cv.pdf"), "cv (2).pdf");
  assert.equal(uniqueName(used, "CV.pdf"), "CV (3).pdf");
});
