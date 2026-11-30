@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto :missing
where npm.cmd >nul 2>nul
if errorlevel 1 goto :missing
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)"
if errorlevel 1 goto :missing
node -e "require('express');require.resolve('bootstrap/dist/css/bootstrap.min.css');require.resolve('bootstrap-icons/font/bootstrap-icons.min.css')" >nul 2>nul
if errorlevel 1 (
  echo Memasang dependency dari package-lock.json...
  call npm.cmd ci
  if errorlevel 1 goto :failed
)
call npm.cmd start
if errorlevel 1 goto :failed
exit /b 0
:missing
echo Node.js LTS versi 22 atau lebih baru dan npm harus tersedia di PATH.
pause
exit /b 1
:failed
echo Gagal menjalankan KostCare67. Periksa pesan kesalahan di atas.
pause
exit /b 1
