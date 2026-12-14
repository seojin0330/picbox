@echo off
rem Photobooth kiosk launcher (Chrome preferred, Edge fallback)
rem - On every start it downloads the latest program from the web.
rem   If there is no internet, it runs the copy it already has.
rem - Exit kiosk: Alt+F4
setlocal
set "APP=%~dp0app"
rem >>> YOUR VALUE: filled in by the picbox setup window, or edit it yourself: your site + /app
set "SITE=https://YOUR-SITE.vercel.app/app"
if not "%SITE:YOUR-SITE=%"=="%SITE%" (
  echo The site address is not set yet.
  echo On your computer: run the setup .bat file in the picbox folder and deploy the site again.
  echo Then download this file again from your site: /app/start_photobooth.bat
  pause
  exit /b 1
)
if not exist "%APP%\lib" mkdir "%APP%\lib"

echo Checking for updates...
call :fetch "%SITE%/photobooth.html" "%APP%\photobooth.html" "</html>"
call :fetch "%SITE%/config.js" "%APP%\config.js" "PICBOX"
call :fetch "%SITE%/lib/qrcode.min.js" "%APP%\lib\qrcode.min.js" "qrcode"
call :fetch "%SITE%/lib/jsQR.js" "%APP%\lib\jsQR.js" "jsQR"
call :fetch "%SITE%/lib/mp4-muxer.min.js" "%APP%\lib\mp4-muxer.min.js" "Mp4Muxer"
call :fetch "%SITE%/setup-chrome.ps1" "%APP%\setup-chrome.ps1" "Photobooth"

if not exist "%APP%\photobooth.html" (
  echo.
  echo Could not download the program and no saved copy exists.
  echo Connect to the internet and run this file again.
  pause
  exit /b 1
)

set "PAGE=%APP%\photobooth.html"
set "PROFILE=%LOCALAPPDATA%\PhotoboothProfile"
rem Save photos straight to Documents\(photobooth images) without asking: set the kiosk Chrome download folder
if exist "%APP%\setup-chrome.ps1" powershell -NoProfile -ExecutionPolicy Bypass -File "%APP%\setup-chrome.ps1" -ProfileDir "%PROFILE%"
set "FLAGS=--kiosk --kiosk-printing --use-fake-ui-for-media-stream --autoplay-policy=no-user-gesture-required --no-first-run --disable-pinch --overscroll-history-navigation=0 --disable-features=TranslateUI --user-data-dir=%PROFILE%"

set "BROWSER="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" set "BROWSER=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"

if defined BROWSER (
  start "" "%BROWSER%" %FLAGS% "%PAGE%"
) else (
  start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" %FLAGS% --edge-kiosk-type=fullscreen "%PAGE%"
)
exit /b 0

rem Download %1 to %2 only if it arrives complete (contains text %3); otherwise keep the old file.
:fetch
curl.exe -fsSL --max-time 20 -o "%~2.new" "%~1" >nul 2>&1
if errorlevel 1 goto :fetch_fail
findstr /m /c:"%~3" "%~2.new" >nul 2>&1
if errorlevel 1 goto :fetch_fail
move /y "%~2.new" "%~2" >nul
echo   updated: %~nx2
exit /b 0
:fetch_fail
if exist "%~2.new" del "%~2.new" >nul 2>&1
echo   offline or failed, using saved copy: %~nx2
exit /b 0
