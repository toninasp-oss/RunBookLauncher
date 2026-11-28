$ErrorActionPreference = 'Stop'

$html = Get-Content -Raw (Join-Path $PSScriptRoot 'index.html')
$requirements = @(
  "let selectedCommand = '1570'",
  'navigator.share({ text: selectedCommand })',
  'navigator.clipboard.writeText(selectedCommand)',
  'id="share"',
  'id="copy"',
  'id="open-project"',
  'data-command="1570"',
  'data-command="帰宅"',
  'commandButtons.forEach((button) => {',
  "const projectUrl = 'https://chatgpt.com/g/g-p-6b0aeba5fde88191a37098374e9f1b0e/project'",
  'window.location.assign(projectUrl)'
)

foreach ($requirement in $requirements) {
  if (-not $html.Contains($requirement)) {
    throw "Missing requirement: $requirement"
  }
}

Write-Output 'PASS: static requirements verified.'
