# Installs fortnite-map-builder v3 over the existing skill folder (PowerShell 5.1).
# Run from the folder that contains this script:  powershell -ExecutionPolicy Bypass -File .\install_v3.ps1
# 1. Backs up the current skill folder to C:\Users\<you>\UEFN_Backups\skill_fortnite-map-builder_<date>_pre-v3-install
# 2. Copies the v3 files over it. Files that exist only on the PC (genre-playbooks.md, device-cookbook.md,
#    roblox-hits.md, monetization.md, verse-gotchas.md, devices-and-assets.md, testing-and-publishing.md,
#    library\*, some scripts) are NOT touched: v3 keeps using them.

$ErrorActionPreference = 'Stop'
$skill  = Join-Path $env:USERPROFILE '.claude\skills\fortnite-map-builder'
$src    = Join-Path $PSScriptRoot 'skill'
$stamp  = Get-Date -Format 'yyyy-MM-dd_HHmm'
$backup = Join-Path $env:USERPROFILE "UEFN_Backups\skill_fortnite-map-builder_${stamp}_pre-v3-install"

if (-not (Test-Path $src))   { throw "Folder 'skill' next to this script not found: $src" }
if (-not (Test-Path $skill)) { throw "Skill folder not found: $skill" }

New-Item -ItemType Directory -Force -Path (Split-Path $backup) | Out-Null
Copy-Item -Path $skill -Destination $backup -Recurse
Write-Host "Backup: $backup"

$files = Get-ChildItem -Path $src -Recurse -File
foreach ($f in $files) {
    $rel    = $f.FullName.Substring($src.Length).TrimStart('\')
    $target = Join-Path $skill $rel
    New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
    Copy-Item -Path $f.FullName -Destination $target -Force
}
Write-Host ("Installed {0} files into {1}" -f $files.Count, $skill)

$missing = @('references\genre-playbooks.md','references\device-cookbook.md','references\roblox-hits.md',
             'references\monetization.md','references\verse-gotchas.md','references\devices-and-assets.md',
             'references\testing-and-publishing.md') | Where-Object { -not (Test-Path (Join-Path $skill $_)) }
if ($missing) { Write-Warning ("These v2 files are referenced by v3 but missing on this PC: " + ($missing -join ', ')) }
else          { Write-Host "All v2 files that v3 points to are present." }
