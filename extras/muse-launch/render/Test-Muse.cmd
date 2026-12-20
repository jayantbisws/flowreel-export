@echo off
rem Quick test of the Muse film render: draws 3 frames, times them and makes a tiny test video.
rem Double-click it. Everything goes in Videos\MuseFilm in your user folder.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0render-windows.ps1" -Project "%~dp0.." -Test %*
echo.
pause
