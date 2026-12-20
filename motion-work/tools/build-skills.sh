#!/bin/bash
# Checks both skills, installs finished copies for every folder on this computer, and packs each as one .skill file.
#   bash tools/build-skills.sh            check, install, pack
# Work on the sources here (flowreel/, flowreel-brief/) and run this again; never edit the installed copies.
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION="$(node -p 'require("./flowreel/package.json").version')"
DEST="$HOME/.claude/skills"; OUT="$PWD/dist"; KEEP="$HOME/.claude/skills/.trash"
for s in flowreel flowreel-brief; do node tools/skill-lint.mjs "$s"; done
node tools/handoff-test.mjs
mkdir -p "$OUT" "$DEST" "$KEEP"
for s in flowreel flowreel-brief; do
  stage="$(mktemp -d)"
  # left out: installed packages, the unused glass program, finished renders
  tar -C . --exclude node_modules --exclude 'flowreel/glass' --exclude 'out' --exclude .DS_Store -cf - "$s" | tar -C "$stage" -xf -
  printf '%s\n' "$VERSION" > "$stage/$s/VERSION"
  rm -f "$OUT/$s.skill"; (cd "$stage" && python3 -I -c 'import sys,zipfile,pathlib
s=sys.argv[1]
with zipfile.ZipFile(sys.argv[2],"w",zipfile.ZIP_DEFLATED) as z:
    for p in sorted(pathlib.Path(s).rglob("*")):
        if p.is_file(): z.write(p,p.as_posix())' "$s" "$OUT/$s.skill")
  if [ -f "$stage/$s/package.json" ]; then (cd "$stage/$s" && npm ci --silent --no-audit --no-fund); fi
  # the version that was there goes to .trash, so nothing is lost
  if [ -L "$DEST/$s" ]; then rm "$DEST/$s"; elif [ -e "$DEST/$s" ]; then mv "$DEST/$s" "$KEEP/$s-$(date +%Y%m%d-%H%M%S)"; fi
  chmod 755 "$stage/$s"; mv "$stage/$s" "$DEST/$s"; rmdir "$stage"
  echo "$s $VERSION installed in $DEST/$s, packed as $OUT/$s.skill ($(du -k "$OUT/$s.skill" | cut -f1) KB)"
done
