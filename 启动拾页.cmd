@echo off
setlocal
set "APP_DIR=%~dp0"
set "APP_URL=http://127.0.0.1:4173/"
set "BUNDLED_NODE=C:\Users\sigao\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
set "NODE_EXE=node"
if exist "%BUNDLED_NODE%" set "NODE_EXE=%BUNDLED_NODE%"

powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri '%APP_URL%' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; exit 1" >nul 2>nul
if not errorlevel 1 (
  start "" "%APP_URL%"
  exit /b 0
)

if not exist "%APP_DIR%dist\index.html" (
  echo Build output not found. Please run "npm run build" in the memory-book folder first.
  pause
  exit /b 1
)

where node >nul 2>nul
if errorlevel 1 if not exist "%BUNDLED_NODE%" (
  echo Node.js was not found. Please install Node.js 18 or newer.
  pause
  exit /b 1
)

pushd "%APP_DIR%"
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Milliseconds 1500; Start-Process '%APP_URL%'"
"%NODE_EXE%" "%APP_DIR%node_modules\vite\bin\vite.js" preview --host 0.0.0.0 --port 4173 --strictPort
popd
endlocal
