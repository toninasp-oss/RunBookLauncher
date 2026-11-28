$ErrorActionPreference = 'Stop'

$html = Get-Content -Raw (Join-Path $PSScriptRoot 'index.html')
$requirements = @(
  "const command = '1570'",
  'navigator.share({ text: command })',
  'navigator.clipboard.writeText(command)',
  'id="share"',
  'id="copy"'
)

foreach ($requirement in $requirements) {
  if (-not $html.Contains($requirement)) {
    throw "Missing requirement: $requirement"
  }
}

Write-Output 'PASS: static requirements verified.'
