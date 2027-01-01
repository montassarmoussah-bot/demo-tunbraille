@echo off
rem Hub STEM4ALL : met le Hub et sa base en ligne, chez Cloudflare, offre gratuite - by TunBraille - Project STEM4ALL
chcp 65001 >nul
title Hub STEM4ALL - mise en ligne
where node >nul 2>nul
if errorlevel 1 (
  echo Il manque Node.js 24. Installe-le depuis https://nodejs.org puis relance ce fichier.
  pause
  exit /b 1
)
cd /d "%~dp0.."
set WRANGLER_SEND_METRICS=false
echo Il faut un compte gratuit sur Cloudflare : https://dash.cloudflare.com/sign-up
echo La premiere fois, Cloudflare s'ouvre dans le navigateur : accepte, puis reviens ici.
echo.
call npx --yes wrangler deploy
if errorlevel 1 (
  echo.
  echo La mise en ligne n'a pas marche. Lis le message au-dessus, puis relance ce fichier.
  pause
  exit /b 1
)
echo.
choice /c on /t 120 /d n /m "Est-ce la premiere mise en ligne ? o = oui, n = non, c'est une mise a jour"
if errorlevel 2 goto fin
echo.
echo Invente un code secret d'au moins 12 signes, ecris-le ici, puis appuie sur Entree. Garde-le pour la suite.
call npx --yes wrangler secret put HUB_CODE
echo.
echo Ouvre maintenant l'adresse affichee plus haut, avec /#installer a la fin, et ecris ce code.
echo Tu crees ainsi le compte de l'administration. Le code ne sert qu'une fois.
:fin
pause
