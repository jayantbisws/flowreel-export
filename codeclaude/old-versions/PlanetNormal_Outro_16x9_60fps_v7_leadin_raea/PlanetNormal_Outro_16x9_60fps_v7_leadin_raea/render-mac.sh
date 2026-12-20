#!/bin/bash
# Renders the reel on an Apple Silicon Mac with raea, then moves the video to the shared folder.
#
#   bash render-mac.sh                     full quality, 1080x1920
#   bash render-mac.sh --draft             half size, quick look at the motion
#   bash render-mac.sh --shared DIR        where the finished video goes
#
# Without --shared, the video goes to the folder that holds this one. Unpack this package inside the
# shared folder and that is the shared folder.
# Any other option is passed on to the renderer, for example: --workers 4, --quality high, --from 7 --to 9
set -euo pipefail
cd "$(dirname "$0")"
HERE="$PWD"
FILM="examples/pn_outro6/film.js"
NAME="PlanetNormal_Outro_16x9_60fps_v7_leadin"

SHARED="${SHARED:-$(dirname "$HERE")}"
TAG=""
ARGS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --shared) [ $# -ge 2 ] || { echo "--shared needs a folder"; exit 2; }; SHARED="$2"; shift 2 ;;
    --draft) TAG="_draft"; ARGS+=("--draft"); shift ;;
    *) ARGS+=("$1"); shift ;;
  esac
done

if [ ! -d "$SHARED" ] || [ ! -w "$SHARED" ]; then
  echo "Can't write to the shared folder: $SHARED"
  echo "Give the right one:  bash render-mac.sh --shared \"/path/to/shared folder\""
  exit 1
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# ---- 1. raea ----
export PATH="$PATH:$HOME/.local/bin:$HOME/.raea/bin"
if ! command -v raea >/dev/null 2>&1; then
  echo "raea is not installed. Install it, then run this script again:"
  echo "  curl -fsSL https://raea.io/install | sh"
  exit 1
fi
RAEA="$(command -v raea)"
echo "1/4  raea: $("$RAEA" --version 2>/dev/null | head -n 1)"
# two black frames through the same pipe the film will use
if ! head -c 1843200 /dev/zero | "$RAEA" media encode --size 640x360 --fps 30 --quality draft -o "$TMP/test.mp4" >"$TMP/test.log" 2>&1 || [ ! -s "$TMP/test.mp4" ]; then
  echo "This raea can't take frames from a pipe (raea media encode). It said:"
  cat "$TMP/test.log"
  echo "Update raea and try again:  curl -fsSL https://raea.io/install | sh"
  exit 1
fi

# ---- 2. Node and the drawing library, kept inside this folder ----
node_ok() { command -v "$1" >/dev/null 2>&1 && [ "$("$1" -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -ge 20 ] && [ "$("$1" -p 'process.arch')" = "$(uname -m | sed 's/x86_64/x64/;s/aarch64/arm64/')" ]; }
NODE=node
if ! node_ok node; then
  NODE="$HERE/.tools/node/bin/node"
  if ! node_ok "$NODE"; then
    [ "$(uname -s)/$(uname -m)" = "Darwin/arm64" ] || { echo "Install Node 20 or newer first."; exit 1; }
    echo "2/4  Node 20+ not found: downloading it from nodejs.org into .tools (nothing is installed system-wide)"
    BASE="https://nodejs.org/dist/latest-v24.x"
    curl -fsSL "$BASE/SHASUMS256.txt" -o "$TMP/sums"
    LINE="$(grep 'darwin-arm64.tar.gz$' "$TMP/sums")"
    FILE="${LINE##* }"
    curl -fL --progress-bar "$BASE/$FILE" -o "$TMP/$FILE"
    (cd "$TMP" && echo "$LINE" | shasum -a 256 -c - >/dev/null) || { echo "The Node download is damaged. Run the script again."; exit 1; }
    rm -rf .tools/node && mkdir -p .tools/node
    tar -xzf "$TMP/$FILE" -C .tools/node --strip-components 1
  fi
fi
NODE="$(command -v "$NODE")"
export PATH="$(dirname "$NODE"):$PATH"
echo "2/4  Node: $("$NODE" --version)"
if ! "$NODE" -e 'for (const d of Object.keys(require("./package.json").dependencies)) require(d)' >/dev/null 2>&1; then
  echo "     getting the drawing libraries (first run only)"
  npm install --omit=dev --no-audit --no-fund --loglevel=error
fi

# ---- 3. draw the film and encode it with raea ----
# a film may need work done before it is drawn (for example cut-outs of filmed people); it brings its own prepare.sh
PREP="$(dirname "$FILM")/prepare.sh"
if [ -f "$PREP" ] && [ -z "${FLOWREEL_SKIP_PREPARE:-}" ]; then echo "3/4  Preparing"; bash "$PREP" "$HERE"; fi
mkdir -p out
OUT="out/${NAME}${TAG}.mp4"
echo "3/4  Rendering"
AWAKE=()
command -v caffeinate >/dev/null 2>&1 && AWAKE=(caffeinate -i)
${AWAKE[@]+"${AWAKE[@]}"} "$NODE" engine/render-raea.mjs "$FILM" --raea "$RAEA" --out "$OUT" ${ARGS[@]+"${ARGS[@]}"}
"$RAEA" media probe "$OUT" || true

# ---- 4. hand over ----
DEST="$SHARED/$(basename "$OUT")"
mv -f "$OUT" "$DEST.moving"
mv -f "$DEST.moving" "$DEST"
echo "4/4  Done: $DEST"
command -v open >/dev/null 2>&1 && open -R "$DEST" || true
