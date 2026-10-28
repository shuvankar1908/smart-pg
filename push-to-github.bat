@echo off
title Push Smart PG Tracker to GitHub
echo ========================================================
echo       UPLOAD SMART PG TRACKER TO GITHUB
echo ========================================================
echo.
set "PATH=%~dp0.tools\nodejs;%~dp0.tools\git\cmd;%PATH%"

echo 1. Make sure you created a NEW repository on https://github.com/new
echo 2. Do NOT check "Add a README" on GitHub.
echo.
set /p REPO_URL="Enter your GitHub Repository URL (e.g. https://github.com/username/smart-pg.git): "

if "%REPO_URL%"=="" (
    echo Error: No URL entered.
    pause
    exit /b
)

echo.
echo Setting remote origin...
"%~dp0.tools\git\cmd\git.exe" remote remove origin 2>nul
"%~dp0.tools\git\cmd\git.exe" remote add origin %REPO_URL%

echo.
echo Pushing code to GitHub (branch: main)...
"%~dp0.tools\git\cmd\git.exe" push -u origin main

echo.
echo ========================================================
echo Done! Check your GitHub repository link.
echo ========================================================
pause
