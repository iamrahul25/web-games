"""Simple launcher menu for the Oolo Games site.

Usage:  python app.py
"""

import json
import os
import socket
import subprocess
import sys
import webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))
IS_WINDOWS = os.name == "nt"
DEFAULT_PORT = 3000
# Next.js writes this while a dev server runs; only one is allowed per project folder.
DEV_LOCK = os.path.join(ROOT, ".next", "dev", "lock")


def run_npm(*args: str) -> int:
    """Run an npm command in the project folder and return its exit code."""
    npm = "npm.cmd" if IS_WINDOWS else "npm"
    try:
        return subprocess.call([npm, *args], cwd=ROOT)
    except FileNotFoundError:
        print("npm was not found. Install Node.js from https://nodejs.org and try again.")
        return 1


def port_is_free(port: int) -> bool:
    for host in ("127.0.0.1", "::1"):
        family = socket.AF_INET6 if ":" in host else socket.AF_INET
        try:
            with socket.socket(family, socket.SOCK_STREAM) as s:
                s.settimeout(0.3)
                if s.connect_ex((host, port)) == 0:
                    return False
        except OSError:
            pass
    return True


def find_free_port(start: int = DEFAULT_PORT, tries: int = 50) -> int:
    for port in range(start, start + tries):
        if port_is_free(port):
            return port
    raise RuntimeError(f"No free port found between {start} and {start + tries - 1}.")


def pid_alive(pid: int) -> bool:
    if IS_WINDOWS:
        out = subprocess.run(["tasklist", "/FI", f"PID eq {pid}", "/NH"], capture_output=True, text=True).stdout
        return str(pid) in out
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def node_listeners(start: int = DEFAULT_PORT, tries: int = 50) -> list[tuple[int, int]]:
    """(port, pid) pairs for node processes listening on ports start..start+tries (Windows)."""
    out = subprocess.run(["netstat", "-ano", "-p", "TCP"], capture_output=True, text=True).stdout
    found: dict[int, int] = {}
    for line in out.splitlines():
        parts = line.split()
        if len(parts) >= 5 and parts[3] == "LISTENING":
            try:
                port = int(parts[1].rsplit(":", 1)[1])
                pid = int(parts[4])
            except ValueError:
                continue
            if start <= port < start + tries and port not in found:
                found[port] = pid
    result = []
    for port, pid in sorted(found.items()):
        name = subprocess.run(["tasklist", "/FI", f"PID eq {pid}", "/NH"], capture_output=True, text=True).stdout
        if "node" in name.lower():
            result.append((port, pid))
    return result


def running_server() -> dict | None:
    """Info about a dev server already running for this project, if any."""
    if not os.path.exists(DEV_LOCK):
        return None
    try:
        with open(DEV_LOCK, encoding="utf-8") as f:
            info = json.load(f)
    except PermissionError:
        # Windows: the running server holds the lock file open, so it can't be read.
        # Fall back to the node process listening on a dev port.
        listeners = node_listeners() if IS_WINDOWS else []
        if not listeners:
            return {"pid": None, "appUrl": None}
        port, pid = listeners[0]
        return {"pid": pid, "port": port, "appUrl": f"http://localhost:{port}"}
    except (OSError, ValueError):
        return None
    pid = info.get("pid")
    if isinstance(pid, int) and pid_alive(pid):
        return info
    return None


def stop_server(pid: int) -> None:
    if IS_WINDOWS:
        subprocess.run(["taskkill", "/PID", str(pid), "/T", "/F"], capture_output=True)
    else:
        os.kill(pid, 15)


def start_server() -> None:
    port = find_free_port()
    if port != DEFAULT_PORT:
        print(f"Port {DEFAULT_PORT} is busy, using port {port} instead.")
    print(f"\nStarting the app at http://localhost:{port}  (press Ctrl+C to stop)\n")
    try:
        run_npm("run", "dev", "--", "-p", str(port))
    except KeyboardInterrupt:
        pass
    print("\nApp stopped.")


def run_app() -> None:
    if not os.path.isdir(os.path.join(ROOT, "node_modules")):
        print("Installing dependencies (first run)...")
        if run_npm("install") != 0:
            print("npm install failed.")
            return

    info = running_server()
    if info and not info.get("pid"):
        print("\nThe app is already running in another window, but its address could not be found.")
        print("Close that window (or stop it with Ctrl+C there) and try again.")
        return
    if info:
        url = info.get("appUrl") or f"http://localhost:{info.get('port')}"
        print(f"\nThe app is already running at {url} (PID {info['pid']}).")
        print("1. Open it in the browser")
        print("2. Stop it and start a new one")
        print("0. Back")
        choice = input("Choose an option: ").strip()
        if choice == "1":
            webbrowser.open(url)
        elif choice == "2":
            stop_server(info["pid"])
            print("Stopped the old server.")
            start_server()
        return

    start_server()


def main() -> None:
    while True:
        print("\n==== Oolo Games ====")
        print("1. Run the app")
        print("0. Exit")
        try:
            choice = input("Choose an option: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break
        if choice == "1":
            try:
                run_app()
            except (EOFError, KeyboardInterrupt):
                print()
        elif choice == "0":
            break
        else:
            print("Invalid option, please enter 1 or 0.")
    print("Bye!")


if __name__ == "__main__":
    sys.exit(main())
