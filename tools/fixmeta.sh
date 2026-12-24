#!/bin/bash
# Sets the "N labs" count in each lesson's meta line to the real number of labs.
for f in src/pages/lessons/*.mdx; do
  n=$(grep -cE '^<(Js|Dom|Ts|Node)\b' "$f")
  [ "$n" = 1 ] && w="1 lab" || w="$n labs"
  sed -i -E "s/· [0-9]+ labs? ·/· $w ·/" "$f"
done
