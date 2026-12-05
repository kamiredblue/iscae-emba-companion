@echo off
setlocal
title ISCAE EMBA Companion
cd /d "%~dp0"
REM Demarre tout : PostgreSQL, Ollama et son modele (assistant IA local), puis le site.
echo Demarrage d'ISCAE EMBA Companion : base de donnees, assistant IA et site...

where node >nul 2>nul
if not errorlevel 1 (
  node scripts\local.mjs
) else if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" (
  "%LOCALAPPDATA%\Programs\nodejs\node.exe" scripts\local.mjs
) else (
  echo Node.js 24 est requis. Installez Node.js puis relancez ce fichier.
  pause
  exit /b 1
)

if errorlevel 1 (
  echo.
  echo Le lancement a echoue. Consultez le message ci-dessus.
  pause
  exit /b 1
)
endlocal
