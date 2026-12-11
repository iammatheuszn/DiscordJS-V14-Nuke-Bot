@echo off
title THOPS
cd /d "%~dp0"

call npm ls --omit=dev >nul 2>&1

if errorlevel 1 (
  echo Instalando dependencias...
  call npm install

  if errorlevel 1 (
    echo Falha ao instalar as dependencias.
    pause
    exit /b 1
  )
)

call npm start
pause
