<#
.SYNOPSIS
  One-command setup for Explainer Studio on Windows.
  Checks/installs Node.js, Python 3, FFmpeg (via winget if available),
  then installs npm packages, Playwright Chromium, and edge-tts.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\setup.ps1
#>

$ErrorActionPreference = "Stop"

Write-Host "=== Explainer Studio One-Command Setup (Windows) ===" -ForegroundColor Cyan

function Ensure-Tool {
  param(
    [string]$Cmd,
    [string]$Name,
    [string]$WingetId
  )
  if (Get-Command $Cmd -ErrorAction SilentlyContinue) {
    Write-Host "[OK] $Name found." -ForegroundColor Green
    return
  }
  Write-Host "[MISSING] $Name not found." -ForegroundColor Yellow
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    Write-Host "Installing $Name via winget ($WingetId)..." -ForegroundColor Cyan
    winget install --id $WingetId --exact --accept-source-agreements --accept-package-agreements
    # Refresh PATH in current session
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
  } else {
    Write-Host "Please install $Name manually, then re-run .\setup.ps1" -ForegroundColor Red
    exit 1
  }
}

# 1. System Prerequisites
Ensure-Tool -Cmd "node"   -Name "Node.js"  -WingetId "OpenJS.NodeJS.LTS"
Ensure-Tool -Cmd "python" -Name "Python 3" -WingetId "Python.Python.3.12"
Ensure-Tool -Cmd "ffmpeg" -Name "FFmpeg"   -WingetId "Gyan.FFmpeg"

# 2. Node.js Dependencies
Write-Host "`n[1/3] Installing Node.js packages (npm install)..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) { throw "npm install failed." }

# 3. Playwright Headless Chromium
Write-Host "`n[2/3] Installing Playwright Chromium..." -ForegroundColor Cyan
npx playwright-core install chromium
if ($LASTEXITCODE -ne 0) { throw "Playwright Chromium install failed." }

# 4. Python Neural TTS (edge-tts)
Write-Host "`n[3/3] Installing Python neural TTS (edge-tts)..." -ForegroundColor Cyan
python -m pip install --upgrade edge-tts
if ($LASTEXITCODE -ne 0) { throw "pip install edge-tts failed." }

# 5. Create starter .env if not present
if (-not (Test-Path ".env")) {
  "GEMINI_API_KEY=" | Out-File -FilePath ".env" -Encoding utf8
  Write-Host "`n[INFO] Created starter .env file — add your GEMINI_API_KEY if running the Studio Web UI locally." -ForegroundColor Yellow
}

Write-Host "`n=== Setup Complete! ===" -ForegroundColor Green
Write-Host "Start the Studio Web UI anytime with: npm run studio" -ForegroundColor Cyan
