@echo off
rem picbox setup window: enter your values once, they are written to every file that needs them
powershell -NoProfile -STA -ExecutionPolicy Bypass -File "%~dp0tools\setup.ps1"
