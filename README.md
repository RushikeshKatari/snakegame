# Snake

A tiny offline Snake game for Android 6.0 and later. No ads, network access, or runtime permissions.

Tap **Play** and swipe anywhere to steer. Eat the orange fruit to grow and speed up. Avoid the walls and your own body. Fill the 17 × 17 board to win.

Tap to pause, resume, or restart after a game. With a keyboard, use the arrow keys and Space. Your best score stays on the device.

## Offline transfer

**[Open GitBeam on your Android phone](https://rushikeshkatari.github.io/snakegame/)**

1. While online, open the scanner in Chrome and wait for **Offline ready**. On a computer, let the animation below load for a full loop. Keep both pages open. You can now disconnect both devices.
2. Tap **Start camera** and allow camera access. Center the entire grid in the square. If progress stalls, enlarge the [animation](assets/snake.gif) and reduce screen glare.
3. Hold steady until GitBeam collects 44 distinct codes. After SHA-256 verification, tap **Save Snake.apk**.

![Four looping GitBeam QR codes carrying the Snake Android APK](assets/snake.gif)

The camera sends no images to a server. The four codes change together five times a second. Each 3.6-second loop carries 72 codes, including 28 recovery codes. You can start anywhere in the loop. The stock camera app cannot assemble this file.

This is a development build for Android 6.0 or later, signed with a local test key. Saving the APK does not install it. Check that you trust the source before opening it.

**Snake.apk** · 16,872 bytes · SHA-256

`43fbbf04638f7ab68e3c01acc67e656fb7d3b49f485cc34db6b3500e3da4cb12`

[How GitBeam works and how to regenerate the animation](gitbeam/README.md)

## Build and test

Use JDK 21, Android SDK Platform 36.1, Android Build Tools 36.0.0, Bash and zip. Set `JAVA_HOME` and `ANDROID_HOME` if the tools are outside the default macOS Android Studio locations.

```sh
./build.sh
```

The script runs the game logic tests, builds the APK, signs it and verifies the signature. Install the result on a connected test device with `adb install -r build/Snake.apk`.

Local builds use a development key at `~/.android/snake-debug.jks`. For distribution, set `SNAKE_KEY` to a private keystore path and provide its password via `SNAKE_PASSWORD`. Keep the same signing key for updates.
