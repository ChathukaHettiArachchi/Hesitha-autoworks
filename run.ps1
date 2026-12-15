param(
    [string]$Urls = "http://localhost:5000",
    [string]$Environment = "Development"
)

$ErrorActionPreference = "Stop"
$env:ASPNETCORE_ENVIRONMENT = $Environment

Write-Host "Starting Hesitha Auto Works on $Urls ($Environment)..." -ForegroundColor Cyan
Write-Host "Open $Urls/login.html in your browser." -ForegroundColor Green

dotnet run --project "$PSScriptRoot\backend\HesithaAutoWorks.Api\HesithaAutoWorks.Api.csproj" --urls $Urls
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
