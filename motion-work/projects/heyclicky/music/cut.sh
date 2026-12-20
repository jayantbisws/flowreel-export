#!/bin/bash
# Saint-Saens, Piano Concerto No. 2, III. Presto. Two passages joined on a bar line.
cd "$(dirname "$0")"
ffmpeg -v error -y -i candidates/ss3.opus -filter_complex "[0:a]aresample=48000,asplit[x][y];[x]atrim=87.17:100.49,asetpts=PTS-STARTPTS,afade=t=in:d=0.012[a];[y]atrim=393.07:411.95,asetpts=PTS-STARTPTS,afade=t=out:st=18.18:d=0.7[b];[a][b]acrossfade=d=0.03:c1=tri:c2=tri,volume=1.5dB,alimiter=limit=0.84:level=false" -c:a pcm_s16le -ar 48000 ../film/again/assets/music.wav
