param([string]$OutputDirectory = 'docs/khadok/portal-runtime-qa')
$ErrorActionPreference = 'Stop'
$workspace = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $workspace
$listeners = @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in @(5210,4317,4318) } | ForEach-Object {
  $process = Get-CimInstance Win32_Process -Filter "ProcessId=$($_.OwningProcess)" -ErrorAction SilentlyContinue
  [ordered]@{ address=$_.LocalAddress; port=$_.LocalPort; processId=$_.OwningProcess; command=$process.CommandLine }
})
$report = [ordered]@{
  measuredAt=[DateTime]::UtcNow.ToString('o')
  workspace=$workspace
  branch=(& git branch --show-current | Out-String).Trim()
  head=(& git rev-parse HEAD | Out-String).Trim()
  node=(Get-Command node).Source
  nodeVersion=(& node --version | Out-String).Trim()
  npm=(Get-Command npm.cmd).Source
  npmVersion=(& npm.cmd --version | Out-String).Trim()
  dependencies=(& npm.cmd ls --depth=0 --json | Out-String | ConvertFrom-Json)
  listeners=$listeners
  canonicalUrl='http://localhost:5210/?renderer=canvas'
  dependencyReinstallPerformed=$false
  persistentPathChangesPerformed=$false
}
$directory=Join-Path $workspace $OutputDirectory
New-Item -ItemType Directory -Path $directory -Force | Out-Null
[IO.File]::WriteAllText((Join-Path $directory 'windows-runtime.json'),($report | ConvertTo-Json -Depth 10),[Text.UTF8Encoding]::new($false))
$report | ConvertTo-Json -Depth 5
