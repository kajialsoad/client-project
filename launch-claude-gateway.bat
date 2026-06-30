@echo off
REM Launch Claude Code with kiro-gateway connection
REM Double-click this file to start Claude Code with gateway

set ANTHROPIC_BASE_URL=http://localhost:8000
set ANTHROPIC_API_KEY=kiro

echo =====================================
echo Claude Code - kiro-gateway setup
echo =====================================
echo.
echo Environment variables set:
echo   ANTHROPIC_BASE_URL: %ANTHROPIC_BASE_URL%
echo   ANTHROPIC_API_KEY:  %ANTHROPIC_API_KEY%
echo.
echo Starting Claude Code...
echo.

start "" "claude"

echo Claude Code launched with gateway connection
pause
