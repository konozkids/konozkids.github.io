#!/bin/bash
# يحوّل تسجيلات الراوي من MP3 إلى Opus داخل ملف .ogg (32 كيلوبت، أحادي) لتصغير التطبيق إلى النصف تقريبًا دون فقد ملحوظ في وضوح الكلام.
# الملف .ogg يوضع بجانب .mp3 بالاسم نفسه. يُعاد التحويل فقط للملفات الجديدة أو المعدّلة.
# الاستخدام: bash tools/tts/opus.sh src/audio/narration
D=${1:-src/audio/narration}
find "$D" -name '*.mp3' -print0 | xargs -0 -P "$(nproc)" -I{} sh -c 'o="${1%.mp3}.ogg"; [ "$o" -nt "$1" ] || ffmpeg -v error -y -i "$1" -c:a libopus -b:a 32k -vbr on -application audio -map_metadata -1 "$o"' _ {}
echo "opus: $(find "$D" -name "*.ogg" | wc -l) / mp3: $(find "$D" -name '*.mp3' | wc -l)"
