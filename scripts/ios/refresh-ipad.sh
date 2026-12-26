#!/bin/bash
# Nuvio on the iPad: keep the sideloaded upstream iOS build current and signed.
#
#   scripts/ios/refresh-ipad.sh [--force] [--dry-run] [--no-release-check]
#
# Meant to run hourly 10:00–22:00 from ~/Library/LaunchAgents/com.youngchris29.nuvio-ipad.plist,
# but it does real work at most once a day. Each run:
#   1. runs scripts/ios/check-release.sh (new upstream release → notification + log)
#   2. decides whether to rebuild: a newer release tag than the installed one, or the
#      installed free-team profile has fewer than REFRESH_DAYS (default 2) days left
#   3. if so and the iPad is reachable: checks the side clone out at that tag, re-points the
#      app + widget to TEAM_ID / APP_BUNDLE_ID, deletes the old profiles so Xcode mints fresh
#      7-day ones, builds Release for iphoneos, installs with devicectl, records the state
#   4. notifies on success or failure; an unreachable iPad is retried by the next hourly slot
#
#   exit 0  done, or nothing to do today
#   exit 1  build or install failed (notified; no retry until tomorrow)
#   exit 2  config missing (~/.config/nuvio-ipad/config.env) or clone missing
#   exit 4  retried next slot: iPad unreachable (notified once after 21:00), or the machine-wide
#           build lock (scripts/build/with-lock.sh) stayed held past the wait below (LAST_RESULT
#           deferred, LAST_CAUSE build-lock-held: ...), or free disk is under the minimum (notified,
#           LAST_RESULT deferred, LAST_CAUSE low-disk: ...); nothing was built or installed
#
#   --force             rebuild and reinstall even if nothing changed
#   --dry-run           print the decision and stop before touching the clone or the iPad
#   --no-release-check  skip GitHub; use the installed tag
#
# The Xcode build (which runs Gradle for the Kotlin framework) takes the build lock, so it never
# runs beside another clone's Gradle or Xcode build on the 8 GB Mac. It waits up to
# NUVIO_BUILD_LOCK_WAIT seconds (default 2700 = 45 min; the next scheduled slot is the retry).
# prepare-ios-dependencies.sh only downloads and takes no lock.
# It also refuses to start when the clone's volume has under 25 GB free (NUVIO_IPAD_MIN_FREE_GB
# overrides): on 2026-12-26 a build's swap filled a nearly full disk and the Mac kernel-panicked.
# State lives in ~/.config/nuvio-ipad/state.env; logs in ~/Library/Logs/nuvio-ipad/.
# Nothing here is pushed anywhere: the side clone is detached at a tag, never committed.
set -uo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONF_DIR="${NUVIO_IPAD_CONF:-$HOME/.config/nuvio-ipad}"
CONF="$CONF_DIR/config.env"
STATE="$CONF_DIR/state.env"
LOG_DIR="$HOME/Library/Logs/nuvio-ipad"
mkdir -p "$LOG_DIR"
TODAY="$(date +%F)"
LOG="$LOG_DIR/refresh-$TODAY.log"

FORCE=0; DRY=0; CHECK=1
for a in "$@"; do
  case "$a" in
    --force) FORCE=1 ;;
    --dry-run) DRY=1 ;;
    --no-release-check) CHECK=0 ;;
    -h|--help) sed -n '2,27p' "$0"; exit 0 ;;
    *) echo "unknown flag: $a" >&2; exit 2 ;;
  esac
done

log() { printf '%s %s\n' "$(date '+%H:%M:%S')" "$*" | tee -a "$LOG"; }
notify() {  # title, body
  osascript -e "display notification \"${2//\"/\\\"}\" with title \"${1//\"/\\\"}\"" >/dev/null 2>&1 || true
}
# --- state helpers (tested in isolation by scripts/ios/tests/state-env-test.sh) ---------------
# state.env holds one KEY='value' per line, every value single-quoted (a ' inside becomes '\'').
# Until 2026-11-08 values were written bare, so a LAST_CAUSE with ( or ' made `. state.env` a
# syntax error: the run saw an empty state and skipped the once-a-day guard. load_state reads
# the file line by line and takes both forms (quoted, or bare as written before), never eval.
STATE_KEYS="INSTALLED_TAG PROFILE_EXPIRY LAST_RUN_DATE LAST_RESULT LAST_CAUSE LAST_SUCCESS"
shell_quote() {  # value → 'value' safe for `.`
  local s=$1
  s=${s//\'/\'\\\'\'}
  printf "'%s'" "$s"
}
save_state() {  # result [cause]; values are one line each (a newline becomes a space)
  local k v
  LAST_RUN_DATE=$TODAY; LAST_RESULT=$1; LAST_CAUSE=${2:-}
  for k in $STATE_KEYS; do
    v=${!k:-}; v=${v//$'\n'/ }
    printf '%s=' "$k"; shell_quote "$v"; printf '\n'
  done > "$STATE"
}
load_state() {  # file → sets the STATE_KEYS it names, other lines ignored
  local line key val
  [ -f "$1" ] || return 0
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in *=*) ;; *) continue ;; esac
    key=${line%%=*}; val=${line#*=}
    case " $STATE_KEYS " in *" $key "*) ;; *) continue ;; esac
    case "$val" in
      \'*\') val=${val#\'}; val=${val%\'}; val=${val//\'\\\'\'/\'} ;;  # new quoted form
      \"*\") val=${val#\"}; val=${val%\"} ;;                          # tolerated, never written
    esac                                                          # else: bare pre-11-09 form
    printf -v "$key" '%s' "$val"
  done < "$1"
}
# --- end state helpers -------------------------------------------------------------------------
# Name the failure so the scheduled task (and Christian) see the cause, not just "failed".
classify_build_failure() {  # build log → one line
  if grep -q "No Accounts: Add a new account" "$1"; then
    echo "xcode-signed-out: Xcode has no Apple ID (an Xcode update signs it out). Fix: Xcode > Settings > Accounts, sign in, then rerun."
  elif grep -q "Your team has no devices" "$1"; then
    echo "no-device: the free team has no registered iPad; -allowProvisioningDeviceRegistration needs the iPad reachable."
  elif grep -q "No profiles for" "$1"; then
    echo "no-profile: Xcode could not mint a provisioning profile for the free team; check the Accounts tab and the 7-day limit."
  elif grep -qi "Nuvio Engine\|prepare-ios-dependencies\|checksum mismatch" "$1"; then
    echo "engine-fetch: the Nuvio Engine framework download or checksum failed for this tag."
  elif grep -q "SDK location not found" "$1"; then
    echo "android-sdk: Gradle needs an Android SDK to configure upstream's Android module. Fix: brew install --cask android-commandlinetools (the script then sets sdk.dir), or set sdk.dir in the clone's local.properties."
  elif grep -q "Unresolved reference 'NUVIO_ENGINE_\|Unresolved reference 'NUVIO_USENET_" "$1"; then
    echo "engine-stale: the Kotlin bindings do not match the pinned engine framework; delete composeApp/build/classes/kotlin/*/main/cinterop/*nuvio* in the clone and rerun."
  elif grep -q "What went wrong\|generateRuntimeConfigs\|local.properties" "$1"; then
    echo "gradle: $(grep -m1 -A2 'What went wrong' "$1" | tail -1 | cut -c1-140)"
  else
    echo "unclassified: $(grep -m1 -E 'error:' "$1" | cut -c1-140)"
  fi
}

[ -f "$CONF" ] || { echo "REFUSED: $CONF missing" >&2; exit 2; }
. "$CONF"
: "${IPAD_UDID:?}" "${CLONE:?}" "${TEAM_ID:?}" "${APP_BUNDLE_ID:?}"
REFRESH_DAYS="${REFRESH_DAYS:-2}"
WIDGET_BUNDLE_ID="$APP_BUNDLE_ID.DownloadsWidgetExtension"
DERIVED="$CLONE/build/DerivedDataDevice"
APP="$DERIVED/Build/Products/Release-iphoneos/Nuvio.app"
[ -d "$CLONE/.git" ] || { echo "REFUSED: clone missing at $CLONE" >&2; exit 2; }

INSTALLED_TAG=""; PROFILE_EXPIRY=""; LAST_RUN_DATE=""; LAST_RESULT=""; LAST_CAUSE=""; LAST_SUCCESS=""
load_state "$STATE"

# One real attempt per day: a success, a "nothing to do" or a failure ends the day.
if [ "$FORCE" = 0 ] && [ "$DRY" = 0 ] && [ "$LAST_RUN_DATE" = "$TODAY" ]; then
  case "$LAST_RESULT" in
    ok|nothing|failed) exit 0 ;;
  esac
fi

# 1. Release check -----------------------------------------------------------------------
LATEST="$INSTALLED_TAG"
if [ "$CHECK" = 1 ]; then
  "$HERE/check-release.sh" --quiet >>"$LOG" 2>&1
  rc=$?
  if [ $rc -eq 0 ] || [ $rc -eq 3 ]; then
    LATEST="$(cat "$CONF_DIR/latest-release" 2>/dev/null || echo "$INSTALLED_TAG")"
  else
    log "release check failed (exit $rc); keeping $INSTALLED_TAG"
  fi
fi

# 2. Decide --------------------------------------------------------------------------------
REASON=""
if [ -z "$INSTALLED_TAG" ]; then
  REASON="nothing installed yet"
elif [ -n "$LATEST" ] && [ "$LATEST" != "$INSTALLED_TAG" ]; then
  REASON="new release $LATEST (installed $INSTALLED_TAG)"
fi
DAYS_LEFT=""
if [ -n "$PROFILE_EXPIRY" ]; then
  exp_s="$(date -j -u -f '%Y-%m-%dT%H:%M:%SZ' "$PROFILE_EXPIRY" +%s 2>/dev/null || echo 0)"
  DAYS_LEFT=$(( (exp_s - $(date +%s)) / 86400 ))
  if [ "$DAYS_LEFT" -lt "$REFRESH_DAYS" ]; then
    REASON="${REASON:+$REASON; }profile expires in ${DAYS_LEFT}d"
  fi
fi
[ "$FORCE" = 1 ] && REASON="${REASON:+$REASON; }--force"

if [ -z "$REASON" ]; then
  log "nothing to do: $INSTALLED_TAG installed, profile ${DAYS_LEFT:-?}d left, latest $LATEST"
  save_state nothing
  exit 0
fi
log "refresh needed: $REASON"
TARGET="${LATEST:-$INSTALLED_TAG}"
if [ -z "$TARGET" ]; then
  log "FAILED: no release tag known (GitHub unreachable and nothing installed yet)"
  save_state failed "no-tag: GitHub unreachable and nothing installed yet"; exit 1
fi

# 2b. Room to build? -----------------------------------------------------------------------
MIN_FREE_GB="${NUVIO_IPAD_MIN_FREE_GB:-25}"
# NUVIO_IPAD_FREE_GB exists only so tests/low-disk-test.sh can inject a reading.
FREE_GB="${NUVIO_IPAD_FREE_GB:-$(df -g "$CLONE" 2>/dev/null | awk 'NR==2 {print $4}')}"
case "$FREE_GB" in
  ''|*[!0-9]*) log "free disk could not be read; not blocking the refresh"; FREE_GB="" ;;
esac
if [ -n "$FREE_GB" ] && [ "$FREE_GB" -lt "$MIN_FREE_GB" ]; then
  if [ "$DRY" = 1 ]; then
    echo "DRY-RUN would defer $TARGET: free disk ${FREE_GB} GB is under the ${MIN_FREE_GB} GB minimum"
    exit 0
  fi
  log "free disk ${FREE_GB} GB is under the ${MIN_FREE_GB} GB minimum; not building, will retry next slot"
  notify "Nuvio iPad refresh deferred" "Free disk ${FREE_GB} GB, need ${MIN_FREE_GB} GB. Free some disk space; the next slot retries."
  save_state deferred "low-disk: free disk ${FREE_GB} GB is under the ${MIN_FREE_GB} GB minimum; the build's swap needs room (kernel panic 2026-12-26); nothing built or installed, the next slot retries"
  exit 4
fi
if [ "$DRY" = 1 ]; then
  echo "DRY-RUN would build $TARGET and install on $IPAD_UDID (free disk ${FREE_GB:-?} GB, minimum ${MIN_FREE_GB} GB)"
  exit 0
fi

# 3. iPad reachable? -----------------------------------------------------------------------
if ! xcrun devicectl device info details --device "$IPAD_UDID" --timeout 20 >/dev/null 2>&1; then
  log "iPad $IPAD_UDID unreachable; will retry next slot"
  if [ "$(date +%H)" -ge 21 ]; then
    notify "Nuvio iPad refresh" "Could not reach the iPad today ($REASON). Unlock it on Wi-Fi and the job retries tomorrow."
  fi
  save_state unreachable "ipad-unreachable: devicectl could not reach the iPad; unlock it on the same Wi-Fi"
  exit 4
fi

# 4. Check out the tag and re-point signing ------------------------------------------------
cd "$CLONE" || exit 2
PBX=iosApp/iosApp.xcodeproj/project.pbxproj
XCCONFIG=iosApp/Configuration/Config.xcconfig
git checkout -q -- "$PBX" "$XCCONFIG" 2>/dev/null
if ! git fetch -q --tags origin >>"$LOG" 2>&1; then
  log "git fetch failed; building the current checkout"
fi
# A build writes the workspace's Package.resolved. While the checked-out tag does not track it,
# it sits there untracked and blocks the checkout of a tag that does ("untracked working tree
# files would be overwritten", 2026-12-12 and 12-13). It is regenerated by the build, so drop it
# when untracked, or restore it when tracked and modified.
RESOLVED=iosApp/iosApp.xcodeproj/project.xcworkspace/xcshareddata/swiftpm/Package.resolved
if [ -f "$RESOLVED" ]; then
  if git ls-files --error-unmatch "$RESOLVED" >/dev/null 2>&1; then
    git checkout -q -- "$RESOLVED" 2>/dev/null
  else
    rm -f "$RESOLVED"; log "removed the build's untracked Package.resolved before checkout"
  fi
fi
if ! git rev-parse -q --verify "refs/tags/$TARGET" >/dev/null 2>&1; then
  log "FAILED: tag $TARGET is not in the side clone"
  notify "Nuvio iPad refresh failed" "Tag $TARGET is not in the side clone (fetch failed?)."
  save_state failed "git-checkout: tag $TARGET not found in the side clone"; exit 1
fi
if ! checkout_err="$(git checkout -q --detach "$TARGET" 2>&1)"; then
  printf '%s\n' "$checkout_err" >>"$LOG"
  log "FAILED: cannot check out $TARGET"
  notify "Nuvio iPad refresh failed" "Cannot check out $TARGET in the side clone; see $LOG"
  blocker="$(printf '%s\n' "$checkout_err" | grep -m1 -A1 'would be overwritten' | tail -1 | tr -d '\t')"
  save_state failed "git-checkout: $(printf '%s' "$checkout_err" | head -1 | cut -c1-120)${blocker:+ [$blocker]}"; exit 1
fi
git submodule update --init --recursive >>"$LOG" 2>&1 || log "warning: submodule update returned $?"

sed -i '' \
  -e "s/DEVELOPMENT_TEAM = [A-Z0-9]*;/DEVELOPMENT_TEAM = $TEAM_ID;/g" \
  -e "s/PRODUCT_BUNDLE_IDENTIFIER = [A-Za-z0-9.]*\.DownloadsWidgetExtension;/PRODUCT_BUNDLE_IDENTIFIER = $WIDGET_BUNDLE_ID;/g" \
  -e "s/PRODUCT_BUNDLE_IDENTIFIER = com\.nuvio\.[a-z]*;/PRODUCT_BUNDLE_IDENTIFIER = $APP_BUNDLE_ID;/g" \
  "$PBX"
sed -i '' "s/^TEAM_ID=.*/TEAM_ID=$TEAM_ID/" "$XCCONFIG"
if grep -qE "PRODUCT_BUNDLE_IDENTIFIER = com\.nuvio\.(app|media);" "$PBX"; then
  log "FAILED: bundle id rewrite did not take"; notify "Nuvio iPad refresh failed" "Bundle id rewrite did not take; see $LOG"
  save_state failed "bundle-id-rewrite: upstream changed its pbxproj bundle ids; update the sed in refresh-ipad.sh"; exit 1
fi
if [ ! -f local.properties ] && [ -n "${LOCAL_PROPERTIES_SRC:-}" ] && [ -f "$LOCAL_PROPERTIES_SRC" ]; then
  cp "$LOCAL_PROPERTIES_SRC" local.properties
fi
# Always the "full" flavor: the default "appstore" flavor has no P2P engine and refuses
# torrent streams ("This stream type is not supported"). Set it both ways so a fresh
# local.properties cannot fall back.
export NUVIO_IOS_DISTRIBUTION=full
if ! grep -q '^NUVIO_IOS_DISTRIBUTION=full' local.properties 2>/dev/null; then
  sed -i '' '/^NUVIO_IOS_DISTRIBUTION=/d' local.properties 2>/dev/null
  printf '\nNUVIO_IOS_DISTRIBUTION=full\n' >> local.properties
fi
# Since upstream's built-in Usenet on Android (after 1.0.1), androidApp/build.gradle.kts reads the
# Android SDK directory while Gradle configures, even for an iOS build ("SDK location not found",
# 2026-12-13). The command-line tools from Homebrew are enough; no NDK, no platforms.
ANDROID_SDK_DEFAULT="${ANDROID_SDK_DEFAULT:-/opt/homebrew/share/android-commandlinetools}"
if [ -z "${ANDROID_HOME:-}" ] && ! grep -q '^sdk\.dir=' local.properties 2>/dev/null && [ -d "$ANDROID_SDK_DEFAULT" ]; then
  printf '\nsdk.dir=%s\n' "$ANDROID_SDK_DEFAULT" >> local.properties
  log "set sdk.dir=$ANDROID_SDK_DEFAULT in the clone's local.properties"
fi
# The full flavor links the Nuvio Engine and Usenet xcframeworks; upstream's script fetches the
# versions this tag pins (checksum-verified) beside the clone. It skips a download whenever a
# framework is already there, whatever its version, so a tag that bumps the pin kept linking
# the old one ("Unresolved reference 'NUVIO_ENGINE_...'", 2026-12-13). A marker file beside each
# framework records the pin it was fetched for: on a different pin (or no marker) the old
# framework is moved to <name>.prev so the script fetches again, and the Kotlin cinterop output
# for it is deleted, because Gradle does not track the framework's headers and reports the
# stale bindings UP-TO-DATE.
pinned_value() {  # variable name in upstream's script → its literal value
  sed -n "s/^$1=\([A-Za-z0-9._-]*\)\$/\1/p" scripts/prepare-ios-dependencies.sh 2>/dev/null | head -1
}
STALE_MARKERS=""
expire_framework() {  # framework dir, pinned version, cinterop name
  local fw=$1 pin=$2 name=$3 marker="$1.pin"
  [ -n "$pin" ] || return 0                       # upstream renamed the variable: leave it alone
  if [ -d "$fw" ] && [ "$(cat "$marker" 2>/dev/null)" = "$pin" ]; then return 0; fi
  if [ -d "$fw" ]; then
    rm -rf "$fw.prev"; mv "$fw" "$fw.prev"
    log "$(basename "$fw") is not the pinned $pin; moved aside to fetch it again"
  fi
  rm -rf composeApp/build/classes/kotlin/*/main/cinterop/*"$name"* 2>/dev/null
  STALE_MARKERS="$STALE_MARKERS$marker=$pin
"
}
if [ -x scripts/prepare-ios-dependencies.sh ]; then
  expire_framework "${NUVIO_ENGINE_ROOT:-$CLONE/../nuvio-engine}/platform/apple/NuvioEngine.xcframework" \
    "$(pinned_value engine_version)" nuvioengine
  expire_framework "$CLONE/../nuvio-usenet-engine/build/ios/NuvioUsenet.xcframework" \
    "$(pinned_value usenet_engine_tag)" nuviousenet
  if ! ./scripts/prepare-ios-dependencies.sh >>"$LOG" 2>&1; then
    log "FAILED: prepare-ios-dependencies.sh (Nuvio Engine download)"
    notify "Nuvio iPad refresh failed" "Could not fetch the Nuvio Engine framework for $TARGET; see $LOG"
    save_state failed "engine-fetch: prepare-ios-dependencies.sh failed (download or checksum) for $TARGET"; exit 1
  fi
  printf '%s' "$STALE_MARKERS" | while IFS= read -r line; do
    [ -n "$line" ] || continue
    [ -d "${line%.pin=*}" ] && printf '%s\n' "${line##*=}" > "${line%%=*}"
  done
fi

# 5. Drop our old profiles so Xcode mints fresh 7-day ones -------------------------------
for dir in "$HOME/Library/Developer/Xcode/UserData/Provisioning Profiles" "$HOME/Library/MobileDevice/Provisioning Profiles"; do
  [ -d "$dir" ] || continue
  for p in "$dir"/*.mobileprovision; do
    [ -f "$p" ] || continue
    appid="$(security cms -D -i "$p" 2>/dev/null | plutil -extract Entitlements.application-identifier raw - 2>/dev/null)"
    case "$appid" in
      "$TEAM_ID.$APP_BUNDLE_ID"|"$TEAM_ID.$WIDGET_BUNDLE_ID") rm -f "$p"; log "removed old profile $(basename "$p") ($appid)" ;;
    esac
  done
done

# 6. Build ---------------------------------------------------------------------------------
# The concrete iPad destination, never generic/platform=iOS: when the free team's device list is
# empty, -allowProvisioningDeviceRegistration can only register a device the build names, and the
# generic destination fails with "Your team has no devices" (2026-11-12 to 11-16).
BUILD_LOG="$LOG_DIR/xcodebuild-$TODAY.log"
BUILD_LOCK_WAIT="${NUVIO_BUILD_LOCK_WAIT:-2700}"
log "building $TARGET (Release, iphoneos) under the build lock (waits up to ${BUILD_LOCK_WAIT}s) ..."
export JAVA_HOME="${JAVA_HOME:-/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
BUILD_LOCK_SH="${NUVIO_BUILD_LOCK_SH:-$HERE/../build/with-lock.sh}"
BUILD_LOCK_WAIT_SECS="$BUILD_LOCK_WAIT" "$BUILD_LOCK_SH" xcodebuild -project iosApp/iosApp.xcodeproj -scheme iosApp -configuration Release \
      -destination "platform=iOS,id=$IPAD_UDID" -derivedDataPath "$DERIVED" \
      -allowProvisioningUpdates -allowProvisioningDeviceRegistration build >"$BUILD_LOG" 2>&1
build_rc=$?
if [ "$build_rc" = 75 ] && grep -q "^\[with-lock\] not acquired" "$BUILD_LOG"; then
  log "build lock still held after ${BUILD_LOCK_WAIT}s; no build today's slot, will retry next slot"
  save_state deferred "build-lock-held: another build held the machine-wide build lock for ${BUILD_LOCK_WAIT}s; nothing built or installed, the next slot retries"
  exit 4
fi
if [ "$build_rc" != 0 ]; then
  cause="$(classify_build_failure "$BUILD_LOG")"
  log "FAILED: build ($cause)"
  notify "Nuvio iPad build failed" "${cause:-see $BUILD_LOG}"
  save_state failed "$cause"; exit 1
fi
[ -d "$APP" ] || { log "FAILED: $APP missing after build"; notify "Nuvio iPad build failed" "No Nuvio.app produced"; save_state failed "no-app: xcodebuild succeeded but produced no Nuvio.app"; exit 1; }
NEW_EXPIRY="$(security cms -D -i "$APP/embedded.mobileprovision" 2>/dev/null | plutil -extract ExpirationDate raw - 2>/dev/null)"
log "built $TARGET; profile valid until ${NEW_EXPIRY:-?}"

# 7. Install -------------------------------------------------------------------------------
if ! xcrun devicectl device install app --device "$IPAD_UDID" "$APP" >>"$LOG" 2>&1; then
  log "FAILED: devicectl install"
  notify "Nuvio iPad install failed" "Build $TARGET is ready but devicectl could not install it; see $LOG"
  save_state failed "install: devicectl could not install the build; see the refresh log"; exit 1
fi

INSTALLED_TAG="$TARGET"; PROFILE_EXPIRY="${NEW_EXPIRY:-}"; LAST_SUCCESS="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
save_state ok
log "OK: Nuvio $TARGET installed on the iPad, profile until ${NEW_EXPIRY:-?}"
notify "Nuvio $TARGET on the iPad" "Installed and signed until ${NEW_EXPIRY%%T*}. ($REASON)"
exit 0
