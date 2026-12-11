#!/usr/bin/env bash
# What has Carla done so far? Every attempt, newest last.
# "player" tells apart different phones/browsers playing the same link.
#   scripts/watch.sh <case token>
set -euo pipefail
[[ "$1" =~ ^[a-f0-9]+$ ]] || { echo "Bad case token." >&2; exit 1; }
"$(dirname "$0")/sql.sh" <<SQL
select to_char(at at time zone 'Europe/Bucharest', 'HH24:MI:SS') as time, left(player, 4) as player, step, answer, correct
from public.omitb_attempts where token = '$1' order by at;
SQL
