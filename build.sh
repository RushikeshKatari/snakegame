#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
bt="$sdk/build-tools/36.0.0"
jar="$sdk/platforms/android-36.1/android.jar"
if [[ -z "${JAVA_HOME:-}" && -d "/Applications/Android Studio.app" ]]; then
  export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
fi
export PATH="${JAVA_HOME:?Set JAVA_HOME to JDK 21}/bin:$PATH"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
mkdir -p "$out/classes" build
javac --release 8 -d "$out/tests" src/Game.java tests/GameTest.java
java -ea -cp "$out/tests" dev.rushikeshkatari.snake.GameTest
javac --release 8 -classpath "$jar" -d "$out/classes" src/*.java
"$bt/aapt2" compile --dir res -o "$out/res.zip"
"$bt/aapt2" link -I "$jar" --manifest AndroidManifest.xml -o "$out/app.apk" "$out/res.zip"
"$bt/d8" --min-api 23 --lib "$jar" --output "$out" "$out"/classes/dev/rushikeshkatari/snake/*.class
(cd "$out" && zip -q app.apk classes.dex)
"$bt/zipalign" -f 4 "$out/app.apk" "$out/aligned.apk"
key="${SNAKE_KEY:-$HOME/.android/snake-debug.jks}"
if [[ -z "${SNAKE_KEY:-}" ]]; then
  mkdir -p "$HOME/.android"
  export SNAKE_PASSWORD=android
  if [[ ! -f "$key" ]]; then
    keytool -genkeypair -keystore "$key" -storepass android -keypass android -alias snake -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Snake Debug"
  fi
fi
"$bt/apksigner" sign --ks "$key" --ks-pass env:SNAKE_PASSWORD --out build/Snake.apk "$out/aligned.apk"
"$bt/apksigner" verify --verbose build/Snake.apk
wc -c build/Snake.apk
