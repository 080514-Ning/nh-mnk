# NH MNK - Persistent Watchdog Local Server Launcher (Windows)
# Uses a user-level Windows Scheduled Task + Python watchdog daemon (scripts/nh_mnk_daemon.pyw)
# so the server is completely independent of WmiPrvSE idle recycling and terminal Job Objects.

$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $ScriptDir
$DaemonScript = Join-Path $RootDir 'scripts\nh_mnk_daemon.pyw'
$PidFile = Join-Path $RootDir 'server\nh_mnk.pid'
$WatchdogPidFile = Join-Path $RootDir 'server\watchdog.pid'
$StopFlagFile = Join-Path $RootDir 'server\.stop_requested'
$LogFile = Join-Path $RootDir 'server\server.log'
$HealthUrl = 'http://127.0.0.1:8799/api/health'
$TaskName = 'NH_MNK_LocalServer'

function Test-ServerHealthy {
    try {
        $resp = Invoke-WebRequest -Uri $HealthUrl -UseBasicParsing -TimeoutSec 2
        return ($resp.StatusCode -eq 200)
    } catch {
        return $false
    }
}

function Test-WatchdogAlive {
    if (-not (Test-Path $WatchdogPidFile)) { return $false }
    $raw = (Get-Content $WatchdogPidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
    if ($raw -match '^\d+$') {
        $proc = Get-Process -Id ([int]$raw) -ErrorAction SilentlyContinue
        return ($null -ne $proc)
    }
    return $false
}

if ((Test-ServerHealthy) -and (Test-WatchdogAlive)) {
    $existingPid = if (Test-Path $PidFile) { (Get-Content $PidFile -ErrorAction SilentlyContinue | Select-Object -First 1) } else { 'unknown' }
    $existingWd = (Get-Content $WatchdogPidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
    Write-Output "NH MNK already running and supervised on $HealthUrl (Server PID: $existingPid, Watchdog PID: $existingWd)"
    exit 0
}

# Locate pythonw.exe (preferred for silent background daemon) with fallback to python.exe
$PythonExe = $null
$pythonwCmd = Get-Command pythonw.exe -ErrorAction SilentlyContinue
if ($pythonwCmd -and (Test-Path $pythonwCmd.Source)) {
    $PythonExe = $pythonwCmd.Source
} else {
    $pythonCmd = Get-Command python.exe -ErrorAction SilentlyContinue
    if ($pythonCmd -and (Test-Path $pythonCmd.Source)) {
        $candidatePythonw = Join-Path (Split-Path -Parent $pythonCmd.Source) 'pythonw.exe'
        if (Test-Path $candidatePythonw) {
            $PythonExe = $candidatePythonw
        } else {
            $PythonExe = $pythonCmd.Source
        }
    }
}

if (-not $PythonExe) {
    Write-Error 'Could not find pythonw.exe or python.exe on PATH.'
    exit 1
}

# Clear any prior stop flag
if (Test-Path $StopFlagFile) {
    Remove-Item $StopFlagFile -Force -ErrorAction SilentlyContinue
}

$Timestamp = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
Add-Content -Path $LogFile -Value "[$Timestamp] Launching NH MNK via Scheduled Task ($TaskName) -> $PythonExe" -Encoding UTF8

$LaunchedViaTask = $false

try {
    $Action = New-ScheduledTaskAction `
        -Execute $PythonExe `
        -Argument "`"$DaemonScript`" --daemon" `
        -WorkingDirectory $RootDir

    $Trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME

    $Settings = New-ScheduledTaskSettingsSet `
        -AllowStartIfOnBatteries `
        -DontStopIfGoingOnBatteries `
        -ExecutionTimeLimit ([TimeSpan]::Zero) `
        -MultipleInstances IgnoreNew `
        -RestartCount 999 `
        -RestartInterval (New-TimeSpan -Minutes 1) `
        -StartWhenAvailable `
        -Hidden

    $Principal = New-ScheduledTaskPrincipal `
        -UserId "$env:USERDOMAIN\$env:USERNAME" `
        -LogonType Interactive `
        -RunLevel Limited

    Register-ScheduledTask `
        -TaskName $TaskName `
        -Action $Action `
        -Trigger $Trigger `
        -Settings $Settings `
        -Principal $Principal `
        -Description 'NH MNK local medical physiology workbench persistent watchdog server (127.0.0.1:8799)' `
        -Force | Out-Null

    Start-ScheduledTask -TaskName $TaskName
    $LaunchedViaTask = $true
} catch {
    Add-Content -Path $LogFile -Value "[$Timestamp] ScheduledTask registration/start failed: $($_.Exception.Message)" -Encoding UTF8
    $LaunchedViaTask = $false
}

# Fallback only if Task Scheduler is unavailable in the environment
if (-not $LaunchedViaTask) {
    Start-Process -FilePath $PythonExe `
        -ArgumentList "`"$DaemonScript`" --daemon" `
        -WorkingDirectory $RootDir `
        -WindowStyle Hidden | Out-Null
}

# Wait up to 10 seconds for /api/health to respond 200 OK
$Ready = $false
for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 250
    if (Test-ServerHealthy) {
        $Ready = $true
        break
    }
}

if (-not $Ready) {
    Write-Error "NH MNK server did not become healthy on $HealthUrl within 10s. Check $LogFile."
    exit 1
}

$serverPid = if (Test-Path $PidFile) { (Get-Content $PidFile -ErrorAction SilentlyContinue | Select-Object -First 1) } else { 'unknown' }
$watchdogPid = if (Test-Path $WatchdogPidFile) { (Get-Content $WatchdogPidFile -ErrorAction SilentlyContinue | Select-Object -First 1) } else { 'unknown' }
$mode = if ($LaunchedViaTask) { "ScheduledTask:$TaskName" } else { 'DirectFallback' }
Write-Output "NH MNK started ($mode) on $HealthUrl (Server PID: $serverPid, Watchdog PID: $watchdogPid)"
exit 0
