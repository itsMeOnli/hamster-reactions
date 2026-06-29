#!/usr/bin/env node
/**
 * build-deploy.js — hamster-reactions
 *
 * Ported from the Wojak Picker build pipeline. Walks images/<emotion>/*.png,
 * generates 320px palette-compressed thumbnails into thumbs/<emotion>/, and writes
 * a CDN-pointed manifest.json the Hamster Picker extension reads.
 *
 * Features:
 *   - 320px thumbnails via sharp, PNG palette-quantized (big win for flat line art)
 *   - RESUME: skips thumbnails that already exist (set REBUILD=1 to force)
 *   - exact-case dedupe: refuses case-insensitive filename collisions
 *     (macOS is case-insensitive; GitHub + jsDelivr are not)
 *   - per-image credit pulled from credits.json (path -> handle), if present
 *
 * Usage:
 *   npm run build
 *   HAMSTER_BASE_URL="https://cdn.jsdelivr.net/gh/itsMeOnli/hamster-reactions@v1" npm run build
 *   REBUILD=1 npm run build      # ignore RESUME, regenerate every thumbnail
 */

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

// ----------------------------------------------------------------------------
// Config
// ----------------------------------------------------------------------------
const ROOT = path.resolve(__dirname, "..");
const IMAGES_DIR = path.join(ROOT, "images");
const THUMBS_DIR = path.join(ROOT, "thumbs");
const MANIFEST_PATH = path.join(ROOT, "manifest.json");
const CREDITS_PATH = path.join(ROOT, "credits.json"); // optional: { "sad/teary_hamster.png": "handle" }

const THUMB_SIZE = 320;
const PNG_QUALITY = 90; // sharp palette quantization quality
const ART_LICENSE = "CC-BY-SA-4.0";

const BASE_URL = (
  process.env.HAMSTER_BASE_URL ||
  "https://cdn.jsdelivr.net/gh/itsMeOnli/hamster-reactions@main"
).replace(/\/+$/, "");

const RESUME = process.env.REBUILD !== "1";

// ----------------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------------
function titleCase(slugLike) {
  return slugLike
    .replace(/\.png$/i, "")
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function loadCredits() {
  try {
    return JSON.parse(fs.readFileSync(CREDITS_PATH, "utf8"));
  } catch {
    return {};
  }
}

function listEmotionDirs() {
  if (!fs.existsSync(IMAGES_DIR)) {
    console.error(`No images/ directory at ${IMAGES_DIR}`);
    process.exit(1);
  }
  return fs
    .readdirSync(IMAGES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

function listPngs(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && /\.png$/i.test(d.name))
    .map((d) => d.name)
    .sort();
}

// ----------------------------------------------------------------------------
// Build
// ----------------------------------------------------------------------------
async function main() {
  const credits = loadCredits();
  const manifest = [];
  const seenLower = new Map(); // lowercased "slug/filename" -> original, for case-collision check
  const namingErrors = [];

  let generated = 0;
  let skipped = 0;

  for (const slug of listEmotionDirs()) {
    const srcDir = path.join(IMAGES_DIR, slug);
    const outDir = path.join(THUMBS_DIR, slug);
    fs.mkdirSync(outDir, { recursive: true });

    for (const filename of listPngs(srcDir)) {
      const rel = `${slug}/${filename}`;
      const relLower = rel.toLowerCase();

      // Naming convention: snake_case lowercase .png
      if (!/^[a-z0-9]+(_[a-z0-9]+)*\.png$/.test(filename)) {
        namingErrors.push(
          `Bad filename (must be snake_case lowercase .png): ${rel}`
        );
      }

      // Exact-case dedupe / case-insensitive collision guard
      if (seenLower.has(relLower)) {
        namingErrors.push(
          `Case-insensitive collision: "${rel}" vs "${seenLower.get(relLower)}"`
        );
        continue;
      }
      seenLower.set(relLower, rel);

      const srcPath = path.join(srcDir, filename);
      const outPath = path.join(outDir, filename);

      if (RESUME && fs.existsSync(outPath)) {
        skipped++;
      } else {
        await sharp(srcPath)
          .resize(THUMB_SIZE, THUMB_SIZE, {
            fit: "inside",
            withoutEnlargement: true,
          })
          .png({ palette: true, quality: PNG_QUALITY, effort: 8 })
          .toFile(outPath);
        generated++;
        console.log(`thumb  ${rel}`);
      }

      manifest.push({
        id: rel,
        name: titleCase(filename),
        category: titleCase(slug),
        filename,
        slug,
        thumbUrl: `${BASE_URL}/thumbs/${rel}`,
        fullUrl: `${BASE_URL}/images/${rel}`,
        credit: credits[rel] || "",
        license: ART_LICENSE,
        sourcePageUrl: "",
      });
    }
  }

  if (namingErrors.length) {
    console.error("\nBuild failed — naming/dedupe errors:");
    for (const e of namingErrors) console.error(`  - ${e}`);
    process.exit(1);
  }

  manifest.sort((a, b) => a.id.localeCompare(b.id));
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");

  console.log(
    `\nDone. ${manifest.length} images | ${generated} thumbs generated, ${skipped} skipped (RESUME).`
  );
  console.log(`Base URL: ${BASE_URL}`);
  console.log(`Manifest: ${path.relative(ROOT, MANIFEST_PATH)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
