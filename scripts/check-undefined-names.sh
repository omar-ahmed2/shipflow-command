#!/bin/sh
# بيمنع نشر صفحة بيضاء.
# لو كود اتنقل من صفحة لمكوّن ونسي معاه أيقونة أو دالة أو متغيّر،
# البيلد بيعدّي عادي (esbuild مش بيدوّر على الأسماء)، والغلط بيظهر بس لما
# المستخدم يفتح الشاشة فبتطلع بيضاء. السكربت ده بيدوّر على الأسماء دي قبل الدفع.
#
# الاستخدام: sh scripts/check-undefined-names.sh [path]
set -e
target=${1:-src}
files=$(find "$target" -name '*.ts' -o -name '*.tsx' | grep -v node_modules || true)
[ -z "$files" ] && { echo "no files under $target"; exit 0; }
# shellcheck disable=SC2086
out=$(npx --no-install tsc --noEmit --ignoreConfig --noResolve --jsx react-jsx \
  --target es2022 --module esnext --lib es2022,dom,dom.iterable --skipLibCheck \
  $files 2>&1 | grep 'TS2304' | grep -v "Cannot find name 'Tables'" || true)
# ملاحظة: 'Tables' مش غلط حقيقي — دي نوع من types الـ Supabase المولّدة،
# و--noResolve مش بيوصلها. أي اسم تاني هنا يبقى ناقص استيراد أو prop.
if [ -n "$out" ]; then
  echo "$out"
  echo "--- undefined names above: import them or pass them as props ---"
  exit 1
fi
echo "ok: no undefined names under $target"
