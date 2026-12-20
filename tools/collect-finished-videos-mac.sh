#!/bin/bash
# Run this ON THE MAC. It gathers the finished videos into one folder so they can be added to this export.
#
#   bash collect-finished-videos-mac.sh                 copy the videos into ~/Desktop/flowreel-finished-videos
#   bash collect-finished-videos-mac.sh --upload REPO   also attach them to a GitHub release of REPO
#                                                       (needs the GitHub command line tool "gh", signed in)
#
# It only copies. It never moves or deletes anything.
set -euo pipefail
OUT="$HOME/Desktop/flowreel-finished-videos"
REPO=""
if [ "${1:-}" = "--upload" ]; then REPO="${2:?give the repository, for example yourname/flowreel-export}"; fi
mkdir -p "$OUT"
NAMES='PlanetNormal_*|Claude_Duet_*|HeyClicky_*|Jensen_TimeMachine*|Ledgerly_*|Rosaville_*'
count=0
# Places the render scripts put finished videos: ~/Movies/<video name>/ and the folder shared with the Linux machine.
for dir in "$HOME/Movies" "$HOME/Desktop" "$HOME/Documents" "$HOME/Downloads"; do
  [ -d "$dir" ] || continue
  while IFS= read -r -d '' f; do
    base="$(basename "$f")"
    if [ ! -e "$OUT/$base" ]; then cp -n "$f" "$OUT/$base"; echo "copied  $f"; count=$((count+1)); fi
  done < <(find "$dir" -maxdepth 4 -type f \( -name '*.mp4' -o -name '*.mov' -o -name '*.wav' \) 2>/dev/null \
            | grep -E "/(${NAMES//\*/[^/]*})\.(mp4|mov|wav)$" | tr '\n' '\0')
done
echo
echo "$count new file(s) copied to $OUT"
ls -lh "$OUT" || true
if [ -n "$REPO" ]; then
  command -v gh >/dev/null 2>&1 || { echo "gh is not installed: https://cli.github.com"; exit 1; }
  gh release view finished-videos --repo "$REPO" >/dev/null 2>&1 || \
    gh release create finished-videos --repo "$REPO" --title "Finished videos" --notes "Rendered films, collected from the Mac."
  gh release upload finished-videos "$OUT"/* --repo "$REPO" --clobber
  echo "Uploaded to https://github.com/$REPO/releases/tag/finished-videos"
fi
