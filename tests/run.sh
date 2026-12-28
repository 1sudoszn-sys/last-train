#!/bin/bash
# Plays the built game in a real browser, a few checks at a time. Fails if any check does.
cd "$(dirname "$0")"; port=$((20000 + RANDOM % 20000)); bad=0
go(){ local n=$1; shift; if timeout 150 node "$@" > "$n.txt" 2>&1 && ! grep -qE "FAIL|CRASH|PAGEERR" "$n.txt"; then echo "ok    $n"; else echo "FAIL  $n"; grep -E "FAIL|CRASH|PAGEERR|Error" "$n.txt" | cut -c1-300 | head -5; return 1; fi; }
batch(){ local p=(); for t in "$@"; do go ${t%%:*} ${t#*:} & p+=($!); done; for i in "${p[@]}"; do wait $i || bad=1; done; }
batch "tricks1:tricks1.js" "tricks2:tricks2.js" "tricks3:tricks3.js" "tricks4:tricks4.js" "tricks5:tricks5.js"
batch "tricks6:tricks6.js" "lap:lap.js" "menu:menu.js" "new:new.js" "yard:yard.js" "nopad:nopad.js" "knock:knock.js" "aim:aim.js"
# each online check runs four copies of the game, so they get room
batch "online-match:online.js match $((port+1))" "online-cast:online.js cast $((port+2))"
batch "online-items:online.js items $port" "sound:sound.js"
batch "strangers:strangers.js $((port+3))"
batch "music:music.js" "store:store.js" "counters:counters.js" "accounts:accounts.js"
batch "smooth:smooth.js"
batch "ride:ride.js"
exit $bad
