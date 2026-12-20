#!/bin/bash
# One command for the Mac: downloads the Planet Normal outro project (v6) from the Linux VM,
# unpacks it into ~/Movies/PlanetNormalOutro and renders it with raea.
#   curl -fsSL http://192.168.64.2:8800/render-planet-normal.sh | bash
# Each version has its own folder, so earlier projects and MP4s are left alone.
set -euo pipefail
SRC="http://192.168.64.2:8800/PlanetNormal_Outro_v6_raea.tar.gz"
DEST="$HOME/Movies/PlanetNormalOutro"
NAME="planet-normal-outro-raea-v6"

mkdir -p "$DEST"
echo "Downloading the project..."
curl -fL --progress-bar "$SRC" -o "$DEST/project.tar.gz"
rm -rf "${DEST:?}/$NAME"
tar xzf "$DEST/project.tar.gz" -C "$DEST"
rm "$DEST/project.tar.gz"
bash "$DEST/$NAME/render-mac.sh"
