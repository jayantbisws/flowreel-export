@echo off
rem Makes the Muse film (Muse_Launch_1440p60.mp4). Double-click it. Run Test-Muse.cmd first.
rem Everything goes in Videos\MuseFilm in your user folder.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0render-windows.ps1" -Project "%~dp0.." %*
echo.
pause
