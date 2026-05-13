@echo off
REM Backend Deployment Script for Windows
REM Usage: deploy_backend.bat "commit message"

echo ==================================
echo 🚀 Backend Deployment Script
echo ==================================
echo.

REM Check if commit message provided
if "%~1"=="" (
    echo ❌ Error: Commit message required
    echo Usage: deploy_backend.bat "your commit message"
    exit /b 1
)

set COMMIT_MSG=%~1

REM Step 1: Git add, commit, push
echo 📝 Step 1: Committing changes...
git add .
git commit -m "%COMMIT_MSG%"

if errorlevel 1 (
    echo ❌ Git commit failed
    exit /b 1
)

echo.
echo 📤 Step 2: Pushing to GitHub...
git push origin master

if errorlevel 1 (
    echo ❌ Git push failed
    exit /b 1
)

echo.
echo ✅ Code pushed successfully!
echo.

REM Step 2: Deploy on server
echo 🌐 Step 3: Deploying on server...
echo.

REM Check if Node.js deployment script exists
if exist "deploy\deploy_backend_only.js" (
    node deploy\deploy_backend_only.js
) else (
    echo ❌ Deployment script not found
    exit /b 1
)

echo.
echo ==================================
echo ✅ Deployment Complete!
echo ==================================
echo.
echo 🌐 Admin Panel: https://admin.luplive.com
echo.
