param(
    [string]$Configuration = "Release",
    [string]$OutputDir = "$PSScriptRoot\publish"
)

$ErrorActionPreference = "Stop"
Write-Host "Publishing Hesitha Auto Works ($Configuration) to $OutputDir..." -ForegroundColor Cyan

dotnet publish "$PSScriptRoot\backend\HesithaAutoWorks.Api\HesithaAutoWorks.Api.csproj" `
    --configuration $Configuration `
    --output $OutputDir

if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Host "Publish complete! Output folder: $OutputDir" -ForegroundColor Green
