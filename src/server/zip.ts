/**
 * Écriture d’archives ZIP en flux (sans dépendance) : chaque fichier est ajouté
 * l’un après l’autre, sans charger toute l’archive en mémoire.
 * Les PDF et images sont stockés tels quels (déjà compressés), le reste est
 * compressé (deflate). Noms de fichiers en UTF-8.
 */
import { crc32, deflateRawSync } from "node:zlib";

export type ZipEntry = { name: string; data: Buffer; date?: Date };

const STORED = /\.(pdf|jpe?g|png|gif|webp|zip|docx|xlsx|pptx)$/i;
/** Limite des archives sans ZIP64 (4 Go). */
const LIMIT = 0xffffffff - 64 * 1024 * 1024;

function dosTime(d: Date) {
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
  const date = (Math.max(1980, d.getFullYear()) - 1980) << 9 | ((d.getMonth() + 1) << 5) | d.getDate();
  return { time, date };
}

/** Nom de fichier sûr dans une archive : pas de chemin absolu ni de « .. ». */
export function safeName(part: string) {
  const clean = part
    .normalize("NFC")
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[.\s]+|[.\s]+$/g, "")
    .slice(0, 120);
  return clean || "fichier";
}

/** Rend `name` unique dans `used` en ajoutant « (2) », « (3) »… avant l’extension. */
export function uniqueName(used: Set<string>, name: string) {
  let candidate = name,
    n = 2;
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name,
    ext = dot > 0 ? name.slice(dot) : "";
  while (used.has(candidate.toLowerCase())) candidate = `${base} (${n++})${ext}`;
  used.add(candidate.toLowerCase());
  return candidate;
}

function entryParts(entry: ZipEntry, offset: number) {
  const name = Buffer.from(entry.name, "utf8");
  const store = STORED.test(entry.name);
  const body = store ? entry.data : deflateRawSync(entry.data);
  const crc = crc32(entry.data) >>> 0;
  const { time, date } = dosTime(entry.date ?? new Date());
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4); // version
  local.writeUInt16LE(0x0800, 6); // noms en UTF-8
  local.writeUInt16LE(store ? 0 : 8, 8);
  local.writeUInt16LE(time, 10);
  local.writeUInt16LE(date, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(body.length, 18);
  local.writeUInt32LE(entry.data.length, 22);
  local.writeUInt16LE(name.length, 26);
  const header = Buffer.alloc(46);
  header.writeUInt32LE(0x02014b50, 0);
  header.writeUInt16LE(0x031e, 4); // créé sous Unix, version 3.0
  header.writeUInt16LE(20, 6);
  header.writeUInt16LE(0x0800, 8);
  header.writeUInt16LE(store ? 0 : 8, 10);
  header.writeUInt16LE(time, 12);
  header.writeUInt16LE(date, 14);
  header.writeUInt32LE(crc, 16);
  header.writeUInt32LE(body.length, 20);
  header.writeUInt32LE(entry.data.length, 24);
  header.writeUInt16LE(name.length, 28);
  header.writeUInt32LE((0o100644 << 16) >>> 0, 38); // fichier ordinaire, rw-r--r--
  header.writeUInt32LE(offset, 42);
  return { data: Buffer.concat([local, name, body]), central: Buffer.concat([header, name]) };
}

const TOO_BIG: ZipEntry = {
  name: "LISEZ-MOI - archive incomplete.txt",
  data: Buffer.from(
    "L’archive a atteint la taille maximale (4 Go) : tous les fichiers n’y sont pas.\nTéléchargez les dossiers un par un depuis l’espace « Documents ».\n",
    "utf8",
  ),
};

/**
 * Archive en flux : les fichiers sont lus un par un, au rythme du
 * téléchargement (un seul fichier en mémoire à la fois).
 */
export function zipStream(entries: AsyncIterable<ZipEntry>) {
  const it = entries[Symbol.asyncIterator]();
  const central: Buffer[] = [];
  let offset = 0,
    count = 0,
    finished = false;
  const send = (controller: ReadableStreamDefaultController<Uint8Array>, b: Buffer) => {
    controller.enqueue(new Uint8Array(b.buffer, b.byteOffset, b.byteLength));
    offset += b.length;
  };
  const finish = (controller: ReadableStreamDefaultController<Uint8Array>) => {
    finished = true;
    const start = offset;
    for (const b of central) send(controller, b);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(Math.min(count, 0xffff), 8);
    end.writeUInt16LE(Math.min(count, 0xffff), 10);
    end.writeUInt32LE(offset - start, 12);
    end.writeUInt32LE(start, 16);
    send(controller, end);
    controller.close();
  };
  return new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        if (finished) return;
        try {
          const next = await it.next();
          if (next.done) return finish(controller);
          const part = entryParts(next.value, offset);
          if (offset + part.data.length > LIMIT) {
            await it.return?.();
            const note = entryParts(TOO_BIG, offset);
            central.push(note.central);
            send(controller, note.data);
            count++;
            return finish(controller);
          }
          central.push(part.central);
          send(controller, part.data);
          count++;
        } catch (e) {
          finished = true;
          controller.error(e);
        }
      },
      async cancel() {
        finished = true;
        await it.return?.();
      },
    },
    { highWaterMark: 1 },
  );
}

/** Archive complète en mémoire (petits volumes, tests). */
export async function zipBuffer(entries: ZipEntry[]) {
  const stream = zipStream(
    (async function* () {
      yield* entries;
    })(),
  );
  return Buffer.from(await new Response(stream).arrayBuffer());
}

/** Réponse HTTP de téléchargement d’une archive. */
export function zipResponse(stream: ReadableStream<Uint8Array>, filename: string) {
  return new Response(stream, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition":
        `attachment; filename="archive.zip"; filename*=UTF-8''` +
        encodeURIComponent(filename).replace(/'/g, "%27"),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
