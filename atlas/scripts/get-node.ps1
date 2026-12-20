# Downloads the official portable Node.js 22 LTS runtime for Windows into <project>\runtime\node.
# Source: https://nodejs.org/dist/latest-v22.x/ . The archive is verified against the published SHA-256 list.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$root = Split-Path -Parent $PSScriptRoot
$runtime = Join-Path $root 'runtime'
$target = Join-Path $runtime 'node'
$base = 'https://nodejs.org/dist/latest-v22.x'
$arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64' -or $env:PROCESSOR_ARCHITEW6432 -eq 'ARM64') { 'arm64' } else { 'x64' }

New-Item -ItemType Directory -Force -Path $runtime | Out-Null
$sums = (Invoke-WebRequest -UseBasicParsing -Uri "$base/SHASUMS256.txt").Content
$line = ($sums -split "`n") | Where-Object { $_ -match "node-v[\d\.]+-win-$arch\.zip\s*$" } | Select-Object -First 1
if (-not $line) { throw "Keine passende Node.js-Datei fuer win-$arch gefunden." }
$parts = $line.Trim() -split '\s+'
$sha = $parts[0].ToLower()
$file = $parts[1]
$zip = Join-Path $runtime $file

Write-Host "  Lade $file ..."
Invoke-WebRequest -UseBasicParsing -Uri "$base/$file" -OutFile $zip
$got = (Get-FileHash -Algorithm SHA256 -Path $zip).Hash.ToLower()
if ($got -ne $sha) { Remove-Item -Force $zip; throw "Pruefsumme stimmt nicht ueberein - Download verworfen." }

Write-Host "  Entpacke ..."
if (Test-Path $target) { Remove-Item -Recurse -Force $target }
Expand-Archive -Path $zip -DestinationPath $runtime -Force
$unpacked = Join-Path $runtime ($file -replace '\.zip$', '')
Rename-Item -Path $unpacked -NewName 'node'
Remove-Item -Force $zip
Write-Host "  Node.js-Laufzeit bereit: $target"
