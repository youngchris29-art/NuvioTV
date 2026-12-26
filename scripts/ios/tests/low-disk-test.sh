#!/bin/bash
# Exercises the free-disk guard of refresh-ipad.sh end to end against a fake config and clone:
# no real config, no real clone, no iPad, no network, no notification. HOME points into the temp
# dir so logs stay there, and osascript, xcrun, xcodebuild, git, security and df are stubs on
# PATH that only record that they were called.
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCRIPT="$HERE/../refresh-ipad.sh"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
CONF_DIR="$TMP/conf"; STATE="$CONF_DIR/state.env"; CALLS="$TMP/calls"
mkdir -p "$CONF_DIR" "$TMP/clone/.git" "$TMP/bin" "$TMP/home"
: > "$CALLS"

cat > "$CONF_DIR/config.env" <<EOF
IPAD_UDID='00000000-TEST'
CLONE='$TMP/clone'
TEAM_ID='TESTTEAM00'
APP_BUNDLE_ID='test.invalid.nuvio'
EOF
cat > "$STATE" <<'EOF'
INSTALLED_TAG='v0.0.0-test'
PROFILE_EXPIRY='2020-01-01T00:00:00Z'
EOF
for tool in osascript xcrun xcodebuild git security df; do
  printf '#!/bin/bash\necho %s >> "%s"\nexit 1\n' "$tool" "$CALLS" > "$TMP/bin/$tool"
  chmod +x "$TMP/bin/$tool"
done

run() {  # free GB, script flags... → sets OUT and RC
  local free=$1; shift
  OUT="$(env -u NUVIO_IPAD_MIN_FREE_GB HOME="$TMP/home" PATH="$TMP/bin:$PATH" NUVIO_IPAD_CONF="$CONF_DIR" \
    NUVIO_IPAD_FREE_GB="$free" NUVIO_BUILD_LOCK_SH="$TMP/bin/xcodebuild" "$SCRIPT" "$@" 2>&1)"
  RC=$?
}
built() {  # true if anything past the guard ran
  grep -qvx osascript "$CALLS" || ls "$TMP/home/Library/Logs/nuvio-ipad/"xcodebuild-*.log >/dev/null 2>&1
}
fails=0
report() {  # name, problems (empty = pass)
  if [ -z "$2" ]; then echo "PASS $1"; else echo "FAIL $1:$2"; printf '%s\n' "$OUT" | sed 's/^/     /'; fails=$((fails+1)); fi
}

# 1. Low disk on a real run: deferred, exit 4, one (stubbed) notification, nothing built.
run 5 --no-release-check
p=""
[ "$RC" = 4 ] || p="$p exit $RC, want 4;"
grep -qx "LAST_RESULT='deferred'" "$STATE" || p="$p LAST_RESULT not deferred;"
grep -q "^LAST_CAUSE='low-disk:" "$STATE" || p="$p LAST_CAUSE not low-disk;"
grep -qx osascript "$CALLS" || p="$p no notification;"
built && p="$p something past the guard ran;"
report "low disk defers the refresh" "$p"

# 2. Low disk on a dry run: says it would defer, state untouched.
: > "$CALLS"; cp "$STATE" "$TMP/state.before"
run 5 --dry-run --no-release-check
p=""
[ "$RC" = 0 ] || p="$p exit $RC, want 0;"
printf '%s\n' "$OUT" | grep -qx "DRY-RUN would defer v0.0.0-test: free disk 5 GB is under the 25 GB minimum" || p="$p no would-defer line;"
cmp -s "$STATE" "$TMP/state.before" || p="$p state changed;"
[ -s "$CALLS" ] && p="$p a stubbed tool was called;"
report "low disk dry run" "$p"

# 3. Enough disk on a dry run: would build, with the reading.
: > "$CALLS"
run 100 --dry-run --no-release-check
p=""
[ "$RC" = 0 ] || p="$p exit $RC, want 0;"
printf '%s\n' "$OUT" | grep -qx "DRY-RUN would build v0.0.0-test and install on 00000000-TEST (free disk 100 GB, minimum 25 GB)" || p="$p no would-build line;"
cmp -s "$STATE" "$TMP/state.before" || p="$p state changed;"
[ -s "$CALLS" ] && p="$p a stubbed tool was called;"
report "enough disk dry run" "$p"

[ "$fails" = 0 ] || exit 1
