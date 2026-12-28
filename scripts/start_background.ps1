# NH MNK - Detached Always-On Local Server Launcher (Windows)
# Starts server/main.py detached from the calling shell/agent process tree on http://127.0.0.1:8799.

$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $ScriptDir
$ServerScript = Join-Path $RootDir 'server\main.py'
$PidFile = Join-Path $RootDir 'server\nh_mnk.pid'
$LogFile = Join-Path $RootDir 'server\server.log'
$HealthUrl = 'http://127.0.0.1:8799/api/health'

function Test-ServerHealthy {
    try {
        $resp = Invoke-WebRequest -Uri $HealthUrl -UseBasicParsing -TimeoutSec 2
        return ($resp.StatusCode -eq 200)
    } catch {
        return $false
    }
}

if (Test-ServerHealthy) {
    $existingPid = if (Test-Path $PidFile) { (Get-Content $PidFile -ErrorAction SilentlyContinue | Select-Object -First 1) } else { 'unknown' }
    Write-Output "NH MNK already running and healthy on $HealthUrl (PID: $existingPid)"
    exit 0
}

# Locate pythonw.exe (preferred for silent background daemon) with fallback to python.exe
$PythonExe = $null
$UseHiddenFallback = $false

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
            $UseHiddenFallback = $true
        }
    }
}

if (-not $PythonExe) {
    Write-Error 'Could not find pythonw.exe or python.exe on PATH.'
    exit 1
}

$Timestamp = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
Add-Content -Path $LogFile -Value "[$Timestamp] Launching detached NH MNK server via $PythonExe" -Encoding UTF8

$LaunchedPid = $null

# Primary method: WMI Win32_Process.Create spawns under WmiPrvSE, completely detached from the parent shell/Job Object.
try {
    $CommandLine = "`"$PythonExe`" `"$ServerScript`""
    $StartupConfig = New-CimInstance -ClassName Win32_ProcessStartup -Property @{ ShowWindow = [uint16]0 } -ClientOnly

    $Result = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{
        CommandLine               = $CommandLine
        CurrentDirectory          = $RootDir
        ProcessStartupInformation = $StartupConfig
    }
    if ($Result.ReturnValue -eq 0 -and $Result.ProcessId) {
        $LaunchedPid = [int]$Result.ProcessId
    } else {
        Add-Content -Path $LogFile -Value "[$Timestamp] Win32_Process.Create returned code $($Result.ReturnValue)" -Encoding UTF8
    }
} catch {
    Add-Content -Path $LogFile -Value "[$Timestamp] Win32_Process.Create error: $($_.Exception.Message)" -Encoding UTF8
    $LaunchedPid = $null
}

# Fallback method: Start-Process hidden
if (-not $LaunchedPid) {
    $proc = Start-Process -FilePath $PythonExe `
        -ArgumentList "`"$ServerScript`"" `
        -WorkingDirectory $RootDir `
        -WindowStyle Hidden `
        -PassThru
    $LaunchedPid = $proc.Id
}

Set-Content -Path $PidFile -Value "$LaunchedPid" -Encoding Ascii -NoNewline

# Wait up to 8 seconds for /api/health to respond 200 OK
$Ready = $false
for ($i = 0; $i -lt 32; $i++) {
    Start-Sleep -Milliseconds 250
    if (Test-ServerHealthy) {
        $Ready = $true
        break
    }
}

if (-not $Ready) {
    Write-Error "NH MNK server (PID $LaunchedPid) did not become healthy on $HealthUrl within 8s. Check $LogFile."
    exit 1
}

Write-Output "NH MNK started detached on $HealthUrl (PID: $LaunchedPid)"
exit 0
