$ErrorActionPreference = 'Stop'

$scriptPath = (Resolve-Path (Join-Path $PSScriptRoot 'backup-postgres.ps1')).Path
$powershellExe = Join-Path $PSHOME 'powershell.exe'
$currentUser = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$taskName = 'Music Diary PostgreSQL Backup'

if (Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue) {
  throw "A scheduled task named '$taskName' already exists. Inspect it before changing it."
}

$action = New-ScheduledTaskAction `
  -Execute $powershellExe `
  -Argument "-NoProfile -NonInteractive -ExecutionPolicy Bypass -File `"$scriptPath`""
$trigger = New-ScheduledTaskTrigger -Daily -At '8:00PM'
$principal = New-ScheduledTaskPrincipal `
  -UserId $currentUser `
  -LogonType Interactive `
  -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet `
  -StartWhenAvailable `
  -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries `
  -ExecutionTimeLimit (New-TimeSpan -Minutes 30) `
  -MultipleInstances IgnoreNew

Register-ScheduledTask `
  -TaskName $taskName `
  -Action $action `
  -Trigger $trigger `
  -Principal $principal `
  -Settings $settings `
  -Description 'Creates a verified PostgreSQL backup for Music Diary and retains the latest 30 copies.' | Out-Null

Write-Output "Registered '$taskName' to run daily at 8:00 PM for $currentUser."
