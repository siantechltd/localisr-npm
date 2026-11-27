/**
 * Every type a key may have.
 *
 * `string` and `blob` hold text, `file` is delivered separately, and `list`
 * holds named items - `weekDays` made of `monday`, `tuesday` and so on.
 */
export type KeyType = 'string' | 'blob' | 'file' | 'list'

/**
 * A `list` key's value for one language: its items by name.
 *
 * The names belong to the key and are shared by every language, so the same
 * `weekDays.monday` resolves in each of them. A name missing from the map is
 * an item nobody has translated yet rather than one that does not exist, and
 * a key with none of its items filled in comes back as `{}`.
 */
export type TranslationItems = Record<string, string>

/** One key's value for one language. `null` when the language has nothing. */
export type KeyValue = string | TranslationItems | null

/** What the keys endpoints answer with: each key's label against its value. */
export type KeyTranslations = Record<string, KeyValue>

/**
 * Narrows a value to a list key's items.
 *
 * Worth reaching for whenever a project mixes list keys with the rest, since
 * one `getAll()` then holds both shapes.
 */
export function isTranslationItems (value: KeyValue): value is TranslationItems {
  return typeof value === 'object' && value !== null
}
