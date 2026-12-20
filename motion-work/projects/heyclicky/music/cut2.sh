#!/bin/bash
# Faster cut: shorter build, then the last 27.5 seconds of the piece. Joined at film 7.45.
cd "$(dirname "$0")"
ffmpeg -v error -y -i candidates/ss3.opus -filter_complex "[0:a]aresample=48000,asplit[x][y];[x]atrim=93.05:100.515,asetpts=PTS-STARTPTS,afade=t=in:d=0.02[a];[y]atrim=384.435:411.95,asetpts=PTS-STARTPTS,afade=t=out:st=26.8:d=0.7[b];[a][b]acrossfade=d=0.03:c1=tri:c2=tri,volume=1.5dB,alimiter=limit=0.84:level=false" -c:a pcm_s16le -ar 48000 ../film/buddy/assets/music.wav
