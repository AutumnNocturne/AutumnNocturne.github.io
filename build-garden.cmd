@echo off
setlocal
cd /d "%~dp0"
set "NODE_EXE=node"
where node >nul 2>nul
if errorlevel 1 set "NODE_EXE=C:\Users\Administrator\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
"%NODE_EXE%" .\quartz\bootstrap-cli.mjs build
if errorlevel 1 exit /b 1
"%NODE_EXE%" .\scripts\verify-build.mjs
