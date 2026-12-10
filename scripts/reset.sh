#!/usr/bin/env bash
# Start a case over (progress, attempts and the picked weekend). Photos stay.
#   scripts/reset.sh <case token>
set -euo pipefail
[[ "$1" =~ ^[a-f0-9]+$ ]] || { echo "Bad case token." >&2; exit 1; }
"$(dirname "$0")/sql.sh" <<SQL
delete from public.omitb_progress where token = '$1';
delete from public.omitb_attempts where token = '$1';
update public.omitb_cases set promise_pick = null where token = '$1';
SQL
