# Void chess engine

[Play Void](https://jyw10.github.io/play.html) · [Download Void](https://jyw10.github.io/#download) · [Guess the move](https://jyw10.github.io/challenge.html) · [Replay a game](https://jyw10.github.io/#replay)

Void is a single-threaded UCI chess engine. The web version plays locally in a Web Worker using WebAssembly. Choose a side and search level, take back moves or save a game as PGN. The replay and six challenges follow round 50 of Void 6.3.0 against 6.2.0.

## Void 7.4.0 builds

The desktop builds require an x86-64-v2 processor. On Linux, run `chmod +x void-linux-x86-64-v2` after downloading. Add the executable to a chess GUI that supports UCI.

| Build | SHA-256 |
| --- | --- |
| [Windows](downloads/7.4.0/void-windows-x86-64-v2.exe) | `7f8820f25add88e4fa334219391d9e961e2aa8c696d3ba35b8a6177500e90c1b` |
| [Linux](downloads/7.4.0/void-linux-x86-64-v2) | `4bb23f53a6c92fa25040a3fb1b133759aaec81c9019550bf5bc7f65e899639cd` |
| [WebAssembly](engine/void.wasm) | `3f4cf73de64ead5f48558c05228f5748bb2d0c02f2369933231e6801517ad8c9` |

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
