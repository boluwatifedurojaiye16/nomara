@echo off
title NOMARA Dev Server
echo ============================================================
echo Starting NOMARA Local Server...
echo Keep this window open while testing the website.
echo ============================================================
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
