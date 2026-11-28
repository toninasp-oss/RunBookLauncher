$ErrorActionPreference = 'Stop'

$html = Get-Content -Raw (Join-Path $PSScriptRoot 'index.html')
$requirements = @(
  'const commands = [',
  "{ id: '1570'",
  "{ id: 'home'",
  "{ id: 'development-priority'",
  'navigator.share({ text: selectedCommand.text })',
  'navigator.clipboard.writeText(selectedCommand.text)',
  'id="share"',
  'id="copy"',
  'id="open-project"',
  'renderCommandButtons();',
  "const projectUrl = 'https://chatgpt.com/g/g-p-6b0aeba5fde88191a37098374e9f1b0e/project'",
  'window.location.assign(projectUrl)'
)

foreach ($requirement in $requirements) {
  if (-not $html.Contains($requirement)) {
    throw "Missing requirement: $requirement"
  }
}

Write-Output 'PASS: static requirements verified.'
