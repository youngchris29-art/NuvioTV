#!/bin/bash
# NuvioTV build lock: run one command while holding the machine-wide BUILD lock, so two
# clones / agents never run xcodebuild or gradle at once (DerivedData and the Kotlin
# framework build do not survive concurrent runs). The lock is a flock on one file under
# ~/Claude/Projects, shared by every clone. Waits (no timeout) when another build holds it.
#
#   scripts/build/with-lock.sh xcodebuild -project … build
#
# BUILD_LOCK_WAIT_SECS=<n> bounds the wait: not acquired in n seconds = exit 75 and no command run.
# Order rule: the SIMULATOR lock (with-sim-lock.sh) always wraps this one, never the
# reverse — build-lock-then-sim-lock deadlocks against a session holding the sim lock
# while it waits for a build.
LOCK="${BUILD_LOCK:-$HOME/Claude/Projects/.build.lock}"
exec python3 - "$LOCK" "$@" <<'PY'
import fcntl, os, subprocess, sys, time
lock, cmd = sys.argv[1], sys.argv[2:]
if not cmd:
    sys.exit("usage: with-lock.sh <command…>")
fd = os.open(lock, os.O_CREAT | os.O_RDWR, 0o644)
t0 = time.time()
try:
    fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
except BlockingIOError:
    print(f"[with-lock] waiting for {lock}", file=sys.stderr, flush=True)
    bound = os.environ.get("BUILD_LOCK_WAIT_SECS", "")
    if bound.isdigit():
        # Bounded wait (2026-12-20, for the scheduled iPad refresh): poll, and give up with 75
        # (EX_TEMPFAIL) so the caller can retry later. Unset = wait forever, as before.
        while True:
            try:
                fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB); break
            except BlockingIOError:
                if time.time() - t0 >= int(bound):
                    try: holder = os.pread(fd, 100, 0).decode(errors="replace").strip()
                    except OSError: holder = "?"
                    print(f"[with-lock] not acquired after {time.time() - t0:.0f} s; last holder: {holder}", file=sys.stderr, flush=True)
                    sys.exit(75)
                time.sleep(max(0.2, min(5, int(bound) - (time.time() - t0))))
    else:
        fcntl.flock(fd, fcntl.LOCK_EX)
    print(f"[with-lock] acquired after {time.time() - t0:.0f} s", file=sys.stderr, flush=True)
os.write(fd, f"{os.getpid()} {' '.join(cmd)[:200]}\n".encode()); os.ftruncate(fd, os.lseek(fd, 0, os.SEEK_CUR))
sys.exit(subprocess.call(cmd))
PY
