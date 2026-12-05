<h1 align="center">
   <b>
        <a href="https://localisr.com">
        <img src="https://localisr.com/images/localisr.png" height="50" alt="Localisr - Manage language translations at the click of a button" /></a><br />
    </b>
</h1>

<p align="center">Localisr exists to make a developer's life a bit easier when developing multi-language websites and apps.
</p>

<p align="center">
    <a href="https://localisr.com/"><b>Website</b></a> •
    <a href="https://web.localisr.com/register"><b>Create account</b></a>
</p>

[![npm version](https://img.shields.io/npm/v/localisr.svg?style=flat-square)](https://www.npmjs.org/package/localisr)
[![install size](https://packagephobia.now.sh/badge?p=localisr)](https://packagephobia.now.sh/result?p=localisr)
[![npm downloads](https://img.shields.io/npm/dm/localisr.svg?style=flat-square)](http://npm-stat.com/charts.html?package=localisr)

## Installing

Requires Node 18 or newer.

Using npm:

```bash
$ npm install localisr
```

Using yarn:

```bash
$ yarn add localisr
```

Once the package is installed, you can import the library using `import` or `require` approach:

```js
import {LocalisrClient} from 'localisr'
```
or

```js
const {LocalisrClient} = require('localisr')
```

## Getting started

Every call goes through a client holding your two tokens, and the language you
want back. `setLanguage()` returns the client, so it chains:

```js
import {LocalisrClient} from 'localisr'

const localisr = new LocalisrClient(
    <LOCALISR_ACCESS_TOKEN>,
    <LOCALISR_PROJECT_KEY>
);

const translations = await localisr
    .setLanguage('ro')
    .keys()
    .getAll()
    .catch((error) => {
        console.log(error.response)
    });
```

A language your project does not have falls back to its default language, so a
missing locale answers with copy rather than with an error.

### Pointing at another server

The client talks to the hosted API unless told otherwise. A third argument
points it at a local or staging instance, which is what you want while
testing against your own stack:

```js
const localisr = new LocalisrClient(authToken, projectToken, 'http://localhost:8002/v1/');
```

The trailing slash is optional. `DEFAULT_SERVER_URL` is exported if you need
to fall back to it conditionally.

## Keys

A key is one piece of copy, under a label your code asks for. Its type decides
the shape of what comes back:

| Type     | Holds                                        | A translation reads as        |
|----------|----------------------------------------------|-------------------------------|
| `string` | a short piece of text                        | `"Welcome"`                   |
| `blob`   | long text or an article, HTML included       | `"<p>Welcome</p>"`            |
| `file`   | a document delivered separately              | not read through this client  |
| `list`   | named items under one key                    | `{"monday": "Monday"}`        |
| `object` | named fields taken from a structure          | `{"title": "Hello", ...}`     |

### Reading every key

```js
const translations = await localisr.setLanguage('ro').keys().getAll();

// {
//   welcomeTitle: 'Bun venit',
//   weekDays: { monday: 'Luni', tuesday: 'Marți' },
//   oldKey: null
// }
```

Returns a batch of 500 keys. `null` is a key the language has nothing for yet.

`object` records are **not** in here. They carry whole article bodies and a
project may hold thousands, which would turn one held response into a
download — they are fetched a page or a handful at a time through
[`objects()`](#object-keys) instead.

### Reading one key

```js
const translations = await localisr.setLanguage('ro').keys().getOne('welcomeTitle');

// { welcomeTitle: 'Bun venit' }
```

The key is answered under its own label, which is the camel-cased form of the
name it was created with — ask for `week-days` and the answer comes back under
`weekDays`. Either the label or the key's uuid can be passed in.

## List keys

A `list` key holds named items under one label: `weekDays` made of `monday`,
`tuesday` and so on. The item names belong to the key and are shared by every
language, so `weekDays.monday` resolves in each of them; only the values
differ.

```js
// en -> { monday: 'Monday',  tuesday: 'Tuesday' }
// ro -> { monday: 'Luni',    tuesday: 'Marți'   }
```

### Reading a list

`getItems()` answers with the items directly, in the order the key holds them:

```js
const days = await localisr.setLanguage('ro').keys().getItems('weekDays');

// { monday: 'Luni', tuesday: 'Marți' }

days.monday // 'Luni'
```

Two things worth knowing:

- A language with none of the items translated yet answers with `{}`. That is a
  key waiting for a translator, not an error.
- An item nobody has translated is left out of the map rather than coming back
  empty, so `Object.keys(days).length` against the key's item count is that
  language's progress.

Asking `getItems()` for a key that holds text throws, rather than answering
with an empty list that would read as "nothing to translate".

### Telling the two shapes apart

A project that mixes list keys with the rest answers `getAll()` with both
shapes in one map. `isTranslationItems()` narrows a value, and carries the
types with it in TypeScript.

Inside `getAll()` the two are all there is, since object records are served
elsewhere, so a map is always a list key's items. Elsewhere the guard tells a
map from text and no more: an object key's fields are a map too, and nothing
in the value itself says which it is. Where that matters, the key's type does.

```js
import {isTranslationItems, LocalisrClient} from 'localisr'

const translations = await localisr.setLanguage('ro').keys().getAll();

for (const [label, value] of Object.entries(translations)) {
    if (isTranslationItems(value)) {
        console.log(label, 'has', Object.keys(value).length, 'items');
    } else {
        console.log(label, 'reads', value);
    }
}
```

### Writing a list

```js
await localisr
    .setLanguage('ro')
    .keys()
    .saveTranslation('weekDays', {monday: 'Luni', tuesday: 'Marți'});
```

The items you send are **merged** over what the key already holds. An item you
leave out keeps its name and every language's value, so correcting one item
cannot empty the rest of the list for everyone:

```js
// weekDays in ro is { monday: 'Luni', tuesday: 'Marți' }

await localisr.setLanguage('ro').keys().saveTranslation('weekDays', {monday: 'Lun'});

// weekDays in ro is now { monday: 'Lun', tuesday: 'Marți' }
```

An item name the key has not seen before is appended to it, in every language.

**Renaming and removing items is done in the Localisr app**, not here. Both
change the key rather than one language, and the app knows what each name used
to be, so it can carry the other languages' copy across with it. A name sent
here is only ever read as "this item, or a new one".

`updateTranslation()` is the same write, for when a PATCH reads better in your
code.

### Creating a key

```js
import {Key, LocalisrClient} from 'localisr'

const key = new Key()
    .setLabel('Week days')
    .setType('list')
    .setInfo('Shown in the date picker')
    .addItem('monday')
    .addItem('tuesday');

const created = await localisr.keys().createOne(key);
```

The items can also be left out and created by the first translation that
mentions them:

```js
const key = new Key().setLabel('Week days').setType('list');

await localisr.keys().createOne(key);
await localisr.setLanguage('en').keys().saveTranslation('weekDays', {monday: 'Monday'});
```

`setItems()` replaces the whole list; `addItem()` appends one and ignores a
name the key already has.

## Object keys

An `object` key is one record of a shape: a blog article with a title, an
excerpt, keywords and a body; a service with just a title and a description.
The shape is a **structure**, defined once in the Localisr app, and every
record of that type shares it — so a field added to the shape reaches all of
them at once, and no record can quietly drift out of shape.

```js
// blogArticle / ro
// {
//   title:    'Salut, lume',
//   excerpt:  'Primul articol',
//   keywords: { seo: 'localizare', social: 'traduceri' },
//   body:     '<p>…</p>'
// }
```

A field holds text unless the structure makes it a `list`, in which case it
holds that field's own items by name — the one place a nested object turns up.

### Finding a type's handle

The objects endpoints address a type by its **handle**, which is derived from
the structure's label rather than typed — a shape labelled "Services" answers
to `services`, not `service`. So start here when a call comes back
`type not found`:

```js
const structures = await localisr.structures().getAll();

// [
//   {
//     name: 'blogArticle',
//     label: 'Blog article',
//     uuid: 'structure_…',
//     fields: [ { name: 'title', kind: 'string', is_required: true, … }, … ]
//   }
// ]
```

Or check one directly:

```js
const shape = await localisr.structures().getOne('service');

if (shape === null) {
    // this project has no type answering to 'service'
}
```

`null` rather than a throw: a handle that resolves to nothing and a type with
no records yet both answer `type not found` on the objects endpoints, and this
is what tells them apart.

Structures are not language scoped, so `setLanguage()` makes no difference to
either call. They are also **read-only here** — see
[Creating a record](#creating-a-record) for why creating and changing a shape
stays in the app.

### Reading a page of a type

```js
const {translations, fields, total} = await localisr
    .setLanguage('ro')
    .objects()
    .getAll('blogArticle', {page: 1, perPage: 25});
```

### Reading an exact set

```js
const {translations, missing, untranslated} = await localisr
    .setLanguage('ro')
    .objects()
    .getMany('blogArticle', ['cms-184', 'cms-185', 'cms-186']);
```

Sent as a `POST`, with the handles as a JSON array. They belong in a body
once there are a few: fifty at uuid length overrun a query string on some
gateways, and a handle containing a comma — an external reference from your
own CMS might — cannot survive `?records=a,b,c`. The endpoint answers `GET`
with `?records=` too, and neither form is cached by URL, so the verb costs
nothing either way.

This is the one to reach for when your own backend already knows which records
it wants — the latest three, the five most read, one reader's favourites.
Those sets differ on every request while their members overlap heavily, and
Localisr caches a record at a time rather than a response at a time, so all
three queries share whatever they have in common. The order the handles arrive
in changes nothing.

One request rather than one per record: the same work server-side, a single
round trip, and one call against your rate limit instead of five.

`missing` is a handle that matched no record. `untranslated` is a record that
exists with nothing in this language yet. Both are worth reading — without
them a deleted article and an untranslated one look identical.

### Reading one record

```js
const article = await localisr
    .setLanguage('ro')
    .objects()
    .getOne('blogArticle', 'cms-184');
```

`null` when no record answers to that handle; `{}` when the record is there
and this language has nothing for it yet.

A handle is the record's label, its uuid, or the external reference it was
given — usually the id it already has in your own CMS.

### Telling an absent field from an untranslated one

Only the translated fields are sent, so `fields` carries the shape alongside
them:

```js
const {fields, translations} = await localisr.setLanguage('ro').objects().getAll('blogArticle');

// fields -> [
//   { name: 'title',    kind: 'string', is_required: true,  is_translatable: true },
//   { name: 'slug',     kind: 'string', is_required: false, is_translatable: false },
//   ...
// ]
```

Without it, a field nobody has written yet and a field the structure no longer
has would both read as absent.

### Writing a record

```js
await localisr
    .setLanguage('ro')
    .keys()
    .saveTranslation('helloWorld', {title: 'Salut, lume', excerpt: 'Primul articol'});
```

Merged over what the record already holds, as a list key's items are: a field
left out keeps what it had, and a field sent empty is cleared. That is the
only way to tell the two apart, so send the fields you mean.

A field the structure marks as holding **one value for every language** — a
slug, an external id — is writable only in the project's default language.
Sent from any other it is ignored, rather than forking the single value it has.

Field names are never writable here. They belong to the structure, and every
record of the type shares them.

### Creating a record

```js
import {Key, LocalisrClient} from 'localisr'

const key = new Key()
    .setLabel('Hello world')
    .setType('object')
    .setStructure('blogArticle')
    .setInfo('First post');

await localisr.keys().createOne(key);
```

The structure has to exist already, named here by its handle or its uuid.
**Creating and changing a structure is done in the Localisr app**, not from
here: a shape is shared by every record pointing at it, so renaming a field
carries copy across all of them and removing one takes it out of reach
everywhere. That is not a thing to do by accident from a deploy script.

## Groups

The translations of every key in one group, which is how a page or a component
usually asks for its copy:

```js
const {translations} = await localisr
    .setLanguage('ro')
    .groups()
    .getTranslations('user-login');

// [ { emailLabel: 'E-mail' }, { weekDays: { monday: 'Luni' } } ]
```

Note the shape: this endpoint answers with one object per key rather than one
object holding every key, so reach for `Object.assign({}, ...translations)` if
you want it flat. List keys inside a group read the same way as anywhere else:
their value is the items by name.

## Entities

An entity is a named object with several fields translated together — a product
with a title, a description and a price, say. Where a list key holds one flat
set of named items, an entity holds whatever shape you give it.

```js
import {Entity, EntityTranslation, LocalisrClient} from 'localisr'

// every entity in the project, translated
const entities = await localisr.setLanguage('ro').entities().getAll();

// one entity, with its translations in every language
const entity = await localisr.entities().getOne('productDetails');

// one entity in the current language
const translation = await localisr.setLanguage('ro').entities().getOneTranslation('productDetails');

// create one
const created = await localisr.entities().createOne(
    new Entity().setName('Product details').setInfo('Shown on the product page')
);

// write its translation
await localisr.setLanguage('ro').entities().saveTranslation(
    new Entity().setUuid(created.uuid),
    new EntityTranslation().setBody({title: 'Produs', description: 'Un produs bun'})
);
```

## Documents

```js
// every document's details
const documents = await localisr.documents().getAll();

// one document, translated
const document = await localisr.setLanguage('ro').documents().getOne('terms-and-conditions');
```

## Project languages

```js
const languages = await localisr.projects().getLanguages();
```

## Errors

Calls reject with an axios error, so the server's own answer is on
`error.response`:

```js
const translations = await localisr.keys().getAll().catch((error) => {
    console.log(error.response.status, error.response.data);
    return {};
});
```

A write that the API refuses — an item name holding a dot, a nested object
where a value belongs, text sent to a list key — answers `422` with the reason
in `error.response.data.error`.

## What's new

### 1.2.0

- **Object keys.** A new `objects()` service — `getAll()`, `getMany()` and
  `getOne()` — for records of a shape: blog articles, services, anything with
  named fields. `getMany()` takes a set of handles in one request, which is
  what a backend asking for "the latest three" wants, and sends them as a
  `POST` body so a long set and a handle containing a comma both survive the
  trip. Every object endpoint answers `GET` and `POST` alike.
- **`setStructure()` on the `Key` model**, so an object key can be created
  with the shape it takes its fields from. Structures themselves are defined
  in the app.
- **`saveTranslation()` accepts a field map**, merged over the record the same
  way a list key's items are.
- **`getAll()` no longer includes object records.** They carry whole article
  bodies and a project may hold thousands; holding that in one response was
  never going to work. Nothing else about `getAll()` changed.
- `isTranslationItems()`'s docs now say what it actually does: it tells a map
  from text, not a list key from an object key. Inside `getAll()` the two are
  the only shapes, so nothing there changes.
- **A `structures()` service** — `getAll()` and `getOne()`, read-only — so a
  client can find out what a type is called and what it holds before writing
  to it. A handle that resolves to nothing used to be indistinguishable from
  a type with no records yet.
- **The server URL is configurable.** `new LocalisrClient(auth, project, url)`
  takes a third argument, so the client can be pointed at a local or staging
  instance. It was hardcoded to the hosted API with no way around it, which
  made testing against your own backend impossible.
- New types: `TranslationFields`, `StructureField`, `StructureFieldKind`,
  `ObjectRecords`, `ObjectsResponse`; `DEFAULT_SERVER_URL` is exported.

### 1.1.0

- **List keys.** `getItems()`, `isTranslationItems()`, the `Key` model, and
  `keys().createOne()` / `saveTranslation()` / `updateTranslation()`. A list
  key's translation reads as its items by name, and `getAll()` can now answer
  with both shapes in one map.
- **Fixed: `import ... from 'localisr'` on Node ESM.** The published ESM build
  carried relative imports without their file extension, so loading the package
  as an ES module threw `ERR_MODULE_NOT_FOUND`. CommonJS was unaffected.
- **Fixed: the build.** `tsconfig.json` paired `module: ES2022` with
  `moduleResolution: Node16`, which TypeScript refuses, so `npm run build`
  failed on a current TypeScript. The build no longer needs `sudo` either.
- **TypeScript types are now published** through the package's `exports` map,
  so editors and `tsc` find them under modern module resolution.
- **axios** moved to `^1.21.1`. The floor was `^1.11.0`, which allowed
  installs inside the range affected by
  [CVE-2026-40175](https://github.com/axios/axios/security/advisories/GHSA-fvcv-3m26-pcqx)
  (fixed in 1.15.0) and CVE-2026-44489 (fixed in 1.16.0) — a lockfile pinning
  1.11.x would have kept them.
- The lint setup moved to `typescript-eslint` on ESLint 10, replacing
  `eslint-config-standard-with-typescript`, which upstream deprecated.

## Security

Found a vulnerability? See [SECURITY.md](SECURITY.md).

## License

MIT
