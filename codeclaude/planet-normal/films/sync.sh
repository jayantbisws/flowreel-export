#!/bin/bash
# Copies the shared logo code, pictures and fonts into each film folder, so each folder packs on its own.
set -e; cd "$(dirname "$0")"
for f in pn_intro pn_outro; do mkdir -p $f/music; cp common/logo.js common/timeline.js $f/; rm -rf $f/media $f/fonts; cp -r common/media common/fonts $f/; done
cp ../music/PN_Intro_music.wav pn_intro/music/; cp ../music/PN_Outro_music.wav pn_outro/music/
