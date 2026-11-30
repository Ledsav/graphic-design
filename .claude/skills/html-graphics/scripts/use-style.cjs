#!/usr/bin/env node
/**
 * Copy a style's CSS into a project so its HTML can link it with short local
 * paths, wherever the project lives (inside a clone of graphic-design or in any
 * other folder when the skills are installed as a plugin).
 *
 * Usage: node use-style.cjs <style-id|none> <project-dir>
 *
 * Writes <project-dir>/style/:
 *   fonts.css   the bundled open-licence fonts, with absolute file:// URLs (browser previews;
 *               render.cjs registers these fonts itself)
 *   _base.css   the shared base (skipped with "none")
 *   tokens.css  the style's tokens (skipped with "none")
 *
 * Then link, from <project-dir>/<piece>.html:
 *   <link rel="stylesheet" href="style/fonts.css">
 *   <link rel="stylesheet" href="style/_base.css">
 *   <link rel="stylesheet" href="style/tokens.css">
 *
 * The style's example assets and the shared photos stay in the skill folder: copy
 * what you use into <project-dir>/assets/.
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const SKILL = path.resolve(__dirname, '..');
const STYLES = path.join(SKILL, 'styles');

const [id, projectDir] = process.argv.slice(2);
if (!id || !projectDir || id === '--help' || id === '-h') {
  const ids = fs.readdirSync(STYLES).filter((d) => fs.existsSync(path.join(STYLES, d, 'tokens.css')));
  console.log('Usage: node use-style.cjs <style-id|none> <project-dir>\n\nStyles: ' + ids.join(', '));
  process.exit(id ? 0 : 1);
}

const out = path.resolve(projectDir, 'style');
fs.mkdirSync(out, { recursive: true });

// fonts.css: point every url() at the font files' absolute location.
const fontsSrc = path.join(SKILL, 'assets', 'fonts.css');
const fontsDir = path.dirname(fontsSrc);
const fonts = fs.readFileSync(fontsSrc, 'utf8').replace(/url\("([^"]+)"\)/g, (m, rel) =>
  /^(data:|https?:|file:)/.test(rel) ? m : `url("${pathToFileURL(path.resolve(fontsDir, rel)).href}")`
);
fs.writeFileSync(path.join(out, 'fonts.css'), fonts);
const written = ['fonts.css'];

if (id !== 'none') {
  const dir = path.join(STYLES, id);
  if (!fs.existsSync(path.join(dir, 'tokens.css'))) {
    console.error(`No style "${id}" in ${STYLES}. Run with --help for the list.`);
    process.exit(1);
  }
  fs.copyFileSync(path.join(STYLES, '_base.css'), path.join(out, '_base.css'));
  // tokens.css may import the bundled fonts relative to the skill; point that at the local copy.
  // (Tokens hold no other relative url(): images live in the project's assets/.)
  const tokens = fs.readFileSync(path.join(dir, 'tokens.css'), 'utf8')
    .replace(/@import url\("(?:\.\.\/)+assets\/fonts\.css"\);?/g, '@import url("fonts.css");');
  fs.writeFileSync(path.join(out, 'tokens.css'), tokens);
  written.push('_base.css', 'tokens.css');
}

console.log(`Wrote ${written.map((f) => path.join(out, f)).join(', ')}`);
console.log(`Style folder (spec, example, assets): ${id === 'none' ? STYLES : path.join(STYLES, id)}`);
