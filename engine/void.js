// One local Void 6.3.0 engine per worker. No server calls during play.
export async function createVoid() {
  const response = await fetch(new URL("./void.wasm", import.meta.url));
  if (!response.ok) throw new Error("Could not load Void 6.3.0");
  const bytes = await response.arrayBuffer();
  const failure = () => { throw new Error("Void engine error"); };
  const { instance } = await WebAssembly.instantiate(bytes, {
    env: { failure },
    wasi_snapshot_preview1: {
      environ_sizes_get(count, size) {
        const view = new DataView(core.memory.buffer);
        view.setUint32(count, 0, true);
        view.setUint32(size, 0, true);
        return 0;
      },
      environ_get: () => 0,
      clock_time_get(_id, _precision, address) {
        const ns = BigInt(Math.floor(performance.now() * 1e6));
        new DataView(core.memory.buffer).setBigUint64(address, ns, true);
        return 0;
      },
      // No files or text streams are available to the reactor.
      fd_close: () => 8,
      fd_prestat_get: () => 8,
      fd_prestat_dir_name: () => 8,
      fd_seek: () => 8,
      fd_write: () => 8,
      proc_exit: failure,
    },
  });
  const core = instance.exports;
  core._initialize();
  const decoder = new TextDecoder();

  function request(moves, nodes) {
    if (!Array.isArray(moves)) throw new TypeError("Expected an array of UCI moves");
    for (const move of moves) {
      if (typeof move !== "string" || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move)) {
        throw new TypeError("Malformed UCI move");
      }
    }
    const line = moves.join(" ");
    const address = core.input(line.length);
    if (!address) throw new RangeError("Move history too long");
    const input = new Uint8Array(core.memory.buffer, address, line.length);
    for (let i = 0; i < line.length; i++) input[i] = line.charCodeAt(i);
    const result = core.run(line.length, nodes);
    if (!result) throw new RangeError("Illegal move in game history");
    // The initial search can grow WebAssembly memory.
    const output = new Uint8Array(core.memory.buffer, result);
    return decoder.decode(output.subarray(0, output.indexOf(0)));
  }

  return {
    position(moves) {
      const [fen, status, list] = request(moves, 0).split("\n");
      return { fen, legal: list ? list.split(" ") : [], status };
    },
    bestMove(moves, nodeLimit) {
      if (!Number.isInteger(nodeLimit) || nodeLimit < 1 || nodeLimit > 0xffffffff) {
        throw new RangeError("Expected a positive 32-bit node limit");
      }
      return request(moves, nodeLimit) || null;
    },
  };
}
