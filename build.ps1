param(
    [string]$Configuration = "Release"
)

$ErrorActionPreference = "Stop"
dotnet build "$PSScriptRoot\HesithaAutoWorks.sln" --configuration $Configuration
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
