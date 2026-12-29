from __future__ import annotations

import os
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT_DIR = SCRIPT_DIR.parent
SERVER_DIR = ROOT_DIR / "server"
LOG_PATH = SERVER_DIR / "server.log"
SERVER_PID_FILE = SERVER_DIR / "nh_mnk.pid"
WATCHDOG_PID_FILE = SERVER_DIR / "watchdog.pid"
STOP_FLAG_FILE = SERVER_DIR / ".stop_requested"

HOST = "127.0.0.1"
PORT = 8799
HEALTH_URL = f"http://{HOST}:{PORT}/api/health"


def is_port_open(port: int) -> bool:
    try:
        with socket.create_connection((HOST, port), timeout=0.4):
            return True
    except OSError:
        return False


def is_server_healthy() -> bool:
    if not is_port_open(PORT):
        return False
    try:
        req = urllib.request.Request(HEALTH_URL)
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        with opener.open(req, timeout=1.5) as resp:
            return resp.status == 200
    except Exception:
        return False


def _pythonw_exe() -> str:
    py_dir = Path(sys.executable).resolve().parent
    pythonw = py_dir / "pythonw.exe"
    return str(pythonw if pythonw.exists() else sys.executable)


def _win_creation_flags() -> int:
    if sys.platform != "win32":
        return 0
    return getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000) | getattr(
        subprocess, "CREATE_NEW_PROCESS_GROUP", 0x00000200
    )


def _rotate_log_if_large() -> None:
    try:
        if LOG_PATH.exists() and LOG_PATH.stat().st_size > 5 * 1024 * 1024:
            bak = SERVER_DIR / "server.log.old"
            if bak.exists():
                bak.unlink()
            LOG_PATH.replace(bak)
    except OSError:
        pass


def _write_log(msg: str) -> None:
    SERVER_DIR.mkdir(parents=True, exist_ok=True)
    ts = time.strftime("%Y-%m-%d %H:%M:%S")
    try:
        with open(LOG_PATH, "a", encoding="utf-8") as f:
            f.write(f"[{ts}] {msg}\n")
    except OSError:
        pass


def _pid_alive(pid: int) -> bool:
    if pid <= 0:
        return False
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def _another_watchdog_running() -> bool:
    if not WATCHDOG_PID_FILE.exists():
        return False
    try:
        existing = int(WATCHDOG_PID_FILE.read_text(encoding="ascii").strip())
    except (OSError, ValueError):
        return False
    return existing != os.getpid() and _pid_alive(existing)


def run_watchdog_daemon() -> None:
    """
    Persistent supervisor for NH MNK local server on 127.0.0.1:8799.
    - Runs detached from WMI (WmiPrvSE) and terminal Job Objects via Windows Scheduled Task.
    - Automatically restarts uvicorn if it exits unexpectedly (sleep/wake socket hiccup, crash, etc.).
    - Exits cleanly when server/.stop_requested is created by scripts/stop_background.ps1.
    """
    SERVER_DIR.mkdir(parents=True, exist_ok=True)

    if _another_watchdog_running():
        return

    try:
        if STOP_FLAG_FILE.exists():
            STOP_FLAG_FILE.unlink()
    except OSError:
        pass

    WATCHDOG_PID_FILE.write_text(str(os.getpid()), encoding="ascii")
    _write_log(f"Watchdog daemon started (PID: {os.getpid()})")

    exe = _pythonw_exe()
    flags = _win_creation_flags()
    child_env = os.environ.copy()
    child_env["NH_MNK_DETACHED"] = "1"
    child_env["PYTHONUNBUFFERED"] = "1"

    try:
        while not STOP_FLAG_FILE.exists():
            if is_port_open(PORT):
                time.sleep(3.0)
                continue

            _rotate_log_if_large()
            with open(LOG_PATH, "a", encoding="utf-8", buffering=1) as log_file:
                ts = time.strftime("%Y-%m-%d %H:%M:%S")
                log_file.write(
                    f"[{ts}] Watchdog starting uvicorn server.main:app on http://{HOST}:{PORT}\n"
                )
                log_file.flush()
                proc = subprocess.Popen(
                    [
                        exe,
                        "-m",
                        "uvicorn",
                        "server.main:app",
                        "--host",
                        HOST,
                        "--port",
                        str(PORT),
                        "--timeout-keep-alive",
                        "75",
                        "--no-use-colors",
                    ],
                    cwd=str(ROOT_DIR),
                    env=child_env,
                    stdin=subprocess.DEVNULL,
                    stdout=log_file,
                    stderr=log_file,
                    creationflags=flags,
                    close_fds=True,
                )
                try:
                    SERVER_PID_FILE.write_text(str(proc.pid), encoding="ascii")
                except OSError:
                    pass

                ret = proc.wait()
                ts_end = time.strftime("%Y-%m-%d %H:%M:%S")
                log_file.write(
                    f"[{ts_end}] NH MNK server exited (PID: {proc.pid}, code={ret})\n"
                )
                log_file.flush()

            if STOP_FLAG_FILE.exists():
                break
            time.sleep(2.0)
    finally:
        _write_log(f"Watchdog daemon stopping (PID: {os.getpid()})")
        try:
            if (
                WATCHDOG_PID_FILE.exists()
                and WATCHDOG_PID_FILE.read_text(encoding="ascii").strip() == str(os.getpid())
            ):
                WATCHDOG_PID_FILE.unlink()
        except OSError:
            pass


def main() -> None:
    if "--daemon" in sys.argv:
        run_watchdog_daemon()
        return

    if is_server_healthy():
        return

    exe = _pythonw_exe()
    flags = _win_creation_flags()
    subprocess.Popen(
        [exe, str(Path(__file__).resolve()), "--daemon"],
        cwd=str(ROOT_DIR),
        stdin=subprocess.DEVNULL,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=flags,
        close_fds=True,
    )


if __name__ == "__main__":
    main()
