# Stop all running dev servers and Prisma Studio first, then run:
#   powershell -ExecutionPolicy Bypass -File scripts/cleanup-legacy.ps1

Write-Host "Removing legacy client/ and server/ folders..." -ForegroundColor Yellow

$root = Split-Path -Parent $PSScriptRoot

foreach ($folder in @("client", "server")) {
  $path = Join-Path $root $folder
  if (Test-Path $path) {
    try {
      Remove-Item -Recurse -Force $path
      Write-Host "  Removed $folder/" -ForegroundColor Green
    } catch {
      Write-Host "  Could not remove $folder/ - stop npm run dev and prisma studio first" -ForegroundColor Red
    }
  } else {
    Write-Host "  $folder/ already removed" -ForegroundColor Gray
  }
}

Write-Host "Done." -ForegroundColor Green
