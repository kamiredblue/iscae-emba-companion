import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  migrationChecksum,
  matchesMigration,
} from "../scripts/migration-checksum.mjs";
test("Windows checkout line endings keep an applied migration valid", () => {
  const lf = "CREATE TABLE exemple (id integer);\n-- commentaire\n";
  const crlf = lf.replaceAll("\n", "\r\n");
  const legacy = createHash("sha256").update(crlf).digest("hex");
  assert.equal(migrationChecksum(lf), migrationChecksum(crlf));
  assert.ok(matchesMigration(crlf, migrationChecksum(lf)));
  assert.ok(matchesMigration(lf, legacy));
  assert.equal(matchesMigration(lf.replace("integer", "text"), legacy), false);
  assert.equal(
    matchesMigration(lf + "DROP TABLE exemple;\n", migrationChecksum(lf)),
    false,
  );
});
