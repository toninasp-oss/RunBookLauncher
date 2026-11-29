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
  'href="./manifest.webmanifest"',
  'href="./icon-192.png"',
  'grid-template-columns: repeat(2, minmax(0, 1fr))',
  'commandStatus.dataset.status = command.status',
  'radial-gradient(circle at 92% -8%',
  'let isLaunching = false;',
  'window.addEventListener(''pageshow'', resetLaunchState);',
  'window.addEventListener(''focus'', resetLaunchState);',
  'document.addEventListener(''visibilitychange'', resetOnVisible);',
  '<details class="secondary-actions">',
  '<summary>その他の操作</summary>',
  "button.addEventListener('click', () => launchFromTile(command.id));",
  'renderCommandButtons();',
  "const projectUrl = 'https://chatgpt.com/g/g-p-6b0aeba5fde88191a37098374e9f1b0e/project'",
  'window.location.assign(projectUrl)'
  ,'id="settings-toggle"'
  ,'id="custom-command-form"'
  ,'const customStorageKey = ''runbook-launcher.custom-commands'';'
  ,'schemaVersion: customSchemaVersion'
  ,'localStorage.setItem(customStorageKey'
  ,'function deleteCustomCommand(commandId)'
)

foreach ($requirement in $requirements) {
  if (-not $html.Contains($requirement)) {
    throw "Missing requirement: $requirement"
  }
}

Write-Output 'PASS: static requirements verified.'
