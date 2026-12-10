#!/usr/bin/env bash
# Add a photo to a case.
#   scripts/add-photo.sh <case token> puzzle  photo.jpg   # Episode 3 slide puzzle (square-ish works best)
#   scripts/add-photo.sh <case token> george  photo.jpg   # George's mugshot in the suspect lineup
#   scripts/add-photo.sh <case token> credits photo.jpg [caption]  # Appends to the finale's photo credits
# Photos go to the public "omitb" bucket under random names; only the case's
# link can find them. Requires `npx supabase login` (same as scripts/sql.sh).
set -euo pipefail

CASE="$1"; SLOT="$2"; FILE="$3"; CAPTION="${4:-}"
REF="bqxkqiugvsclczhnszlp"
TOKEN="${SUPABASE_ACCESS_TOKEN:-$(security find-generic-password -s 'Supabase CLI' -a supabase -w 2>/dev/null || true)}"
TOKEN="${TOKEN#go-keyring-base64:}"
if [[ "$TOKEN" != sbp_* ]]; then TOKEN="$(printf '%s' "$TOKEN" | base64 -d 2>/dev/null || true)"; fi
[[ "$TOKEN" == sbp_* ]] || { echo "No Supabase access token found." >&2; exit 1; }
[[ "$CASE" =~ ^[a-f0-9]+$ ]] || { echo "Bad case token." >&2; exit 1; }
case "$SLOT" in puzzle|george|credits) ;; *) echo "Slot must be puzzle, george or credits." >&2; exit 1 ;; esac

# Shrink big phone photos to 1600px JPEGs (macOS sips also converts HEIC).
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
sips -s format jpeg -s formatOptions 82 -Z 1600 "$FILE" --out "$TMP/p.jpg" >/dev/null
if [[ "$SLOT" == puzzle ]]; then
  # The slide puzzle is square: crop the centre so the photo isn't stretched.
  W="$(sips -g pixelWidth "$TMP/p.jpg" | awk '/pixelWidth/ {print $2}')"
  H="$(sips -g pixelHeight "$TMP/p.jpg" | awk '/pixelHeight/ {print $2}')"
  S=$(( W < H ? W : H ))
  sips -c "$S" "$S" "$TMP/p.jpg" >/dev/null
fi

KEY="$(curl -sS --fail "https://api.supabase.com/v1/projects/$REF/api-keys?reveal=true" -H "Authorization: Bearer $TOKEN" |
  python3 -c 'import json,sys; print(next(k["api_key"] for k in json.load(sys.stdin) if k["name"] == "service_role"))')"
OBJ="$(uuidgen | tr 'A-Z' 'a-z').jpg"
curl -sS --fail-with-body -X POST "https://$REF.supabase.co/storage/v1/object/omitb/$OBJ" \
  -H "Authorization: Bearer $KEY" -H "apikey: $KEY" -H "Content-Type: image/jpeg" --data-binary @"$TMP/p.jpg" >/dev/null

if [[ "$SLOT" == credits ]]; then
  ITEM="$(python3 -c 'import json,sys; print(json.dumps({"path": sys.argv[1], "caption": sys.argv[2]}).replace("\x27", "\x27\x27"))' "$OBJ" "$CAPTION")"
  SQL="update public.omitb_cases set photos = jsonb_set(photos, '{credits}', coalesce(photos->'credits', '[]'::jsonb) || jsonb_build_array('$ITEM'::jsonb)) where token = '$CASE';"
else
  SQL="update public.omitb_cases set photos = jsonb_set(photos, '{$SLOT}', to_jsonb('$OBJ'::text)) where token = '$CASE';"
fi
echo "$SQL" | "$(dirname "$0")/sql.sh" >/dev/null
echo "Added $FILE as $SLOT."
