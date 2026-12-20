#!/bin/bash
# v6: self-contained copies of intro6, outro6 and the sting for packing; each gets its own brand kit, fonts and music.
set -euo pipefail
cd "$(dirname "$0")"
for f in intro6 outro6 sting; do
  d=build/pn_${f}; rm -rf $d; mkdir -p $d/assets $d/music
  sed "s#'../common/brand.js'#'./brand.js'#" $f/film.js > $d/film.js
  sed "s#'../common/assets/#'assets/#g" common/brand.js > $d/brand.js
  cp common/rocket_path.js $d/
  [ -f $f/timing.js ] && cp $f/timing.js $d/
  [ -f $f/beats.json ] && cp $f/beats.json $d/
  for a in mark.png rocket.png horizontal.png stacked.png wordmark.png stacked_reverse.png TheCritic_Logo_Colour.png critic_reverse.png \
           Newsreader-Display-ExtraBold.ttf Newsreader-Display-SemiBold.ttf InstrumentSans-SemiBold.ttf InstrumentSans-Regular.ttf \
           BigShouldersDisplay-ExtraBold.ttf Newsreader-OFL.txt InstrumentSans-OFL.txt BigShouldersDisplay-OFL.txt; do cp common/assets/$a $d/assets/; done
done
cp intro6/music/intro.wav build/pn_intro6/music/
cp outro6/music/outro_lead.wav build/pn_outro6/music/
cp sting/music/sting.wav build/pn_sting/music/
echo built
