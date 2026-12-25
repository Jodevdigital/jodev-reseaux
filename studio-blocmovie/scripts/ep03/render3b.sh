cd /tmp/vid3; echo "--- v2" >> times.txt
for s in m3_leg e3_ladder b3_title d3_hero_bat f3_lina h3_noe q3_noe_dog r3_laugh s3_radio u3_faces; do
  st=$(date +%s); python3 shots3.py -- $s 1440 48 > log_$s.txt 2>&1; echo "$s $(( $(date +%s)-st ))s" >> times.txt
done
for spec in "g3_climb 48" "o3_lid 48" "p3_dog 40"; do
  set -- $spec; st=$(date +%s)
  python3 shots3.py -- $1 1080 12 anim $2 12 > alog_$1.txt 2>&1
  echo "$1 $(( $(date +%s)-st ))s" >> times.txt
done
echo V2DONE >> times.txt
