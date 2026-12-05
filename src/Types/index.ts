/**
 * Every type a key may have.
 *
 * `string` and `blob` hold text, `file` is delivered separately, `list` holds
 * named items - `weekDays` made of `monday`, `tuesday` and so on - and
 * `object` holds named fields taken from a structure, so one blog article is
 * one key with a title, an excerpt and a body.
 */
export type KeyType = 'string' | 'blob' | 'file' | 'list' | 'object'

/**
 * A `list` key's value for one language: its items by name.
 *
 * The names belong to the key and are shared by every language, so the same
 * `weekDays.monday` resolves in each of them. A name missing from the map is
 * an item nobody has translated yet rather than one that does not exist, and
 * a key with none of its items filled in comes back as `{}`.
 */
export type TranslationItems = Record<string, string>

/**
 * An `object` key's value for one language: its fields by name.
 *
 * A field holds text unless the structure makes it a `list`, in which case it
 * holds that field's own items by name. A field missing from the map is one
 * nobody has translated yet, and a record with nothing in it comes back as
 * `{}`. The names and their order belong to the structure, so every record of
 * a type answers with the same fields in the same order.
 */
export type TranslationFields = Record<string, string | TranslationItems>

/** One key's value for one language. `null` when the language has nothing. */
export type KeyValue = string | TranslationItems | TranslationFields | null

/** What the keys endpoints answer with: each key's label against its value. */
export type KeyTranslations = Record<string, KeyValue>

/**
 * What a structure's field holds.
 *
 * The key types minus `object`: a structure stays flat, which is what keeps
 * `blogArticle.title` unambiguous.
 */
export type StructureFieldKind = 'string' | 'blob' | 'file' | 'list'

/** One named field of a structure. */
export interface StructureField {
  name: string
  label: string
  kind: StructureFieldKind
  /** A `list` field's item names, in order; null for every other kind. */
  items: string[] | null
  is_html: boolean
  is_required: boolean
  /** False when the field holds one value shared by every language. */
  is_translatable: boolean
  position: number
}

/**
 * A reusable shape for `object` keys - "Blog article", "Service".
 *
 * `name` is the handle the objects endpoints address the type by. It is
 * derived from the label rather than typed, so a shape labelled "Services"
 * answers to `services` and not to `service`.
 */
export interface Structure {
  name: string
  label: string
  uuid: string
  extra_info: string | null
  fields: StructureField[]
}

/** The records of one type, under the handle each was asked for. */
export type ObjectRecords = Record<string, TranslationFields>

/** What the object endpoints answer with. */
export interface ObjectsResponse {
  type: string
  language: string
  /**
   * The shape behind these records, so an absent field can be told from an
   * untranslated one - only the translated fields are sent.
   */
  fields: StructureField[]
  translations: ObjectRecords
  /** Handles that matched no record at all. */
  missing: string[]
  /** Records that exist but hold nothing in this language. */
  untranslated: string[]
  total?: number
  page?: number
  per_page?: number
}

/**
 * Narrows a value to a map rather than text.
 *
 * True of a `list` key's items and an `object` key's fields alike: both are
 * objects, and nothing in the value itself says which. Where that matters,
 * the key's `type` is what tells them apart - or reach for `getItems()` and
 * the `objects()` service, which each answer one shape and throw on the other.
 */
export function isTranslationItems (value: KeyValue): value is TranslationItems {
  return typeof value === 'object' && value !== null
}
