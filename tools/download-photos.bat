@echo off
rem Download all photobooth photos from Cloudinary (asks for API Key/Secret)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0download-photos.ps1"
pause
