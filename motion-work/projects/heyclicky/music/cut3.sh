#!/bin/bash
# Longer cut: as cut 2, with a fresh passage of 10.83 s put in at film 26.15 (recording 403.15), and then on to the end.
cd "$(dirname "$0")"; OUT=${1:-../film/v3/assets/music.wav}; T=$(mktemp -d)
ffmpeg -v error -y -i candidates/ss3.opus -ac 2 -ar 48000 -c:a pcm_s16le "$T/all.wav"
cut() { ffmpeg -v error -y -i "$T/all.wav" -af "atrim=$1:$2,asetpts=PTS-STARTPTS" -c:a pcm_s16le "$T/$3.wav"; }
cut 93.05 100.515 a; cut 384.435 403.165 b; cut 223.485 234.345 m; cut 403.135 411.95 c
ffmpeg -v error -y -i "$T/a.wav" -i "$T/b.wav" -i "$T/m.wav" -i "$T/c.wav" -filter_complex "[0:a][1:a]acrossfade=d=0.03:c1=tri:c2=tri[p];[p][2:a]acrossfade=d=0.03:c1=tri:c2=tri[q];[q][3:a]acrossfade=d=0.03:c1=tri:c2=tri,afade=t=in:d=0.02,afade=t=out:st=45.08:d=0.7,volume=1.5dB,alimiter=limit=0.84:level=false" -c:a pcm_s16le -ar 48000 "$OUT"
