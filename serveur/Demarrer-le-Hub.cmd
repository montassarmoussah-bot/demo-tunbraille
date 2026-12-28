@echo off
rem Hub STEM4ALL : demarre le serveur et ouvre le navigateur - by TunBraille - Project STEM4ALL
chcp 65001 >nul
title Hub STEM4ALL
where node >nul 2>nul
if errorlevel 1 (
  echo Il manque Node.js 24. Installe-le depuis https://nodejs.org puis relance ce fichier.
  pause
  exit /b 1
)
set RESEAU=--reseau
choice /c on /t 20 /d n /m "Ouvrir aussi aux autres appareils de la salle ? o = oui, n = non"
if errorlevel 2 set RESEAU=
node "%~dp0serveur.js" --ouvrir %RESEAU%
pause
