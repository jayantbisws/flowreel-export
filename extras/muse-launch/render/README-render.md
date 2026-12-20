# Making the Muse film on a Windows laptop

This folder turns the film's code into an MP4: `Muse_Launch_1440p60.mp4` (2560 x 1440, 60 frames a second, 47 seconds, with sound).

Everything goes into one folder, `Videos\MuseFilm` in your user folder. Nothing is installed on Windows and you do not need admin rights. The first run downloads about 300 MB of tools (Node.js and ffmpeg) and the music, and checks each download.

## 1. Make the project zip (on the Mac or the computer that has the project)

```
node render/make-project-zip.mjs
```

This makes `muse-film.zip`. It holds the film, the engine, the fonts, the footage and these scripts. The music is not in it: the laptop downloads the music from Pixabay and checks it.

Copy `muse-film.zip` to the laptop exactly as it is, for example into Downloads. Don't unzip it and zip it again on the Mac.

## 2. Make the film on the laptop

**Easiest way**

1. Right-click `muse-film.zip` and choose **Extract All**, then **Extract**.
2. Open the new `muse-film` folder, then the `render` folder.
3. Double-click **Test-Muse.cmd**. It draws 3 frames, says how long the whole film will take, and makes a tiny test video.
4. If that works, double-click **Render-Muse.cmd**. When it finishes, the folder with the video opens.

If Windows says "Windows protected your PC", click **More info**, then **Run anyway**.

**Or with one line in PowerShell** (no unzipping needed)

Open the Start menu, type `PowerShell` and press Enter. Paste this line and press Enter:

```
$z = "$HOME\Downloads\muse-film.zip"; Add-Type -AssemblyName System.IO.Compression.FileSystem; $f = [IO.Compression.ZipFile]::OpenRead($z); $s = [IO.StreamReader]::new($f.GetEntry('render/render-windows.ps1').Open()).ReadToEnd(); $f.Dispose(); & ([scriptblock]::Create($s)) -Project $z -Test
```

If the test works, run the same line again without `-Test` at the end. You can add any option from the list below at the end of the line.

**From GitHub (only if the repo is public)**

```
[Net.ServicePointManager]::SecurityProtocol='Tls12'; & ([scriptblock]::Create((iwr -useb https://raw.githubusercontent.com/OWNER/REPO/main/render/render-windows.ps1).Content)) -Repo OWNER/REPO -Test
```

Replace `OWNER/REPO` with the repo name, in both places. A private repo will not work this way, so use the zip instead.

## Options

| Add this | What it does |
|---|---|
| `-Test` | Draws 3 frames, times them, guesses the full time, and makes a tiny test video |
| `-Draft` | Half size (1280 x 720). Quicker, good for checking |
| `-From 10 -To 20` | Only that part of the film, in seconds |
| `-Workers 4` | Draws 4 frames at a time. Use this if the PC runs out of memory |
| `-Dir C:\MuseFilm` | Use a different folder for everything |

With a `.cmd` file you can't add options, so use the PowerShell line.

## While it runs

- Keep the laptop plugged in with the lid open. The script stops the PC from going to sleep. The screen can still turn off, and that's fine.
- It prints the percent done. If it stops part way, run the same thing again: finished steps are skipped.
- At the end it prints the video's size, frame rate, length and sound.

## If something goes wrong

- **The music download is refused:** open https://pixabay.com/music/modern-classical-piano-and-strings-625724/ in your browser, click **Download**, then run the script again. It finds the file in your Downloads folder.
- **"The music file has changed":** Pixabay now serves a different file. The film was cut to the original, so the script stops. Ask the person who made the film.
- **"The drawing library cannot start":** install the Microsoft Visual C++ Redistributable from https://aka.ms/vs/17/release/vc_redist.x64.exe, then run the script again.
- **Windows Security blocks a file ("Controlled folder access"):** add `-Dir C:\MuseFilm`.
- **The PC runs out of memory, or the render stops:** add `-Workers 4`.

## What's in this folder

- `render-windows.ps1`: the Windows script. `Test-Muse.cmd` and `Render-Muse.cmd` start it.
- `fetch-assets.mjs` and `assets.json`: download and check the music, then build the sound (`films/muse/audio/build-audio.mjs`, which cuts the music using `edit.json`).
- `time-frames.mjs`: times a few frames for the estimate.
- `make-project-zip.mjs`: makes `muse-film.zip`.
- `package.json`: the drawing library's exact version (`@napi-rs/canvas` 1.2.1).
