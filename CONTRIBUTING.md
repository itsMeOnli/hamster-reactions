# Contributing to hamster-reactions

Thanks for adding a hamster! This guide keeps the library consistent and the review cheap,
so good PRs get merged fast.

## TL;DR

1. Draw (or own) an original hamster reaction image.
2. Drop it into `images/<emotion>/your_file_name.png`.
3. Open a PR using the template, check the boxes, done. **Don't** touch `thumbs/` or
   `manifest.json` — CI regenerates those.

## The originality & rights rule (read this)

This is a **community-original-art** library. By submitting, you attest that:

- The image is **your own original work** (or you hold the rights to license it), and
- You license it to the public under **CC BY-SA 4.0** (you keep your copyright).

Do **not** submit:

- @almarts27's actual drawings, or direct edits/traces of them.
- Other people's art you don't have rights to.
- Anything you pulled off the web without knowing its rights.

The format was originated by [@almarts27](https://www.instagram.com/almarts27/) — we credit
them as originator (see [NOTICE.md](NOTICE.md)). Your contribution should be inspired-by,
not a copy-of.

We use a **DCO sign-off** to record this. Add `-s` to your commit:

```bash
git commit -s -m "Add teary hamster (sad)"
```

This appends `Signed-off-by: Your Name <you@example.com>`, certifying the
[Developer Certificate of Origin](https://developercertificate.org/) and your originality
attestation.

## Image requirements (hard rules — CI checks these)

| Rule | Requirement |
|------|-------------|
| Format | `.png` only |
| Background | **Transparent** (real alpha channel) |
| Subject | A **single** hamster subject |
| Resolution | **≥ 512px** on the shorter side |
| Filename | `snake_case`, lowercase, `.png` (e.g. `teary_hamster.png`) |
| Folder | Exactly one emotion folder per image (see taxonomy) |
| Uniqueness | No duplicates / near-duplicates (CI flags via perceptual hash) |
| Filename case | Must not collide case-insensitively with an existing file |

## Emotion taxonomy

Drop your image into the folder that best matches the expression:

```
happy        sad        angry       shocked
smug         love       deadpan     sleepy
eating       scared     laughing    frowning
```

(`smug` = raised-brow, `love` = heart-eyes, `deadpan` = blank stare, `sad` includes crying.)

### Character variants

Community-drawn **character variants** (the hamster as Pikmin, Joker, Cowboy, etc.) are in
scope. Put them under:

```
images/characters/<character_or_emotion>.png
```

Same rules apply, and the same originality attestation: it must be **your** drawing in the
hamster style, not an edit of someone else's art.

## Style guidance

We're not precious about pixel-matching the original look — any clean, cute hamster
reaction is welcome. Aim for: clear single subject, readable at thumbnail size, transparent
background, expressive. If it reads instantly as "the hamster feeling X," it's a good fit.

## Credit

Add yourself to [CREDITS.md](CREDITS.md) in the same PR (or CI/maintainers will), and set
your handle so it lands in the manifest's `credit` field. This is how attribution flows
downstream under CC BY-SA.

## What happens after you open the PR

1. **`validate.yml`** checks format, dimensions, transparency, naming, and near-duplicates.
2. A maintainer reviews (mostly a glance, since CI did the heavy lifting).
3. On merge, **`release.yml`** regenerates `thumbs/` + `manifest.json` and commits them.
4. Periodically we tag a release (`v2`, `v3`, …) so the extension can pin an immutable CDN ref.

Questions? Open an issue. Happy hamstering. 🐹
