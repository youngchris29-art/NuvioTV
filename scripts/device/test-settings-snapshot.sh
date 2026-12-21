#!/bin/bash
# Fixture test for settings-snapshot.sh diff: no string value may print unless its key is opted in.
# Uses two throwaway plists and a stub rig config; touches no device. Prints key names only.
#   scripts/device/test-settings-snapshot.sh      exit 0 pass, 1 fail
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
mkdir -p "$T/conf"; echo 'ATV_UDID=stub' > "$T/conf/atv.env"
MARK_A="SENTINEL-OWNER-AAAA"; MARK_B="SENTINEL-OWNER-BBBB"
python3 - "$T" "$MARK_A" "$MARK_B" <<'PY'
import plistlib, sys
t, a, b = sys.argv[1:4]
base = {"hide_spoilers_3": False, "volume_3": 3, "scale_3": 1.5, "theme_3": "dark",
        "account_owner": a, "trakt_access_token_3": "tok-a", "some_note_3": "alpha"}
new = dict(base, hide_spoilers_3=True, volume_3=4, scale_3=2.0, theme_3="light",
           account_owner=b, trakt_access_token_3="tok-b", some_note_3="beta")
plistlib.dump(base, open(f"{t}/a.plist", "wb")); plistlib.dump(new, open(f"{t}/b.plist", "wb"))
PY
run() { NUVIOTV_DEVICE_CONF="$T/conf" "$@" "$HERE/settings-snapshot.sh" diff "$T/a.plist" "$T/b.plist" 2>&1; }
fail=0; chk() { if [[ "$2" == "ok" ]]; then echo "  PASS  $1"; else echo "  FAIL  $1"; fail=1; fi; }
out="$(run env)"
echo "$out" | sed -E 's/SENTINEL-OWNER-[A-Z]+/<value>/g'
for m in "$MARK_A" "$MARK_B" tok-a tok-b alpha beta dark light; do
  grep -q "$m" <<<"$out" && chk "default: a string value printed ($m)" bad || chk "default: no string value printed" ok
done | sort -u
grep -q "hide_spoilers_3.*False  ->  True" <<<"$out" && chk "default: Bool prints" ok || chk "default: Bool prints" bad
grep -q "volume_3.*3  ->  4" <<<"$out" && chk "default: int prints" ok || chk "default: int prints" bad
grep -q "scale_3.*1.5  ->  2.0" <<<"$out" && chk "default: float prints" ok || chk "default: float prints" bad
grep -q "account_owner.*changed" <<<"$out" && chk "default: account_owner listed by name only" ok || chk "default: account_owner listed by name only" bad
grep -q "theme_3.*changed  ->  changed" <<<"$out" && chk "default: string key listed by name only" ok || chk "default: string key listed by name only" bad
out2="$(run env NUVIOTV_SNAPSHOT_SHOW='^theme_')"
grep -q "theme_3.*'dark'  ->  'light'" <<<"$out2" && chk "opt-in: allow-listed string prints" ok || chk "opt-in: allow-listed string prints" bad
for m in "$MARK_A" "$MARK_B" tok-a tok-b alpha; do grep -q "$m" <<<"$out2" && { chk "opt-in leaked $m" bad; }; done
grep -q "SENTINEL\|tok-\|alpha" <<<"$out2" || chk "opt-in: nothing else printed" ok
exit $fail
