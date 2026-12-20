# Delivery

## Music
- Measure before choosing: `node engine/track-scan.mjs a.mp3 b.mp3` gives tempo, bar length, loudness per bar and the drops; `--grid` prints every bar time. It assumes four beats to a bar: for music in three, a bar is 180 / bpm seconds. `node engine/hits.mjs track.mp3 <from> <to>` lists the note attacks in a passage.
- Find the bar length, the loud phrases and the silences. Put the biggest change on the loudest entry, and the key question in a silence.
- Cut whole phrases. To shorten a steady passage, join two moments whose sound is most alike, with a 30 ms crossfade.
- The last chord lands as the logo locks, and rings out under the hold.
- 16-bit WAV at 48 kHz. Record title, performer, source and licence. Never use a track whose licence is unclear.

## Sound cues
`thud`, `tap`, `tick`, `pop`, `type`, `whoosh`, `rise`, `chime`, `shimmer`. `t` is the loudest moment. One sound per visible event, quieter than the music. A whoosh may peak 0.1 to 0.25 s after the fastest frame: the ear then hears the arrival. Runs of small things get runs of small sounds (typing about 20 ticks a second, list rows about 13). Save the heaviest low hit for one moment. Let the low end stop when the logo lands and only the last chord ring on. Over a beatless pad, keep one note through all the chords and move only the bass. The mix is brought to -14 LUFS with a -2 dB peak.

## Pack
1. Copy only what the film needs (film file, used assets, used fonts) into a clean folder. With footage: its frames go along, its proxy video does not.
2. `node raea/pack.mjs <folder> --name Product_Launch_9x16 --out <packs> --url http://<this machine>:<port> --known "FILE_A,FILE_B"`. `--known` names two files that mark the shared folder on the Mac. Ask the user which folder and files if you don't know. Use a new name so an older video is never replaced.
3. Serve the packs folder on the local network, in the background.
4. Test the exact command with a stand-in encoder and `--draft --from A --to B` for three frames.
5. Give the user one line: `curl -fsSL http://.../render-<folder>.sh | bash`. It downloads, draws, encodes with raea and puts the video in the shared folder.

## When the video arrives
Check size, frame rate, length, loudness and black frames with ffmpeg. Run `pacing-check.mjs`. Look at a contact sheet taken from the video. Report numbers as measured, and what still falls short.

## Work before the render
A film folder may hold a `prepare.sh`. The Mac script runs it before drawing, with the package folder as its argument, for work that is too heavy for this machine, such as cutting filmed people out of their frames. It must skip what is already done and keep its tools in `<package>/.tools`, which survives a new download. `FLOWREEL_SKIP_PREPARE=1` skips it when testing the command here.
