# Snake

A tiny offline Snake game for Android 6.0 and later. No ads, network access, or runtime permissions.

Tap **Play** and swipe anywhere to steer. Eat the orange fruit to grow and speed up. Avoid the walls and your own body. Fill the 17 × 17 board to win.

Tap to pause, resume, or restart after a game. With a keyboard, use the arrow keys and Space. Your best score stays on the device.

## Build and test

Use JDK 21, Android SDK Platform 36.1, Android Build Tools 36.0.0, Bash and zip. Set `JAVA_HOME` and `ANDROID_HOME` if the tools are outside the default macOS Android Studio locations.

```sh
./build.sh
```

The script runs the game logic tests, builds the APK, signs it and verifies the signature. Install the result on a connected test device with `adb install -r build/Snake.apk`.

Local builds use a development key at `~/.android/snake-debug.jks`. For distribution, set `SNAKE_KEY` to a private keystore path and provide its password via `SNAKE_PASSWORD`. Keep the same signing key for updates.
