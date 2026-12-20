<#
  Muse launch film: make the MP4 on a Windows PC.

  Everything goes into one folder (default: Videos\MuseFilm in your user folder). Nothing is installed on the
  system and no admin rights are needed. Steps:
    1. download portable Node.js and ffmpeg into .tools (checked against their published checksums)
    2. get the film project: from a zip or folder (-Project), or from a public GitHub repo (-Repo)
    3. install the drawing library, download the music and check it, build the sound
    4. draw the film and save it as an MP4, then show its size, frame rate, length and sound

  Easiest: unzip the project, open its "render" folder, double-click Test-Muse.cmd, then Render-Muse.cmd.
  Or, in PowerShell:
    powershell -ExecutionPolicy Bypass -File render-windows.ps1 -Project "C:\Users\me\Downloads\muse-film.zip" -Test

  Options:
    -Project <path>   the project, as a .zip file or an unzipped folder
    -Repo owner/name  or get the project from this public GitHub repo (-Ref: branch, default main)
    -Dir <folder>     where everything goes (default: %USERPROFILE%\Videos\MuseFilm)
    -Test             draw 3 frames only, time them, guess the time for the whole film, make a tiny test video
    -Draft            half size (1280x720), quicker, for checking
    -From s -To s     only this part of the film, in seconds
    -Workers n        how many frames to draw at once (default: as many as this PC can)
#>
[CmdletBinding()]
param(
  [string]$Project = '',
  [string]$Repo = '',
  [string]$Ref = 'main',
  [string]$Dir = '',
  [switch]$Test,
  [switch]$Draft,
  [double]$From = -1,
  [double]$To = -1,
  [int]$Workers = 0
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'   # the progress bar makes downloads very slow in Windows PowerShell 5.1
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch { }

$FilmFile = 'films\muse\film.js'
$Inv = [Globalization.CultureInfo]::InvariantCulture
$script:Node = $null
$script:Ffmpeg = $null
$script:Ffprobe = $null

# ---------- small helpers ----------
function Say([string]$Text) { Write-Host $Text }
function Step([string]$Text) { Write-Host ''; Write-Host "== $Text" -ForegroundColor Cyan }
function Good([string]$Text) { Write-Host "   $Text" -ForegroundColor Green }
function Warn([string]$Text) { Write-Host "   Note: $Text" -ForegroundColor Yellow }

# Runs a program, shows what it prints, returns its exit code.
function Invoke-Tool([string]$Exe, [string[]]$ArgList) {
  $old = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  try { & $Exe @ArgList | Out-Host; return $LASTEXITCODE } finally { $ErrorActionPreference = $old }
}
# Runs a program and returns what it prints, as text.
function Read-Tool([string]$Exe, [string[]]$ArgList) {
  $old = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  try { $o = & $Exe @ArgList 2>$null; return (@($o) -join "`n") } finally { $ErrorActionPreference = $old }
}

function Get-Download([string]$Url, [string]$OutFile) {
  for ($i = 1; $i -le 3; $i++) {
    try {
      if (Test-Path -LiteralPath $OutFile) { Remove-Item -LiteralPath $OutFile -Force }
      Invoke-WebRequest -Uri $Url -OutFile $OutFile -UseBasicParsing
      return
    } catch {
      if ($i -eq 3) { throw "Could not download $Url ($($_.Exception.Message)). Check the internet connection and run this again." }
      Start-Sleep -Seconds (3 * $i)
    }
  }
}
function Get-Text([string]$Url, [string]$Temp) {
  Get-Download $Url $Temp
  $t = [IO.File]::ReadAllText($Temp)
  Remove-Item -LiteralPath $Temp -Force
  return $t
}
function Test-Sha256([string]$File, [string]$Expected, [string]$What) {
  $got = (Get-FileHash -LiteralPath $File -Algorithm SHA256).Hash.ToLowerInvariant()
  if ($got -ne $Expected.Trim().ToLowerInvariant()) {
    Remove-Item -LiteralPath $File -Force
    throw "$What did not download correctly (its checksum is wrong). Run this again. If it keeps happening, the download site has changed."
  }
}
function Expand-Zip([string]$Zip, [string]$To) {
  if (Test-Path -LiteralPath $To) { Remove-Item -LiteralPath $To -Recurse -Force }
  New-Item -ItemType Directory -Path $To -Force | Out-Null
  try {
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [IO.Compression.ZipFile]::ExtractToDirectory($Zip, $To)
  } catch {
    try { Expand-Archive -LiteralPath $Zip -DestinationPath $To -Force }
    catch { throw "Could not unpack $Zip ($($_.Exception.Message)). If it says a path is too long, use a shorter folder, for example: -Dir C:\MuseFilm" }
  }
}
# The project folder is the one that holds engine\render.mjs: here, or one or two folders down.
function Find-ProjectRoot([string]$Start) {
  if (Test-Path -LiteralPath (Join-Path $Start 'engine\render.mjs')) { return $Start }
  foreach ($d in @(Get-ChildItem -LiteralPath $Start -Directory -ErrorAction SilentlyContinue)) {
    if ($d.Name -eq 'node_modules') { continue }
    if (Test-Path -LiteralPath (Join-Path $d.FullName 'engine\render.mjs')) { return $d.FullName }
    foreach ($e in @(Get-ChildItem -LiteralPath $d.FullName -Directory -ErrorAction SilentlyContinue)) {
      if (Test-Path -LiteralPath (Join-Path $e.FullName 'engine\render.mjs')) { return $e.FullName }
    }
  }
  return $null
}
# Copies a new project over the old one. Files from earlier runs stay (installed library, downloaded music).
function Copy-Merge([string]$From, [string]$To) {
  New-Item -ItemType Directory -Path $To -Force | Out-Null
  $code = Invoke-Tool 'robocopy.exe' @($From, $To, '/E', '/NFL', '/NDL', '/NJH', '/NJS', '/NP', '/R:2', '/W:2')
  if ($code -ge 8) { throw "Could not copy the project into $To (robocopy code $code)." }
}
# Keeps the PC from going to sleep while this window works (no admin needed). The screen may still turn off.
function Set-Awake([bool]$On) {
  try {
    if (-not ('MuseFilm.Power' -as [type])) {
      Add-Type -Namespace MuseFilm -Name Power -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint esFlags);'
    }
    if ($On) { [void][MuseFilm.Power]::SetThreadExecutionState([uint32]2147483649) }   # ES_CONTINUOUS + ES_SYSTEM_REQUIRED
    else { [void][MuseFilm.Power]::SetThreadExecutionState([uint32]2147483648) }       # ES_CONTINUOUS: back to normal
    return $true
  } catch { return $false }
}

# ---------- tools ----------
function Install-Node([string]$Tools) {
  $home_ = Join-Path $Tools 'node'
  $exe = Join-Path $home_ 'node.exe'
  if (Test-Path -LiteralPath $exe) {
    $v = Read-Tool $exe @('--version')
    if ($v -match '^v(22|24)\.') { Good "Node.js $v is ready"; return $exe }
  }
  $why = ''
  foreach ($line in @('latest-v24.x', 'latest-v22.x')) {
    try {
      $base = "https://nodejs.org/dist/$line"
      $sums = Get-Text "$base/SHASUMS256.txt" (Join-Path $Tools 'node-sums.txt')
      $m = [regex]::Match($sums, '(?m)^([0-9a-f]{64})\s+(node-v(\d+\.\d+\.\d+)-win-x64\.zip)\s*$')
      if (-not $m.Success) { $why = "no Windows build listed in $line"; continue }
      $zip = Join-Path $Tools $m.Groups[2].Value
      Say "   Downloading Node.js $($m.Groups[3].Value) (about 35 MB)..."
      Get-Download "$base/$($m.Groups[2].Value)" $zip
      Test-Sha256 $zip $m.Groups[1].Value 'Node.js'
      $tmp = Join-Path $Tools '_node'
      Expand-Zip $zip $tmp
      $inner = @(Get-ChildItem -LiteralPath $tmp -Directory)[0]
      if (Test-Path -LiteralPath $home_) { Remove-Item -LiteralPath $home_ -Recurse -Force }
      Move-Item -LiteralPath $inner.FullName -Destination $home_
      Remove-Item -LiteralPath $tmp -Recurse -Force
      Remove-Item -LiteralPath $zip -Force
      Good "Node.js $(Read-Tool $exe @('--version')) is ready"
      return $exe
    } catch { $why = $_.Exception.Message }
  }
  throw "Could not get Node.js: $why"
}

function Install-Ffmpeg([string]$Tools) {
  $home_ = Join-Path $Tools 'ffmpeg'
  $bin = Join-Path $home_ 'bin'
  if ((Test-Path -LiteralPath (Join-Path $bin 'ffmpeg.exe')) -and (Test-Path -LiteralPath (Join-Path $bin 'ffprobe.exe'))) { Good 'ffmpeg is ready'; return $bin }
  $sources = @()
  # 1. FFmpeg-Builds on GitHub (formerly BtbN/FFmpeg-Builds): the newest release build, GPL (it has the x264
  #    encoder), with a checksum list in the same release
  try {
    $base = 'https://github.com/FFmpeg-Builds/FFmpeg-Builds/releases/download/latest'
    $sums = Get-Text "$base/checksums.sha256" (Join-Path $Tools 'ffmpeg-sums.txt')
    $best = $null; $bestVer = [version]'0.0'
    foreach ($m in [regex]::Matches($sums, '(?m)^([0-9a-f]{64})\s+\*?(ffmpeg-n(\d+)\.(\d+)-latest-win64-gpl-[\d.]+\.zip)\s*$')) {
      $ver = [version]"$($m.Groups[3].Value).$($m.Groups[4].Value)"
      if ($ver -gt $bestVer) { $bestVer = $ver; $best = $m }
    }
    if ($best) { $sources += [pscustomobject]@{ Name = "ffmpeg $bestVer"; Url = "$base/$($best.Groups[2].Value)"; Sha = $best.Groups[1].Value; ShaUrl = '' } }
  } catch { Warn "the GitHub ffmpeg list could not be read, trying gyan.dev ($($_.Exception.Message))" }
  # 2. gyan.dev essentials build, with its own .sha256 file
  $sources += [pscustomobject]@{ Name = 'ffmpeg (gyan.dev)'; Url = 'https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip'; Sha = ''; ShaUrl = 'https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip.sha256' }

  $why = ''
  foreach ($s in $sources) {
    try {
      $zip = Join-Path $Tools 'ffmpeg-download.zip'
      $sha = $s.Sha
      if (-not $sha) { $sha = ((Get-Text $s.ShaUrl (Join-Path $Tools 'ffmpeg-sha.txt')).Trim() -split '\s+')[0] }
      Say "   Downloading $($s.Name) (about 200 MB, this can take a few minutes)..."
      Get-Download $s.Url $zip
      Test-Sha256 $zip $sha $s.Name
      $tmp = Join-Path $Tools '_ffmpeg'
      Expand-Zip $zip $tmp
      $exe = @(Get-ChildItem -LiteralPath $tmp -Recurse -Filter 'ffmpeg.exe')[0]
      if (-not $exe -or -not (Test-Path -LiteralPath (Join-Path $exe.DirectoryName 'ffprobe.exe'))) { throw 'ffmpeg.exe or ffprobe.exe is missing in the download' }
      if (Test-Path -LiteralPath $home_) { Remove-Item -LiteralPath $home_ -Recurse -Force }
      Move-Item -LiteralPath $exe.Directory.Parent.FullName -Destination $home_
      Remove-Item -LiteralPath $tmp -Recurse -Force
      Remove-Item -LiteralPath $zip -Force
      Good "$($s.Name) is ready"
      return $bin
    } catch { $why = $_.Exception.Message; Warn "$($s.Name) did not work: $why" }
  }
  throw "Could not get ffmpeg: $why"
}

# ---------- the project ----------
function Get-Project([string]$Base, [string]$Tools) {
  $projectHome = Join-Path $Base 'project'
  $zip = ''
  if ($Project) {
    $p = $Project.Trim().Trim('"').TrimEnd('\')
    if (-not (Test-Path -LiteralPath $p)) { throw "Cannot find the project: $p" }
    $p = (Resolve-Path -LiteralPath $p).Path
    if ((Get-Item -LiteralPath $p).PSIsContainer) {
      $root = Find-ProjectRoot $p
      if (-not $root) { throw "The folder $p does not hold the film project (there is no engine\render.mjs in it)." }
      Good "Using the project in $root"
      return $root
    }
    if ($p -notmatch '\.zip$') { throw "-Project must be a folder or a .zip file, not $p" }
    $zip = $p
    Say "   Unpacking $zip ..."
  } elseif ($Repo) {
    if ($Repo -notmatch '^[\w.-]+/[\w.-]+$') { throw "-Repo must look like owner/name, not '$Repo'" }
    $zip = Join-Path $Tools 'project-download.zip'
    Say "   Downloading $Repo ($Ref) from GitHub..."
    try { Get-Download "https://codeload.github.com/$Repo/zip/refs/heads/$Ref" $zip }
    catch { throw "Could not download the repo $Repo (branch $Ref). Check the name, and that the repo is public; a private repo needs -Project with a zip instead." }
  } elseif ($PSScriptRoot -and (Test-Path -LiteralPath (Join-Path $PSScriptRoot '..\engine\render.mjs'))) {
    $root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
    Good "Using the project in $root"
    return $root
  } elseif (Test-Path -LiteralPath (Join-Path $projectHome 'engine\render.mjs')) {
    Good "Using the project from last time in $projectHome"
    return $projectHome
  } else {
    throw 'Tell me where the film project is: -Project <zip file or folder>, or -Repo owner/name.'
  }
  $tmp = Join-Path $Tools '_project'
  Expand-Zip $zip $tmp
  $src = Find-ProjectRoot $tmp
  if (-not $src) { throw "$zip does not hold the film project (there is no engine\render.mjs in it)." }
  Copy-Merge $src $projectHome
  Remove-Item -LiteralPath $tmp -Recurse -Force
  if ($Repo -and -not $Project) { Remove-Item -LiteralPath $zip -Force }
  Good "Project ready in $projectHome"
  return $projectHome
}

function Show-VideoFacts([string]$File) {
  $json = Read-Tool $script:Ffprobe @('-v', 'error', '-show_entries', 'format=duration,size:stream=codec_type,codec_name,width,height,avg_frame_rate,sample_rate,channels', '-of', 'json', $File)
  $info = $json | ConvertFrom-Json
  $v = @($info.streams | Where-Object { $_.codec_type -eq 'video' })[0]
  $a = @($info.streams | Where-Object { $_.codec_type -eq 'audio' })[0]
  $mb = [math]::Round([double]$info.format.size / 1MB, 1)
  $len = [double]::Parse($info.format.duration, $Inv)
  Say "   File:     $File"
  Say "   Size:     $mb MB"
  if ($v) {
    $fr = $v.avg_frame_rate -split '/'
    $fps = if ([double]$fr[1] -ne 0) { [math]::Round([double]::Parse($fr[0], $Inv) / [double]::Parse($fr[1], $Inv), 2) } else { 0 }
    Say "   Picture:  $($v.width) x $($v.height), $fps frames a second ($($v.codec_name))"
  } else { Write-Host '   Picture:  NONE (something went wrong)' -ForegroundColor Red }
  Say ("   Length:   {0} seconds" -f $len.ToString('0.00', $Inv))
  if ($a) { Say "   Sound:    $($a.codec_name), $($a.sample_rate) Hz, $($a.channels) channels" }
  else { Write-Host '   Sound:    NONE (something went wrong with the sound)' -ForegroundColor Red }
}

# ---------- the whole job ----------
function Invoke-MuseRender {
  if (-not $Dir) { $Dir = Join-Path $env:USERPROFILE 'Videos\MuseFilm' }
  $Base = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Dir.Trim().Trim('"').TrimEnd('\'))
  $Tools = Join-Path $Base '.tools'
  New-Item -ItemType Directory -Path $Tools -Force | Out-Null

  Write-Host ''
  Write-Host 'Muse launch film: render on this PC' -ForegroundColor Cyan
  Say "Everything goes in: $Base"
  if (-not [Environment]::Is64BitOperatingSystem) { throw 'This needs 64-bit Windows.' }
  try { if ((Get-Item -LiteralPath $Base).PSDrive.Free -lt 3GB) { Warn 'less than 3 GB of free disk space here. The tools and the film need about 2 GB.' } } catch { }
  try {
    $bat = @(Get-CimInstance -ClassName Win32_Battery -ErrorAction Stop)[0]
    if ($bat -and $bat.BatteryStatus -eq 1) { Warn 'this laptop is on battery. Plug in the charger: the render is much slower on battery.' }
  } catch { }

  Step 'Step 1 of 4: tools (Node.js and ffmpeg)'
  $script:Node = Install-Node $Tools
  $ffBin = Install-Ffmpeg $Tools
  $script:Ffmpeg = Join-Path $ffBin 'ffmpeg.exe'
  $script:Ffprobe = Join-Path $ffBin 'ffprobe.exe'
  $env:Path = "$(Split-Path -Parent $script:Node);$ffBin;$env:Path"   # for this window only
  $env:npm_config_cache = Join-Path $Tools 'npm-cache'                 # keep npm's files in this folder too
  $env:npm_config_update_notifier = 'false'
  if ((Read-Tool $script:Ffmpeg @('-hide_banner', '-encoders')) -notmatch 'libx264') { throw 'This ffmpeg cannot make H.264 video (no libx264). Delete the .tools\ffmpeg folder and run again.' }

  Step 'Step 2 of 4: the film project'
  $root = Get-Project $Base $Tools
  foreach ($need in @('engine\render.mjs', 'engine\host.mjs', 'assets\fonts\inter-latin-400-normal.woff2', 'render\fetch-assets.mjs', 'render\assets.json', 'render\time-frames.mjs', 'films\muse\audio\build-audio.mjs')) {
    if (-not (Test-Path -LiteralPath (Join-Path $root $need))) { throw "The project is incomplete: $need is missing. Make the zip again with render\make-project-zip.mjs." }
  }
  if (-not (Test-Path -LiteralPath (Join-Path $root $FilmFile))) { throw "The film itself ($FilmFile) is not in the project yet. Get the newest project zip and run this again." }

  Step 'Step 3 of 4: drawing library, music and sound'
  if (-not (Test-Path -LiteralPath (Join-Path $root 'package.json'))) { Copy-Item -LiteralPath (Join-Path $root 'render\package.json') -Destination (Join-Path $root 'package.json') }
  $npmCli = Join-Path (Split-Path -Parent $script:Node) 'node_modules\npm\bin\npm-cli.js'
  Push-Location -LiteralPath $root
  try {
    Say '   Installing the drawing library (@napi-rs/canvas)...'
    $code = Invoke-Tool $script:Node @($npmCli, 'install', '--no-audit', '--no-fund', '--loglevel=error')
    if ($code -ne 0) { throw "Installing the drawing library failed (npm code $code). Check the internet connection and run this again." }
    $code = Invoke-Tool $script:Node @('-e', "require('@napi-rs/canvas')")
    if ($code -ne 0) { throw 'The drawing library is installed but cannot start. Install the Microsoft Visual C++ Redistributable (x64) from https://aka.ms/vs/17/release/vc_redist.x64.exe and run this again.' }
    Good 'Drawing library ready'
    $code = Invoke-Tool $script:Node @((Join-Path $root 'render\fetch-assets.mjs'))
    if ($code -ne 0) { throw 'Getting the music or building the sound failed (the reason is just above).' }

    # ---------- render ----------
    $at = 10
    if ($From -ge 0) { $at = $From }
    if ($Test) {
      Step 'Step 4 of 4: quick test (3 frames)'
      $ta = @((Join-Path $root 'render\time-frames.mjs'), (Join-Path $root $FilmFile), '--at', $at.ToString($Inv), '--frames', '3')
      if ($Draft) { $ta += '--draft' }
      if ($Workers -gt 0) { $ta += @('--workers', "$Workers") }
      $code = Invoke-Tool $script:Node $ta
      if ($code -ne 0) { throw 'Drawing the test frames failed (the reason is just above).' }
      $name = 'Muse_TEST_3_frames.mp4'
    } else {
      Step 'Step 4 of 4: drawing the film'
      $name = 'Muse_Launch_1440p60'
      if ($Draft) { $name = 'Muse_Launch_draft_720p60' }
      if ($From -ge 0) { $name += '_from' + $From.ToString($Inv) + 's' }
      if ($To -ge 0) { $name += '_to' + $To.ToString($Inv) + 's' }
      $name += '.mp4'
    }
    $out = Join-Path $Base $name
    if (Test-Path -LiteralPath $out) {
      try { $fs = [IO.File]::Open($out, 'Open', 'ReadWrite', 'None'); $fs.Close() }
      catch { throw "$out is open in another program (a video player?). Close it and run this again." }
    }
    $ra = @((Join-Path $root 'engine\render.mjs'), (Join-Path $root $FilmFile), '--out', $out, '--render-here')
    if ($Draft) { $ra += '--draft' }
    if ($Test) { $ra += @('--from', $at.ToString($Inv), '--to', ($at + 0.05).ToString($Inv), '--workers', '1') }
    else {
      if ($From -ge 0) { $ra += @('--from', $From.ToString($Inv)) }
      if ($To -ge 0) { $ra += @('--to', $To.ToString($Inv)) }
      if ($Workers -gt 0) { $ra += @('--workers', "$Workers") }
    }
    if ($Test) { Say '   Making a tiny test video with sound, to check every part works...' }
    else {
      Say "   Started at $(Get-Date -Format 'HH:mm'). This takes a while: the lines below show how far it is"
      Say '   (percent done, then seconds so far). Keep the laptop plugged in with the lid open.'
    }
    if (Set-Awake $true) { Good 'The PC will not go to sleep while this runs.' }
    else { Warn 'could not stop the PC from sleeping. Set Sleep to Never in Settings > System > Power while this runs.' }
    $clock = [Diagnostics.Stopwatch]::StartNew()
    $started = Get-Date
    $code = Invoke-Tool $script:Node $ra
    $clock.Stop()
    [void](Set-Awake $false)
    $made = (Test-Path -LiteralPath $out) -and ((Get-Item -LiteralPath $out).LastWriteTime -ge $started)
    if ($code -ne 0) {
      if (-not $made) { throw "The render stopped (code $code); the reason is just above. If the PC ran out of memory, try again with fewer workers, for example -Workers 4." }
      Warn "the render ended with code $code, but the video was written. Check it below."
    }
  } finally { Pop-Location }

  Write-Host ''
  Write-Host ("Done in {0} minutes. Your video:" -f [math]::Round($clock.Elapsed.TotalMinutes, 1).ToString($Inv)) -ForegroundColor Green
  Show-VideoFacts $out
  if ($Test) {
    Write-Host ''
    Write-Host 'The test worked. To make the whole film, run the same thing again without -Test (or double-click Render-Muse.cmd).' -ForegroundColor Green
  } else {
    try { Start-Process -FilePath 'explorer.exe' -ArgumentList "/select,`"$out`"" } catch { }
  }
}

try {
  Invoke-MuseRender
} catch {
  Write-Host ''
  Write-Host "STOPPED: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host 'Fix that, then run the same command again: finished steps are skipped.' -ForegroundColor Red
  Write-Host 'If Windows Security blocked a file ("Controlled folder access"), add -Dir C:\MuseFilm to use another folder.' -ForegroundColor Red
} finally {
  [void](Set-Awake $false)
}
