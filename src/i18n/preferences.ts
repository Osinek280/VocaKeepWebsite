type PreferenceStorage = Pick<Storage, "getItem" | "setItem">;

/** Keep both copies in sync, but allow either storage to be unavailable/read-only. */
export function saveLanguagePreference(
  language: string,
  providers: ReadonlyArray<() => PreferenceStorage>,
  now = Date.now(),
) {
  const stores: PreferenceStorage[] = [];
  let updatedAt = now;
  for (const getStorage of providers) {
    try {
      const storage = getStorage();
      stores.push(storage);
      const previous = JSON.parse(
        storage.getItem("vocakeep-language") || "null",
      );
      if (
        Number.isSafeInteger(previous?.updatedAt) &&
        previous.updatedAt < Number.MAX_SAFE_INTEGER
      )
        updatedAt = Math.max(updatedAt, previous.updatedAt + 1);
    } catch {
      // Old preferences were plain language codes; they are still readable.
    }
  }
  const value = JSON.stringify({ language, updatedAt });
  let stored = false;
  for (const storage of stores) {
    try {
      storage.setItem("vocakeep-language", value);
      stored = storage.getItem("vocakeep-language") === value || stored;
    } catch {
      // The other storage may still accept the new choice.
    }
  }
  return stored;
}
