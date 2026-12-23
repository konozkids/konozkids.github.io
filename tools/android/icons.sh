#!/usr/bin/env bash
# يولّد أيقونات Android من أيقونة كنوز (يحتاج ImageMagick). الاستخدام: icons.sh <مجلد android>
set -e
A="$1"; SRC=src/icons/icon-512.png; FG=src/icons/icon-maskable-512.png
declare -A D=( [mdpi]=48 [hdpi]=72 [xhdpi]=96 [xxhdpi]=144 [xxxhdpi]=192 )
for k in "${!D[@]}"; do
  dir="$A/app/src/main/res/mipmap-$k"; mkdir -p "$dir"; s=${D[$k]}
  convert "$SRC" -resize ${s}x${s} "$dir/ic_launcher.png"
  convert "$SRC" -resize ${s}x${s} "$dir/ic_launcher_round.png"
  f=$(( s * 108 / 48 )); convert "$FG" -resize ${f}x${f} "$dir/ic_launcher_foreground.png"
done
# خلفية الأيقونة المتكيفة بلون كنوز
mkdir -p "$A/app/src/main/res/values"
cat > "$A/app/src/main/res/values/ic_launcher_background.xml" <<X
<?xml version="1.0" encoding="utf-8"?>
<resources><color name="ic_launcher_background">#FF9F1C</color></resources>
X
