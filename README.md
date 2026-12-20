# Void chess engine

[Play Void](https://jyw10.github.io/play.html) · [Download Void](https://jyw10.github.io/#download) · [Guess the move](https://jyw10.github.io/challenge.html) · [Replay a game](https://jyw10.github.io/#replay)

Void is a single-threaded UCI chess engine. The web version plays locally in a Web Worker using WebAssembly. Choose a side and search level, take back moves or save a game as PGN. The replay and six challenges follow round 50 of Void 6.3.0 against 6.2.0.

## Void 6.7.0 builds

The desktop builds require an x86-64-v2 processor. On Linux, run `chmod +x void-linux-x86-64-v2` after downloading. Add the executable to a chess GUI that supports UCI.

| Build | SHA-256 |
| --- | --- |
| [Windows](downloads/6.7.0/void-windows-x86-64-v2.exe) | `e8f2876f714e238011d5496c9e7362afb95a532f07f7c93eb58c49e18678ec64` |
| [Linux](downloads/6.7.0/void-linux-x86-64-v2) | `4a401bab14a158a144d031e0d6b14a39062efcc657bb83f6d81a39d66cc5b6b0` |
| [WebAssembly](engine/void.wasm) | `60daadc9b280093254108e1858ba594d73082aab5fc5f2bcd2c7104eb60445f2` |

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
