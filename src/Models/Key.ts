import { KeyType } from '../Types/index.js'

/**
 * A key, as it is created through the API.
 *
 * `items` only means anything to a `list` key: it is the ordered names of the
 * items the key is made of, shared by every language. Values are not set here
 * - they are per language, and go through `saveTranslation`.
 */
export class Key {
  private uuid: string = ''
  private label: string = ''
  private info: string = ''
  private type: KeyType = 'string'
  private items: string[] = []

  getUuid (): string {
    return this.uuid
  }

  setUuid (uuid: string): this {
    this.uuid = uuid
    return this
  }

  getLabel (): string {
    return this.label
  }

  setLabel (label: string): this {
    this.label = label
    return this
  }

  getInfo (): string {
    return this.info
  }

  setInfo (info: string): this {
    this.info = info
    return this
  }

  getType (): KeyType {
    return this.type
  }

  setType (type: KeyType): this {
    this.type = type
    return this
  }

  getItems (): string[] {
    return this.items
  }

  /** Replaces the item names, in the order they should read. */
  setItems (items: string[]): this {
    this.items = items
    return this
  }

  /** Appends one item name, ignoring a name the key already has. */
  addItem (name: string): this {
    if (!this.items.includes(name)) {
      this.items.push(name)
    }

    return this
  }
}
