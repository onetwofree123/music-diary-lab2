[CmdletBinding()]
param(
  [string]$BackupDirectory = (Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Music Diary Backups')
)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$resolvedBackupDirectory = [System.IO.Path]::GetFullPath($BackupDirectory)
$rootPrefix = $repoRoot.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
if (
  $resolvedBackupDirectory.TrimEnd([System.IO.Path]::DirectorySeparatorChar).Equals($repoRoot.TrimEnd([System.IO.Path]::DirectorySeparatorChar), [System.StringComparison]::OrdinalIgnoreCase) -or
  $resolvedBackupDirectory.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)
) {
  throw 'Backup directory must be outside the repository.'
}

$envPath = Join-Path $repoRoot '.env'
if (-not (Test-Path -LiteralPath $envPath -PathType Leaf)) {
  throw "Project .env file not found: $envPath"
}

$dbNameLine = Get-Content -LiteralPath $envPath | Where-Object { $_ -match '^\s*DB_NAME\s*=' } | Select-Object -First 1
if (-not $dbNameLine -or $dbNameLine -notmatch '^\s*DB_NAME\s*=\s*["'']?([A-Za-z0-9_]+)') {
  throw 'DB_NAME is missing or invalid in .env.'
}
$dbName = $Matches[1]

$docker = Get-Command docker.exe -ErrorAction Stop
$dockerExe = $docker.Source
$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$containerPath = "/tmp/music-diary-$timestamp.dump"
$temporaryPath = Join-Path $resolvedBackupDirectory "music-diary-$timestamp.dump.partial"
$finalPath = Join-Path $resolvedBackupDirectory "music-diary-$timestamp.dump"
$logPath = Join-Path $resolvedBackupDirectory 'backup.log'

New-Item -ItemType Directory -Path $resolvedBackupDirectory -Force | Out-Null
function Write-BackupLog([string]$Message) {
  Add-Content -LiteralPath $logPath -Encoding UTF8 -Value "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') $Message"
}
function Invoke-Docker([string[]]$Arguments) {
  $savedErrorActionPreference = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    & $dockerExe @Arguments 2>&1 | Out-Null
    $dockerExitCode = $LASTEXITCODE
  }
  finally {
    $ErrorActionPreference = $savedErrorActionPreference
  }
  if ($dockerExitCode -ne 0) {
    throw "Docker command failed with exit code $dockerExitCode."
  }
}

$previousLocation = Get-Location
try {
  Set-Location -LiteralPath $repoRoot
  Write-BackupLog 'Backup started.'

  try {
    Invoke-Docker @('compose', 'exec', '-T', 'postgres', 'pg_isready', '-U', 'postgres', '-d', $dbName)
  }
  catch { throw 'PostgreSQL is not ready. Start Docker Compose and retry.' }

  Invoke-Docker @('compose', 'exec', '-T', 'postgres', 'pg_dump', '-U', 'postgres', '-d', $dbName, '-Fc', '-f', $containerPath)

  Invoke-Docker @('compose', 'cp', "postgres:$containerPath", $temporaryPath)
  if (-not (Test-Path -LiteralPath $temporaryPath -PathType Leaf)) {
    throw 'Could not copy the database archive from the PostgreSQL container.'
  }
  if ((Get-Item -LiteralPath $temporaryPath).Length -lt 100) {
    throw 'The database archive is unexpectedly small; keeping existing backups unchanged.'
  }

  try {
    Invoke-Docker @('compose', 'exec', '-T', 'postgres', 'pg_restore', '--list', $containerPath)
  }
  catch { throw 'Archive validation failed; keeping existing backups unchanged.' }

  Move-Item -LiteralPath $temporaryPath -Destination $finalPath

  $oldBackups = Get-ChildItem -LiteralPath $resolvedBackupDirectory -Filter 'music-diary-*.dump' -File |
    Sort-Object LastWriteTime -Descending |
    Select-Object -Skip 30
  foreach ($oldBackup in $oldBackups) {
    Remove-Item -LiteralPath $oldBackup.FullName -Force
  }
  Write-BackupLog "Backup verified: $([System.IO.Path]::GetFileName($finalPath)); removed $($oldBackups.Count) backup(s) beyond the 30-copy retention limit."
}
catch {
  if (Test-Path -LiteralPath $temporaryPath -PathType Leaf) {
    Remove-Item -LiteralPath $temporaryPath -Force
  }
  Write-BackupLog "Backup failed: $($_.Exception.Message)"
  throw
}
finally {
  try { Invoke-Docker @('compose', 'exec', '-T', 'postgres', 'rm', '-f', $containerPath) } catch { }
  Set-Location -LiteralPath $previousLocation
}
