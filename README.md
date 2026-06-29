# 🐹 hamster-reactions

An open, community-curated library of **hamster reaction images**, keyed by emotion and
served free over a CDN. It's the asset repo behind the **Hamster Picker** Raycast
extension, which lets you search and copy hamster reactions by feeling.

The format was originated by Instagram artist **[@almarts27](https://www.instagram.com/almarts27/)**
("art by alma"), who drew the original pear-shaped hamster with its range of expressions.
This repo does **not** host @almarts27's original drawings. It hosts **original,
community-contributed art** in that style — see [NOTICE.md](NOTICE.md) for the full
provenance and attribution story.

## What's in here

```
images/<emotion>/<name>.png      # full-size art, contributed via PR
thumbs/<emotion>/<name>.png      # 320px palette-compressed thumbnails (generated — don't hand-edit)
manifest.json                    # generated index the extension reads
scripts/build-deploy.js          # regenerates thumbs + manifest
```

## Using the images (CDN)

Every image is served free via [jsDelivr](https://www.jsdelivr.com/) straight from GitHub:

```
https://cdn.jsdelivr.net/gh/itsMeOnli/hamster-reactions@main/images/<emotion>/<name>.png
https://cdn.jsdelivr.net/gh/itsMeOnli/hamster-reactions@main/thumbs/<emotion>/<name>.png
```

`@main` is convenient but cached for ~12 h. For instant, immutable serving, pin a tagged
release instead (e.g. `@v1`). The Hamster Picker extension defaults to the jsDelivr URL so
it works with zero configuration, and exposes a base-URL preference if you want to point it
at a fork or a specific tag.

> Replace `itsMeOnli` above with your GitHub username/org if you fork this repo.

## Manifest schema

`manifest.json` is an array of entries:

```json
{
  "id": "sad/teary_hamster.png",
  "name": "Teary Hamster",
  "category": "Sad",
  "filename": "teary_hamster.png",
  "slug": "sad",
  "thumbUrl": "https://cdn.jsdelivr.net/gh/itsMeOnli/hamster-reactions@main/thumbs/sad/teary_hamster.png",
  "fullUrl": "https://cdn.jsdelivr.net/gh/itsMeOnli/hamster-reactions@main/images/sad/teary_hamster.png",
  "credit": "contributor-handle",
  "license": "CC-BY-SA-4.0",
  "sourcePageUrl": ""
}
```

## Building locally

Requires Node 18+.

```bash
npm install
npm run build          # regenerate thumbs/ and manifest.json
HAMSTER_BASE_URL="https://cdn.jsdelivr.net/gh/itsMeOnli/hamster-reactions@v1" npm run build
```

The build is idempotent: it skips thumbnails that already exist (`RESUME`) and refuses
exact-case-collision filenames, since macOS is case-insensitive but GitHub/jsDelivr are not.

## Contributing

We'd love your hamsters. Read **[CONTRIBUTING.md](CONTRIBUTING.md)** first — it covers the
image rules (PNG, transparent background, single subject, ≥512px, `snake_case`), the
emotion taxonomy, and the originality attestation every submission needs. You keep your
copyright; contributions are licensed **CC BY-SA 4.0**.

## Licensing at a glance

- **Code** (build script, CI, tooling): [MIT](LICENSE).
- **Images** (everything under `images/` and `thumbs/`): [CC BY-SA 4.0](LICENSE-IMAGES) —
  attribution + share-alike. Contributors are credited in [CREDITS.md](CREDITS.md) and
  per-image in the manifest.

See [NOTICE.md](NOTICE.md) for attribution to @almarts27 and the takedown contact.
