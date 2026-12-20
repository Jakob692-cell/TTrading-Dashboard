@echo off
rem ATLAS - Global Intelligence System : Windows-Start (Doppelklick)
rem Startet den lokalen ATLAS-Server und oeffnet die Oberflaeche. Es wird nichts installiert:
rem fehlt eine passende Node.js-Laufzeit, wird sie einmalig in den Unterordner "runtime" geladen.
setlocal EnableExtensions
title ATLAS - Global Intelligence System
cd /d "%~dp0"

set "NODE_EXE="
if exist "%~dp0runtime\node\node.exe" set "NODE_EXE=%~dp0runtime\node\node.exe"

if not defined NODE_EXE call :check_system_node
if not defined NODE_EXE call :download_node
if not defined NODE_EXE (
  echo.
  echo  Es konnte keine Node.js-Laufzeit bereitgestellt werden.
  echo  Bitte Internetverbindung pruefen oder Node.js 22 LTS von https://nodejs.org installieren
  echo  und diese Datei erneut starten.
  echo.
  pause
  exit /b 1
)

"%NODE_EXE%" "%~dp0server\index.mjs" --open %*
if errorlevel 1 (
  echo.
  echo  ATLAS wurde mit einem Fehler beendet. Die Meldung steht oberhalb.
  pause
)
exit /b 0

:check_system_node
where node >nul 2>nul
if errorlevel 1 exit /b 0
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)" >nul 2>nul
if errorlevel 1 exit /b 0
set "NODE_EXE=node"
exit /b 0

:download_node
echo.
echo  ATLAS benoetigt Node.js 22 oder neuer. Die offizielle portable Laufzeit wird jetzt
echo  einmalig von nodejs.org in den Ordner "runtime" geladen (ca. 30 MB, keine Installation).
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\get-node.ps1"
if errorlevel 1 exit /b 0
if exist "%~dp0runtime\node\node.exe" set "NODE_EXE=%~dp0runtime\node\node.exe"
exit /b 0
