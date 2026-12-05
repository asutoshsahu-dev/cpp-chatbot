@echo off
setlocal
set PATH=C:\msys64\ucrt64\bin;%PATH%

cd /d "%~dp0"

if not exist "chatbot_updated.exe" (
    echo chatbot_updated.exe was not found.
    echo Run build_updated.bat first.
    pause
    exit /b 1
)

REM Fix #13: Check for required frontend assets
if not exist "index.html" (
    echo ERROR: index.html is missing. The chatbot UI will not work.
    pause
    exit /b 1
)

if not exist "style.css" (
    echo WARNING: style.css is missing. The chatbot UI may look broken.
)

if not exist "script.js" (
    echo WARNING: script.js is missing. The chatbot UI may not function.
)

if exist ".env" (
    echo INFO: Loading configuration from .env file.
) else (
    if not defined GROQ_API_KEY (
        echo WARNING: Neither .env nor GROQ_API_KEY environment variable is set.
        echo The chatbot will run with local knowledge features until configured.
        echo.
    )
    if not defined ADMIN_PASSWORD (
        echo INFO: No ADMIN_PASSWORD set. A temporary session password will be generated on startup.
    ) else (
        echo INFO: FAQ admin password is loaded from ADMIN_PASSWORD.
    )
)

echo.
echo Starting Chatbot Assistant...

REM Fix #14: Auto-launch browser before starting the foreground server
start "" "http://127.0.0.1:8080"

chatbot_updated.exe

if errorlevel 1 (
    echo.
    echo The server exited with an error. Check the messages above.
)

pause
endlocal
