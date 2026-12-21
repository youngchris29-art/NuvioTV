#!/bin/bash
# Test for with-lock.sh's bounded wait, on a throwaway lock file (never the real build lock).
#   scripts/build/test-with-lock-bound.sh     exit 0 pass, 1 fail
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
T="$(mktemp -d)"; export BUILD_LOCK="$T/lock"; fail=0
chk() { if [[ "$2" == "$3" ]]; then echo "  PASS  $1"; else echo "  FAIL  $1 (got '$2', want '$3')"; fail=1; fi; }
trap 'kill $HOLD 2>/dev/null; rm -rf "$T"' EXIT
"$HERE/with-lock.sh" echo free >"$T/o" 2>/dev/null; chk "free lock runs the command" "$(cat "$T/o")" free
"$HERE/with-lock.sh" sleep 30 2>/dev/null & HOLD=$!; sleep 1
s=$(date +%s); BUILD_LOCK_WAIT_SECS=6 "$HERE/with-lock.sh" echo ran >"$T/o2" 2>"$T/e2"; rc=$?; d=$(( $(date +%s) - s ))
chk "held lock: exit 75" "$rc" 75
chk "held lock: command did not run" "$(cat "$T/o2")" ""
chk "held lock: waited about the bound (5..9 s)" "$([[ $d -ge 5 && $d -le 9 ]] && echo yes || echo "no ($d s)")" yes
chk "held lock: marker line printed" "$(grep -c '^\[with-lock\] not acquired' "$T/e2")" 1
kill $HOLD 2>/dev/null; wait $HOLD 2>/dev/null; sleep 1
BUILD_LOCK_WAIT_SECS=6 "$HERE/with-lock.sh" echo after >"$T/o3" 2>/dev/null; chk "released lock runs the command under a bound" "$(cat "$T/o3")" after
exit $fail
