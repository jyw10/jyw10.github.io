# Void chess engine

[Play Void](https://jyw10.github.io/play.html) · [Download Void](https://jyw10.github.io/#download) · [Guess the move](https://jyw10.github.io/challenge.html) · [Replay a game](https://jyw10.github.io/#replay)

Void is a single-threaded UCI chess engine. The web version plays locally in a Web Worker using WebAssembly. Choose a side and search level, take back moves or save a game as PGN. The replay and six challenges follow round 50 of Void 6.3.0 against 6.2.0.

## Void 6.6.0 builds

The desktop builds require an x86-64-v2 processor. On Linux, run `chmod +x void-linux-x86-64-v2` after downloading. Add the executable to a chess GUI that supports UCI.

| Build | SHA-256 |
| --- | --- |
| [Windows](downloads/6.6.0/void-windows-x86-64-v2.exe) | `9f87983ab2e67c9b920d2eb5e9d69d52ce1cc7fb59ffa23d63d4b1e272b58302` |
| [Linux](downloads/6.6.0/void-linux-x86-64-v2) | `eb1029bfe763caf3661b1a4307a379ae81d2a7820d8c2a4cc35e814027674779` |
| [WebAssembly](engine/void.wasm) | `ed7b26a38de6f79bf30a1b51ca9b58a2443aebdb868ef2a0d2d49ab2beab9835` |

This repository contains the website and compiled builds. Engine source and training data are private. See the [WebAssembly runtime notices](engine/NOTICES.md).

## Preview locally

GitHub Pages serves the root of `main` directly. Run this command from the repository root with Python 3 and open [localhost](http://127.0.0.1:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## Maintenance

- Keep the release badge, downloads, WebAssembly module and checksums in sync. Report only complete opening pairs in the results table.
- `assets/game.js` stores the replay positions. `assets/legal.js` lists the legal moves before each challenge. To replace the game, verify each position with Void and update the move lists and explanations together.
- Check replay controls, challenges and play with keyboard, touch and mouse. Test both sides, undo and PGN export before publishing.
