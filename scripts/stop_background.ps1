# NH MNK - Stop Detached Background Local Server
$ErrorActionPreference = 'SilentlyContinue'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $ScriptDir
$PidFile = Join-Path $RootDir 'server\nh_mnk.pid'

$StoppedAny = $false

if (Test-Path $PidFile) {
    $rawPid = (Get-Content $PidFile | Select-Object -First 1)
    if ($rawPid -match '^\d+$') {
        $targetPid = [int]$rawPid
        $proc = Get-Process -Id $targetPid -ErrorAction SilentlyContinue
        if ($proc) {
            Stop-Process -Id $targetPid -Force -ErrorAction SilentlyContinue
            Write-Output "Stopped NH MNK server from PID file (PID: $targetPid)"
            $StoppedAny = $true
        }
    }
    Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
}

# Also check any listening process on TCP port 8799 as a safety net
$listeners = Get-NetTCPConnection -LocalPort 8799 -State Listen -ErrorAction SilentlyContinue
foreach ($conn in $listeners) {
    $ownerPid = $conn.OwningProcess
    if ($ownerPid -and $ownerPid -gt 0) {
        Stop-Process -Id $ownerPid -Force -ErrorAction SilentlyContinue
        Write-Output "Stopped listener on port 8799 (PID: $ownerPid)"
        $StoppedAny = $true
    }
}

if (-not $StoppedAny) {
    Write-Output 'NH MNK server was not running on port 8799.'
}
exit 0
