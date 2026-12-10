#!/usr/bin/env bash
# What has Carla done so far? Every attempt, newest last.
#   scripts/watch.sh <case token>
set -euo pipefail
[[ "$1" =~ ^[a-f0-9]+$ ]] || { echo "Bad case token." >&2; exit 1; }
"$(dirname "$0")/sql.sh" <<SQL
select to_char(at at time zone 'Europe/Bucharest', 'HH24:MI:SS') as time, step, answer, correct,
  (select promise_pick from public.omitb_cases where token = '$1') as weekend
from public.omitb_attempts where token = '$1' order by at;
SQL
