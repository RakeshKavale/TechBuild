import os
import sys
import subprocess
import time
import shutil
from pathlib import Path

ROOT = Path(__file__).parent
FRONTEND = ROOT / 'techbuild-frontend'
BACKEND = ROOT / 'techbuild-backend'
VENV = BACKEND / 'venv'

IS_WIN = os.name == 'nt'
PY = sys.executable or 'python'


def run(cmd, cwd=None, check=True):
    print(f"$ {' '.join(cmd)} (cwd={cwd})")
    subprocess.run(cmd, cwd=cwd, check=check)


def ensure_backend_ready():
    # Create venv if missing
    if not VENV.exists():
        run([PY, '-m', 'venv', 'venv'], cwd=str(BACKEND))
    # Install requirements if needed
    req = BACKEND / 'requirements.txt'
    pip = VENV / ('Scripts' if IS_WIN else 'bin') / 'pip'
    run([str(pip), 'install', '-r', str(req)], cwd=str(BACKEND))


def ensure_frontend_ready():
    # Install npm deps if node_modules missing
    node_modules = FRONTEND / 'node_modules'
    if not node_modules.exists():
        npm = 'npm.cmd' if IS_WIN else 'npm'
        run([npm, 'install'], cwd=str(FRONTEND))


def start_backend():
    vpy = VENV / ('Scripts' if IS_WIN else 'bin') / ('python.exe' if IS_WIN else 'python')
    cmd = [str(vpy), '-m', 'uvicorn', 'app.main:app', '--reload', '--port', '8000']
    return subprocess.Popen(cmd, cwd=str(BACKEND))


def start_frontend():
    npm = 'npm.cmd' if IS_WIN else 'npm'
    # Vite will auto-pick a free port if 5173 is busy
    cmd = [npm, 'run', 'dev']
    return subprocess.Popen(cmd, cwd=str(FRONTEND), shell=False)


def main():
    print('Preparing backend...')
    ensure_backend_ready()
    print('Preparing frontend...')
    ensure_frontend_ready()

    print('Starting backend (http://127.0.0.1:8000)...')
    be = start_backend()
    time.sleep(1.0)

    print('Starting frontend (http://localhost:5173)...')
    fe = start_frontend()

    try:
        print('\nBoth servers started. Press Ctrl+C to stop.')
        be.wait()
    except KeyboardInterrupt:
        print('\nStopping...')
    finally:
        for p in [fe, be]:
            if p and p.poll() is None:
                try:
                    if IS_WIN:
                        subprocess.run(['taskkill', '/F', '/T', '/PID', str(p.pid)])
                    else:
                        p.terminate()
                except Exception:
                    pass


if __name__ == '__main__':
    main()
