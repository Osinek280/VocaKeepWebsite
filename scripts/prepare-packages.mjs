import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { format } from "prettier";

// Usage: node scripts/prepare-packages.mjs <directory containing catalog.json>
const source = process.argv[2];
if (!source) throw new Error("Podaj katalog źródłowy pakietów.");
const destination = resolve("public/packages/v1");
let previousCatalog;
try {
  previousCatalog = JSON.parse(
    await readFile(resolve(destination, "catalog.json"), "utf8"),
  );
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const catalog = JSON.parse(
  await readFile(resolve(source, "catalog.json"), "utf8"),
);
if ((catalog.schemaVersion ?? 1) !== 1 || !Array.isArray(catalog.packages)) {
  throw new Error("Nieobsługiwany format katalogu.");
}
const ids = new Set();
for (const meta of catalog.packages) {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(
      meta.id,
    ) ||
    ids.has(meta.id)
  )
    throw new Error("Nieprawidłowy lub powtórzony UUID pakietu.");
  ids.add(meta.id);
  meta.revision ??= 1;
  if (!Number.isSafeInteger(meta.revision) || meta.revision < 1) {
    throw new Error("Nieprawidłowa wersja pakietu.");
  }
  const previousMeta = previousCatalog?.packages.find(
    (item) => item.id === meta.id,
  );
  if (previousMeta && meta.revision < previousMeta.revision) {
    throw new Error(`Wersja pakietu nie może maleć: ${meta.id}`);
  }
  if (
    previousMeta?.revision === meta.revision &&
    !isDeepStrictEqual(previousMeta, meta)
  ) {
    throw new Error(`Zwiększ revision dla zmienionych metadanych ${meta.id}.`);
  }
  const text = await readFile(resolve(source, `${meta.id}.json`), "utf8");
  const content = JSON.parse(text);
  if (
    content.packageId !== meta.id ||
    content.sourceLanguage !== meta.sourceLanguage ||
    JSON.stringify(content.translationLanguages) !==
      JSON.stringify(meta.translationLanguages) ||
    content.entries.length !== meta.entriesCount
  )
    throw new Error(`Treść nie odpowiada metadanym: ${meta.id}`);
  const target = resolve(destination, meta.id, `${meta.revision}.json`);
  // Never replace a published revision with different content.
  try {
    const previous = await readFile(target, "utf8");
    if (!isDeepStrictEqual(JSON.parse(previous), content)) {
      throw new Error(`Zwiększ revision dla zmienionego pakietu ${meta.id}.`);
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, await format(text, { parser: "json" }));
}
catalog.schemaVersion = 1;
await writeFile(
  resolve(destination, "catalog.json"),
  await format(JSON.stringify(catalog), { parser: "json" }),
);
console.log(
  `Przygotowano ${catalog.packages.length} pakietów w ${destination}`,
);
