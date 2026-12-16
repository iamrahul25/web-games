"""Simple launcher menu for the Oolo Games site: the website and its backend together.

Usage:  python app.py

The backend runs on its own test database on this computer (npm run dev:local in backend/), so playing and signing in
here never changes real accounts. Servers of this project left over from before are stopped first. When another program
uses port 3000 or 4000 it is left alone: the next free port is used, and the website and the backend are told about it.
"""

import json
import os
import signal
import socket
import subprocess
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
BACKEND = os.path.join(ROOT, "backend")
IS_WINDOWS = os.name == "nt"
WEB_PORT = 3000
API_PORT = 4000
# How long the website waits for the backend. Longer than usual is the first run, which downloads MongoDB.
BACKEND_WAIT = 45


# ---- Ports and processes -------------------------------------------------------------------------------------------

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


def pick_port(name: str, wanted: int, tries: int = 50) -> int:
    for port in range(wanted, wanted + tries):
        if port_is_free(port):
            if port != wanted:
                print(f"Port {wanted} is used by another program, so the {name} runs on port {port}.")
            return port
    raise RuntimeError(f"No free port found between {wanted} and {wanted + tries - 1}.")


def node_processes() -> list[tuple[int, str]]:
    """(pid, command line) of every running Node.js process."""
    if IS_WINDOWS:
        script = (
            "[Console]::OutputEncoding = [Text.Encoding]::UTF8; "
            "ConvertTo-Json -Compress @(Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Select-Object ProcessId, CommandLine)"
        )
        out = subprocess.run(["powershell", "-NoProfile", "-Command", script], capture_output=True, text=True, encoding="utf-8").stdout
        try:
            return [(p["ProcessId"], p["CommandLine"] or "") for p in json.loads(out or "[]")]
        except ValueError:
            return []
    out = subprocess.run(["ps", "-eo", "pid=,args="], capture_output=True, text=True).stdout
    rows = (line.strip().split(None, 1) for line in out.splitlines())
    return [(int(row[0]), row[1]) for row in rows if len(row) == 2 and "node" in row[1]]


def is_ours(command: str) -> bool:
    """A dev server of this project. Next.js allows only one per folder, and the test database only one backend."""
    command = command.replace("\\", "/").lower()
    root = ROOT.replace("\\", "/").lower() + "/"
    website = root + "node_modules/next/dist/server/lib/start-server" in command or (root in command and "next/dist/bin/next" in command and " dev" in command)
    return website or "scripts/dev-local.js" in command


def stop_tree(pid: int) -> None:
    if IS_WINDOWS:
        subprocess.run(["taskkill", "/PID", str(pid), "/T", "/F"], capture_output=True)
        return
    try:
        os.kill(pid, signal.SIGTERM)
    except OSError:
        pass


def stop_old_servers() -> None:
    old = [pid for pid, command in node_processes() if is_ours(command)]
    if not old:
        return
    print("Stopping the Oolo servers that were still running...")
    for pid in old:
        stop_tree(pid)
    # A stopped server's port takes a moment to come free.
    for _ in range(20):
        if port_is_free(WEB_PORT) and port_is_free(API_PORT):
            break
        time.sleep(0.25)


# ---- Running the app -----------------------------------------------------------------------------------------------

def install(folder: str, name: str) -> bool:
    if os.path.isdir(os.path.join(folder, "node_modules")):
        return True
    print(f"Installing what the {name} needs (first run)...")
    try:
        if subprocess.call(["npm.cmd" if IS_WINDOWS else "npm", "install"], cwd=folder) == 0:
            return True
        print("npm install failed.")
    except FileNotFoundError:
        print("npm was not found. Install Node.js from https://nodejs.org and try again.")
    return False


def start(folder: str, script: str, *args: str, env: dict[str, str]) -> subprocess.Popen:
    # Node directly, not npm: on Windows npm is a batch file, which asks "Terminate batch job (Y/N)?" on Ctrl+C.
    return subprocess.Popen(["node", os.path.join(folder, *script.split("/")), *args], cwd=folder, env={**os.environ, **env})


def wait_for_backend(server: subprocess.Popen, port: int) -> bool:
    end = time.monotonic() + BACKEND_WAIT
    while time.monotonic() < end and server.poll() is None:
        try:
            with urllib.request.urlopen(f"http://localhost:{port}/api/health", timeout=2) as reply:
                if reply.status == 200:
                    return True
        except OSError:
            time.sleep(0.3)
    return False


def stop_all(servers: list[subprocess.Popen]) -> None:
    """Ctrl+C reaches the servers too: give them time to close, then make sure."""
    end = time.monotonic() + 10
    while any(s.poll() is None for s in servers) and time.monotonic() < end:
        try:
            time.sleep(0.1)
        except KeyboardInterrupt:
            break
    for s in servers:
        if s.poll() is None:
            stop_tree(s.pid)


def run_app() -> None:
    if not install(ROOT, "website") or not install(BACKEND, "backend"):
        return
    stop_old_servers()
    web = pick_port("website", WEB_PORT)
    api = pick_port("backend", API_PORT)
    if web != WEB_PORT:
        print(f"Google sign-in only works on port {WEB_PORT}. Close the other program to sign in.")

    servers: list[subprocess.Popen] = []
    try:
        print(f"\nStarting the backend at http://localhost:{api}")
        # Only the website's own address may call the backend, and the website must know where the backend is.
        backend = start(BACKEND, "scripts/dev-local.js", env={"PORT": str(api), "CORS_ORIGINS": f"http://localhost:{web}"})
        servers.append(backend)
        backend_up = wait_for_backend(backend, api)
        if not backend_up and backend.poll() is None:
            print("The backend is taking long. The website starts now; reload it when the backend is ready.")

        print(f"\nStarting the website at http://localhost:{web}  (press Ctrl+C to stop both)\n")
        website = start(ROOT, "node_modules/next/dist/bin/next", "dev", "-p", str(web), env={"NEXT_PUBLIC_API_URL": f"http://localhost:{api}"})
        servers.append(website)

        warned = False
        while website.poll() is None:
            if backend.poll() is not None and not warned:
                warned = True
                print("\nThe backend stopped (see its message above). Games still work; sign-in and leaderboards do not.\n")
            time.sleep(0.3)
        # The website stopped by itself, so nobody told the backend.
        if backend.poll() is None:
            stop_tree(backend.pid)
    except FileNotFoundError:
        print("Node.js was not found. Install it from https://nodejs.org and try again.")
    except KeyboardInterrupt:
        pass
    finally:
        stop_all(servers)
    print("\nApp stopped.")


def main() -> None:
    while True:
        print("\n==== Oolo Games ====")
        print("1. Run the app (website + backend)")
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
            except RuntimeError as error:
                print(error)
        elif choice == "0":
            break
        else:
            print("Invalid option, please enter 1 or 0.")
    # Another Ctrl+C while Python closes would only print an error.
    signal.signal(signal.SIGINT, signal.SIG_IGN)
    print("Bye!")


if __name__ == "__main__":
    sys.exit(main())
