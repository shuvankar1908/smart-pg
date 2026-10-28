@echo off
title Smart PG - Test Suite
echo ========================================================
echo Running Automated Unit Tests for Smart PG Tracker
echo ========================================================
set "PATH=%~dp0.tools\nodejs;%~dp0.tools\git\cmd;%PATH%"
call "%~dp0.tools\nodejs\npm.cmd" test
pause
