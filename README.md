# Void chess engine

[Play Void](https://jyw10.github.io/play.html) · [Download Void](https://jyw10.github.io/#download) · [Guess the move](https://jyw10.github.io/challenge.html) · [Replay a game](https://jyw10.github.io/#replay)

Void is a single-threaded UCI chess engine. The web version plays locally in a Web Worker using WebAssembly. Choose a side and search level, take back moves or save a game as PGN. The replay and six challenges follow round 50 of Void 6.3.0 against 6.2.0.

## Void 7.0.0 builds

The desktop builds require an x86-64-v2 processor. On Linux, run `chmod +x void-linux-x86-64-v2` after downloading. Add the executable to a chess GUI that supports UCI.

| Build | SHA-256 |
| --- | --- |
| [Windows](downloads/7.0.0/void-windows-x86-64-v2.exe) | `27a4b35c7b56570ca8721a044c65eec9d846ffa056c0efdc0fd2bfe34bd15067` |
| [Linux](downloads/7.0.0/void-linux-x86-64-v2) | `2cc3a3c66ecff4ce8f9678a4f73e4ae08ac6f6ec1f8c6f16de06774b75e6f559` |
| [WebAssembly](engine/void.wasm) | `aea2dcdb69188beede95c97aba07c009e14032661bfc5cd2a1bb413c7c7c3a08` |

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
