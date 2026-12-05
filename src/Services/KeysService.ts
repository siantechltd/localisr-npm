import { AbstractService } from './AbstractService.js'
import { Key } from '../Models/Key.js'
import { isTranslationItems, KeyTranslations, TranslationFields, TranslationItems } from '../Types/index.js'

export class KeysServices extends AbstractService {
  /**
   * Every key in the project, translated into the current language.
   *
   * A `list` key's value is an object of its items rather than a string, so a
   * project that mixes the two answers with both shapes in one map. Reach for
   * `isTranslationItems()` to tell them apart, or `getItems()` when you know
   * which key you are after.
   *
   * Returns a batch of 500 keys.
   */
  async getAll (): Promise<KeyTranslations> {
    const path = 'keys/translations/' + this.language

    const response = await super.request('GET', path)

    return response.data.translations
  }

  /**
   * One key, translated into the current language, under its own label.
   *
   * @param key the key's slug or uuid
   */
  async getOne (key: string): Promise<KeyTranslations> {
    const path = 'keys/translations/' + this.language + `/${key}`

    const response = await super.request('GET', path)

    return response.data.translations
  }

  /**
   * The items of a `list` key, by name, in the order the key holds them.
   *
   * `{}` when the language has none of them yet, which is a key waiting to be
   * translated rather than an error. Asking for a key that holds text throws,
   * because a caller expecting items would otherwise read an empty list and
   * carry on as though there were nothing to translate.
   *
   * @param key the key's slug or uuid
   */
  async getItems (key: string): Promise<TranslationItems> {
    const translations = await this.getOne(key)

    // Answered under the key's own label, which is the camel-cased form of
    // what was asked for, so the value is read out rather than indexed.
    const [value] = Object.values(translations)

    if (value === undefined || value === null) {
      return {}
    }

    if (!isTranslationItems(value)) {
      throw new Error(`'${key}' is not a list key: its translation is text, not items.`)
    }

    return value
  }

  /**
   * Creates a key.
   *
   * A `list` key can be given its item names here, or left empty and have
   * them created by the first translation that mentions them. An `object` key
   * needs the structure it takes its fields from, which has to exist already.
   */
  async createOne (key: Key) {
    const path = 'keys'

    const params = {
      label: key.getLabel(),
      info: key.getInfo(),
      type: key.getType(),
      items: key.getItems(),
      structure: key.getStructure()
    }

    const response = await super.request('POST', path, params)

    return response.data.key
  }

  /**
   * Writes one key's translation in the current language.
   *
   * Pass a string for a key that holds text, the items by name for a `list`
   * key, or the fields by name for an `object` key. Either map is merged over
   * what the key already holds: an item or field it does not mention keeps
   * what it had, so correcting one of them cannot empty the rest for
   * everyone. A field sent empty is cleared, which is how one is emptied on
   * purpose.
   *
   * Renaming and removing items is done in the Localisr app, which knows what
   * each name used to be and can carry the other languages across with it. An
   * object key's field names are not writable here at all: they belong to its
   * structure, which every record of that type shares.
   *
   * @param key the key's slug or uuid
   */
  async saveTranslation (key: string, translation: string | TranslationItems | TranslationFields) {
    return await this.writeTranslation('POST', key, translation)
  }

  /**
   * The same write, as a PATCH. Identical in effect to `saveTranslation`.
   *
   * @param key the key's slug or uuid
   */
  async updateTranslation (key: string, translation: string | TranslationItems | TranslationFields) {
    return await this.writeTranslation('PATCH', key, translation)
  }

  private async writeTranslation (method: string, key: string, translation: string | TranslationItems | TranslationFields) {
    const path = 'keys/translations/' + this.language + `/${key}`

    const response = await super.request(method, path, { translation })

    return response.data
  }
}
