# Excerpt from a private repository (file: src/build.py, lines 1-40). Shown read-only for portfolio purposes.
"""Build جُمُوع:  python3 src/build.py   (needs esbuild: `npm i -g esbuild`, or set ESBUILD=/path/to/esbuild)

  public/index.html       production page: core app only, minified (no add-on code inside)
  server/addons.gen.mjs   add-on code (and pages like the tenant reply page), minified, served by the Worker only
                          to offices whose plan includes it / with a valid link
  dist/dev/               readable test build: core + every add-on embedded and enabled (not committed)

Only public/ is published as files. src/ and server/ are never served to browsers.

Add-on files (addons/<id>.js) are function bodies that get the core's names from K and
`return { exports }`. The build adds `const { …names used… } = K;` in front of each.
"""
import base64, hashlib, json, os, pathlib, re, shutil, subprocess, sys

B = pathlib.Path(__file__).resolve().parent      # src/
REPO = B.parent
DEV = REPO / 'dist' / 'dev'
ESBUILD = os.environ.get('ESBUILD') or shutil.which('esbuild') or '/opt/npm-tools/node_modules/.bin/esbuild'

css = (B / 'styles.css').read_text(encoding='utf-8')
core = (B / 'app-core.js').read_text(encoding='utf-8') + '\n' + (B / 'app-ui.js').read_text(encoding='utf-8')
assert '</script' not in core.lower()

DECL = re.compile(r'^(?:const|let|var|function|async function|class)\s+([A-Za-z_$][\w$]*)', re.M)
IDENT = re.compile(r'[A-Za-z_$][\w$]*')

core_names = sorted(set(DECL.findall(core)))
k_obj = 'Addons.K = {\n' + ',\n'.join(f'  get {n}() {{ return {n}; }}' for n in core_names) + '\n};'
assert core.count('/*__K__*/') == 1
core = core.replace('/*__K__*/', '/* Everything the core declares, for the add-ons (getters keep live values). */\n' + k_obj)

# Add-ons: addons/features.json (order = load order, `requires` = add-ons whose exports may be used directly).
# Their names and descriptions go to the server only, never into the published page.
FEATURES = json.loads((B / 'addons' / 'features.json').read_text(encoding='utf-8'))
for f in FEATURES:
    f.setdefault('requires', []); f['ownerOnly'] = bool(f.get('ownerOnly'))

exports = {}
wrapped = {}
for f in FEATURES:
