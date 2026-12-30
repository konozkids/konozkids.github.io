#!/usr/bin/env bash
# يحفظ صور WebP المنتجة في فرع assets (بموافقة صاحب المشروع 29/12/2026). لا يمس main ولا claude/dev.
# الاستعمال: push_assets.sh <مجلد فيه <فئة>/<معرف>.webp> <رسالة>
set -euo pipefail
SRC=$(realpath "$1"); MSG="$2"
[ -n "$(find "$SRC" -name '*.webp' 2>/dev/null | head -1)" ] || { echo "لا صور"; exit 0; }
W=$(mktemp -d); cd "$W"
git init -q; git config user.name "konoz-art-bot"; git config user.email "konoz-art-bot@users.noreply.github.com"
git remote add origin "https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
for t in 1 2 3 4 5 6 7 8; do
  # 0.8: checkout -f + reset --hard: بعد تعارض كان حذف المجلد يُسجَّل حذفًا لكل الصور القديمة
  if git fetch -q --depth 1 origin assets 2>/dev/null; then git checkout -q -f -B assets FETCH_HEAD && git reset -q --hard FETCH_HEAD; else git checkout -q --orphan assets; git rm -rqf . 2>/dev/null || true; fi
  mkdir -p 3d; (cd "$SRC" && find . -name '*.webp' -print0 | xargs -0 -I{} cp --parents {} "$W/3d/")
  git add 3d
  if git diff --cached --name-only --diff-filter=D | grep -q .; then echo "✋ رفض: الحفظ كان سيحذف صورًا"; git reset -q --hard; rm -rf 3d; sleep 5; continue; fi
  git diff --cached --quiet && { echo "لا جديد"; exit 0; }
  git commit -qm "$MSG"
  if git push -q origin assets; then echo "تم الحفظ في assets"; exit 0; fi
  echo "تعارض، إعادة $t"; sleep $((RANDOM % 20 + 5)); git reset -q --hard; rm -rf 3d
done
echo "فشل الحفظ بعد 8 محاولات"; exit 1
