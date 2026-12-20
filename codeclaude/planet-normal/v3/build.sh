#!/bin/bash
# Makes self-contained copies of the films for packing: each gets its own brand kit, logos, fonts and music.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf build && mkdir -p build
for f in intro outro; do
  d=build/pn_${f}_v3; mkdir -p $d/assets $d/music
  sed "s#'../common/brand.js'#'./brand.js'#" $f/film.js > $d/film.js
  sed "s#'../common/assets/#'assets/#g" common/brand.js > $d/brand.js
  cp $f/beats.json $d/ && cp $f/music/$f.wav $d/music/ && cp common/rocket_path.js $d/
  for a in mark.png rocket.png horizontal.png stacked.png wordmark.png stacked_reverse.png TheCritic_Logo_Colour.png critic_reverse.png \
           Newsreader-Display-ExtraBold.ttf Newsreader-Display-SemiBold.ttf InstrumentSans-SemiBold.ttf InstrumentSans-Regular.ttf \
           BigShouldersDisplay-ExtraBold.ttf Newsreader-OFL.txt InstrumentSans-OFL.txt BigShouldersDisplay-OFL.txt; do cp common/assets/$a $d/assets/; done
done
echo built
