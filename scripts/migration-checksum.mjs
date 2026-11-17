import { createHash } from "node:crypto";
const hash = (text) => createHash("sha256").update(text).digest("hex");
const lf = (sql) => sql.replace(/\r\n/g, "\n");
export function migrationChecksum(sql) {
  return hash(lf(sql));
}
export function matchesMigration(sql, stored) {
  const normalized = lf(sql);
  // Preserve old checksums recorded on either platform; only line endings vary.
  return (
    stored === hash(normalized) ||
    stored === hash(normalized.replace(/\n/g, "\r\n"))
  );
}
