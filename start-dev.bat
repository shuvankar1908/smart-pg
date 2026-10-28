@echo off
title Smart PG Electricity Tracker - Dev Server
echo ========================================================
echo Starting Smart PG Electricity Tracker
echo http://localhost:3000
echo ========================================================
set "PATH=%~dp0.tools\nodejs;%~dp0.tools\git\cmd;%PATH%"
call "%~dp0.tools\nodejs\npm.cmd" run dev -- --host
pause
