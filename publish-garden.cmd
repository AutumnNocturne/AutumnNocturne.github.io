@echo off
chcp 65001 >nul
setlocal EnableExtensions
cd /d "%~dp0"
set "msg=%~1"
if "%msg%"=="" set /p "msg=请输入更新说明（直接回车使用默认说明）: "
if "%msg%"=="" set "msg=更新博客 %date% %time:~0,5%"
git add -A
if errorlevel 1 goto fail
git diff --cached --quiet
if not errorlevel 1 (
  echo 没有需要提交的修改。
  goto push
)
git commit -m "%msg%"
if errorlevel 1 goto fail
:push
git push
if errorlevel 1 goto fail
echo.
echo 已推送到 GitHub，稍等 1-2 分钟网站会自动更新。
if "%~1"=="" pause
exit /b 0
:fail
echo.
echo 发布失败，请查看上面的错误信息。
if "%~1"=="" pause
exit /b 1
