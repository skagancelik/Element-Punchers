# Pirit'i baştan sona üretir
set -e; cd /tmp/mh/is; P=../v/bin/python; for b in ${1:-d6 d7 d8 d9 d10}; do $P $b.py x 2>&1 | grep "Error\|line \|kabuk" | grep -v INFO || true; done
$P d11.py Na 2>&1 | grep "Error\|nokta" ; python3 doku.py Na; cd /home/user/Element-Punchers; MESHOPT=/tmp/g/node_modules/meshoptimizer/index.js node tools/insan.js Na /tmp/mh/is | tail -2
