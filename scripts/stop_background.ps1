# NH MNK - Stop Persistent Watchdog & Local Server
$ErrorActionPreference = 'SilentlyContinue'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $ScriptDir
$PidFile = Join-Path $RootDir 'server\nh_mnk.pid'
$WatchdogPidFile = Join-Path $RootDir 'server\watchdog.pid'
$StopFlagFile = Join-Path $RootDir 'server\.stop_requested'
$TaskName = 'NH_MNK_LocalServer'

$StoppedAny = $false

# 1. Signal watchdog daemon not to restart uvicorn
Set-Content -Path $StopFlagFile -Value "stop" -Encoding Ascii -NoNewline

# 2. Stop Scheduled Task if registered & running
$task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
if ($task -and $task.State -eq 'Running') {
    Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    $StoppedAny = $true
}

# 3. Stop watchdog process from PID file
if (Test-Path $WatchdogPidFile) {
    $rawWd = (Get-Content $WatchdogPidFile | Select-Object -First 1)
    if ($rawWd -match '^\d+$') {
        $wdPid = [int]$rawWd
        $wdProc = Get-Process -Id $wdPid -ErrorAction SilentlyContinue
        if ($wdProc) {
            Stop-Process -Id $wdPid -Force -ErrorAction SilentlyContinue
            Write-Output "Stopped NH MNK watchdog (PID: $wdPid)"
            $StoppedAny = $true
        }
    }
    Remove-Item $WatchdogPidFile -Force -ErrorAction SilentlyContinue
}

# 4. Stop uvicorn server from PID file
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

# 5. Safety net: kill any stray nh_mnk_daemon.pyw or port 8799 listener
$strayDaemons = Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match 'nh_mnk_daemon\.pyw' }
foreach ($p in $strayDaemons) {
    Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
    Write-Output "Stopped stray NH MNK watchdog (PID: $($p.ProcessId))"
    $StoppedAny = $true
}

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
