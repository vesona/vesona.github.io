# Builds the terminal demo's engine from a Veyra Labs checkout and copies it into public/demo/.
# Needs the .NET 11 SDK and a Veyra checkout beside the app's.
param([Parameter(Mandatory)][string]$App)
$ErrorActionPreference = 'Stop'
$site = Resolve-Path "$PSScriptRoot/.."

# No symbols, so no local paths are shipped.
$env:TrimmerRemoveSymbols = 'true'; $env:DebugType = 'none'
& "$App/demo/build.ps1" -Site $site
