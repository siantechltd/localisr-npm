import { AbstractService } from './AbstractService.js'
import { ObjectRecords, ObjectsResponse, TranslationFields } from '../Types/index.js'

/**
 * The records of an `object` type - blog articles, services - in the current
 * language.
 *
 * Kept apart from `keys()` on purpose. UI copy is a few hundred short strings
 * worth fetching in one go and holding, while these are long and there may be
 * thousands of them, so they are fetched when a page actually needs them.
 */
export class ObjectsService extends AbstractService {
  /**
   * One page of every record of a type.
   *
   * Paged because a record holds whole article bodies: a type with two
   * thousand of them is not a response anybody wants in one piece.
   */
  async getAll (type: string, options: { page?: number, perPage?: number } = {}): Promise<ObjectsResponse> {
    const path = `objects/translations/${type}/` + this.language

    const response = await super.request('GET', path, {
      ...(options.page !== undefined ? { page: options.page } : {}),
      ...(options.perPage !== undefined ? { per_page: options.perPage } : {})
    })

    return response.data
  }

  /**
   * The records matching an exact set of handles, in one request.
   *
   * This is the one to reach for when your own backend already knows which
   * records it wants - the latest three, the five most read, one reader's
   * favourites. Localisr caches a record at a time rather than a response at
   * a time, so those three queries share whatever they have in common and the
   * order the handles are given in makes no difference to any of them.
   *
   * One request rather than one per record: the same work server-side, a
   * single round trip, and one call against your rate limit instead of five.
   *
   * Sent as a POST, because the handles belong in a body: fifty of them at
   * uuid length overrun a query string on some gateways, and a handle with a
   * comma in it - an external reference from your own CMS might have one -
   * cannot survive `?records=a,b,c`. The endpoint still answers GET, and
   * neither is cached by uri, so nothing is lost by the verb.
   *
   * @param records each record's slug, uuid or external reference
   */
  async getMany (type: string, records: string[]): Promise<ObjectsResponse> {
    if (records.length === 0) {
      return {
        type,
        language: this.language,
        fields: [],
        translations: {},
        missing: [],
        untranslated: []
      }
    }

    const path = `objects/translations/${type}/` + this.language

    const response = await super.request('POST', path, { records })

    return response.data
  }

  /**
   * One record's fields, or `null` when no record answers to that handle.
   *
   * `{}` is different from `null`: the record is there and nobody has
   * translated it into this language yet.
   *
   * @param record the record's slug, uuid or external reference
   */
  async getOne (type: string, record: string): Promise<TranslationFields | null> {
    const path = `objects/translations/${type}/` + this.language + `/${record}`

    const response = await super.request('GET', path)

    const translations: ObjectRecords = response.data.translations ?? {}

    // Answered under the handle it was asked for, which is read out rather
    // than indexed so a slug and a uuid both land here.
    const [value] = Object.values(translations)

    return value ?? null
  }
}
