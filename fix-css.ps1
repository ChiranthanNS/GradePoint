# GradePoint CSS Fix Script
# Run this script whenever CSS stops loading

Write-Host "🔧 Fixing CSS issues..." -ForegroundColor Cyan

# Step 1: Stop any running dev server
Write-Host "1. Stopping dev server..." -ForegroundColor Yellow
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1

# Step 2: Clear Next.js cache
Write-Host "2. Clearing Next.js cache..." -ForegroundColor Yellow
if (Test-Path ".next") {
    Remove-Item -Recurse -Force .next
}
if (Test-Path "node_modules\.cache") {
    Remove-Item -Recurse -Force node_modules\.cache
}

# Step 3: Rebuild
Write-Host "3. Rebuilding..." -ForegroundColor Yellow
npm run build

# Step 4: Start dev server
Write-Host "4. Starting dev server..." -ForegroundColor Yellow
Write-Host ""
Write-Host "✅ Done! Server will start now." -ForegroundColor Green
Write-Host "Open: http://localhost:3001" -ForegroundColor Cyan
Write-Host ""
Write-Host "If CSS is still broken in browser:" -ForegroundColor Yellow
Write-Host "  1. Press Ctrl+Shift+R (hard refresh)" -ForegroundColor White
Write-Host "  2. Or open in Incognito/Private window" -ForegroundColor White
Write-Host ""

npm run dev
