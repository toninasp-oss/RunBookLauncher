$ErrorActionPreference = 'Stop'

$html = Get-Content -Raw (Join-Path $PSScriptRoot 'index.html')
$requirements = @(
  "const command = '1570'",
  'navigator.share({ text: command })',
  'navigator.clipboard.writeText(command)',
  'id="share"',
  'id="copy"',
  'id="open-project"',
  "const projectUrl = 'https://chatgpt.com/g/g-p-6b0aeba5fde88191a37098374e9f1b0e/project'",
  'window.location.assign(projectUrl)'
)

foreach ($requirement in $requirements) {
  if (-not $html.Contains($requirement)) {
    throw "Missing requirement: $requirement"
  }
}

Write-Output 'PASS: static requirements verified.'
