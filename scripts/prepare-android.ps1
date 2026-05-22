$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$www = Join-Path $root "www"

if (-not [System.IO.Directory]::Exists($www)) {
  New-Item -ItemType Directory -Path $www | Out-Null
}

Get-ChildItem -LiteralPath $www -Force | Remove-Item -Recurse -Force

$entries = @(
  "index.html",
  "manifest.webmanifest",
  "service-worker.js",
  "assets",
  "src"
)

foreach ($entry in $entries) {
  $source = Join-Path $root $entry
  $target = Join-Path $www $entry
  if ([System.IO.Directory]::Exists($source)) {
    Copy-Item -LiteralPath $source -Destination $target -Recurse
  } elseif ([System.IO.File]::Exists($source)) {
    Copy-Item -LiteralPath $source -Destination $target
  }
}

Write-Host "Arquivos Android preparados em $www"
