#!/usr/bin/env bash
# بناء APK لزعربانة — بدون Gradle، بأدوات Android الرسمية المجانية
# المتطلبات: JDK 17 + Android SDK (build-tools 34.0.0 + platform android-34)
#   export ANDROID_SDK=/path/to/sdk   JAVA_HOME=/path/to/jdk17
# التوقيع: يحتاج ملف مفتاح release.jks (مش موجود في الريبو، محفوظ في خزنة Instinct + درايف)
set -euo pipefail
SDK="${ANDROID_SDK:?set ANDROID_SDK}"
BT="$SDK/build-tools/34.0.0"
AJ="$SDK/platforms/android-34/android.jar"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/android/out"
rm -rf "$OUT" && mkdir -p "$OUT/assets/www" "$OUT/gen" "$OUT/classes" "$OUT/dexout"

# 1) ملفات اللعبة جوّه التطبيق (كل حاجة من جذر الريبو ما عدا .git و android)
(cd "$ROOT" && tar cf - --exclude=.git --exclude=android --exclude=sw.js .) | (cd "$OUT/assets/www" && tar xf -)

# 2) الموارد + الرابط
"$BT/aapt2" compile --dir "$ROOT/android/res" -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/base.apk" -I "$AJ" --manifest "$ROOT/android/AndroidManifest.xml" \
  -A "$OUT/assets" --java "$OUT/gen" --min-sdk-version 24 --target-sdk-version 34 "$OUT/res.zip"

# 3) الكود
javac -source 8 -target 8 -bootclasspath "$AJ" -classpath "$AJ" -d "$OUT/classes" \
  $(find "$ROOT/android/java" -name '*.java') $(find "$OUT/gen" -name '*.java') 2>/dev/null
"$BT/d8" --lib "$AJ" --min-api 24 --output "$OUT/dexout" $(find "$OUT/classes" -name '*.class')
cp "$OUT/dexout/classes.dex" "$OUT/" && (cd "$OUT" && zip -q base.apk classes.dex)

# 4) الترتيب والتوقيع
"$BT/zipalign" -f 4 "$OUT/base.apk" "$OUT/aligned.apk"
: "${KS:?set KS=path/to/release.jks}"
: "${KS_PASS_FILE:?set KS_PASS_FILE=path/to/passfile}"
"$BT/apksigner" sign --ks "$KS" --ks-pass "file:$KS_PASS_FILE" --key-pass "file:$KS_PASS_FILE" \
  --ks-key-alias zaarabana --out "$OUT/zaarabana.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify "$OUT/zaarabana.apk" && echo "OK: $OUT/zaarabana.apk"
