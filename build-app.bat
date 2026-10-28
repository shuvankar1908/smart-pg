@echo off
title Smart PG - Production Build
echo ========================================================
echo Building Smart PG Production Bundle
echo ========================================================
set "PATH=%~dp0.tools\nodejs;%~dp0.tools\git\cmd;%PATH%"
call "%~dp0.tools\nodejs\npm.cmd" run build
pause
