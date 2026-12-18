# GitBeam

The [scanner](../docs/) and [encoder](encode.py) transfer small files over a screen and camera. This deployment receives one specific Snake build. The scanner caches its interface, jsQR decoder and manifest. It never fetches the APK or the GIF. Camera access requires HTTPS or localhost. Clearing the browser cache or losing site storage requires another online visit.

## Update the Snake build

From the repository root, build the APK first. Local signing keys change the resulting digest. Use your own secure signing key for releases.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r gitbeam/requirements.txt
.venv/bin/python gitbeam/encode.py build/Snake.apk
```

Update the cache version in docs/sw.js, the size, hash and frame counts in the root README, then publish assets/snake.gif and docs/manifest.json together with those changes. Serve docs/ from the main branch with GitHub Pages. The scanner uses [jsQR 1.4.0](https://www.npmjs.com/package/jsqr/v/1.4.0) under the [Apache 2.0 license](../docs/jsQR-LICENSE.txt).

## Protocol

Split the APK into 384-byte blocks and zero-pad the last one. IDs below k are original blocks. Each parity row i uses coefficients 1/(i XOR j) for source block j over GF(256) with primitive polynomial 0x11d. Any k different valid rows suffice. The single-byte row ID limits this implementation to 60 KiB files.

Each binary QR contains ASCII GB1, the first eight SHA-256 bytes, one row ID, 384 payload bytes and a big-endian CRC32 of all preceding bytes. The receiver rejects unrelated, repeated and damaged packets, solves the rows, removes padding, and checks SHA-256 against the cached manifest. This detects transfer errors. The manifest is trusted from the site and does not independently authenticate the publisher.

## Test offline recovery

With Chrome, Node and Playwright installed, serve the repository locally with `python3 -m http.server 8674 --bind 127.0.0.1`. In another terminal run:

```sh
node gitbeam/test.cjs http://127.0.0.1:8674/docs/
```

The test loads the scanner, turns off networking in the browser context, reloads it, feeds the GIF through a simulated camera with one quadrant missing, and verifies the downloaded file digest. Real camera focus and display conditions can affect speed.
