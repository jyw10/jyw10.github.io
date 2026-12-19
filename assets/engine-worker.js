import { createVoid } from '../engine/void.js'
const ready = createVoid()
self.onmessage = async ({ data: { id, moves, nodes } }) => {
  try {
    const engine = await ready
    const reply = nodes ? engine.bestMove(moves, nodes) : null
    if (nodes && !reply) throw new Error('The search returned no move')
    const position = engine.position(reply ? [...moves, reply] : moves)
    self.postMessage({ id, reply, position })
  } catch (error) {
    self.postMessage({ id, error: error.message })
  }
}
