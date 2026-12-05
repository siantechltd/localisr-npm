import { AbstractService } from './AbstractService.js'
import { Structure } from '../Types/index.js'

/**
 * The shapes this project's `object` keys are built from, read-only.
 *
 * Worth a call before writing records. A handle that resolves to nothing and
 * a type that simply has no records yet both answer `type not found` on the
 * objects endpoints, and only this says which of the two you are looking at -
 * and what the right handle would have been.
 *
 * Structures are not language scoped, so `setLanguage()` makes no difference
 * here.
 *
 * Creating and changing a structure is done in the Localisr app, not from a
 * client: a shape is shared by every record pointing at it, so renaming a
 * field carries copy across all of them and removing one takes it out of
 * reach everywhere.
 */
export class StructuresService extends AbstractService {
  /**
   * Every structure in the project, with its fields.
   *
   * `name` is the handle the objects endpoints address a type by, and it is
   * derived from the label rather than typed - a shape labelled "Services"
   * answers to `services`, not `service`.
   */
  async getAll (): Promise<Structure[]> {
    const response = await super.request('GET', 'structures')

    return response.data.structures ?? []
  }

  /**
   * One structure by handle or uuid, or `null` when the project has none
   * answering to it.
   *
   * `null` rather than a throw, because "no such type" is the answer to a
   * question worth asking, not a failure.
   *
   * @param type the structure's handle or uuid
   */
  async getOne (type: string): Promise<Structure | null> {
    try {
      const response = await super.request('GET', `structures/${type}`)

      return response.data.structure ?? null
    } catch (error: unknown) {
      const status = (error as { response?: { status?: number } })?.response?.status

      if (status === 404) {
        return null
      }

      throw error
    }
  }
}
