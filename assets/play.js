import { initNav, drawBoard, pieceImage, parseFen } from './board.js'
initNav()
const el = (id) => document.getElementById(id)
const board = el('chess'),
  movesBox = el('moves'),
  setup = el('setup'),
  promotion = el('promotion')
const names = { w: 'White', b: 'Black' },
  budgets = { 2000: 'Quick', 50000: 'Standard', 250000: 'Deep' }
const terminal = (p) => ['mate', 'draw', 'stalemate'].includes(p.status)
let side = 'w',
  nodes = 50000,
  flip = false,
  selected = '',
  focus = 'e2',
  moves = [],
  notation = []
let engine,
  pending = 0,
  position = null,
  error = false,
  drag = null
const turn = () => position.fen.split(' ')[1]
const canMove = () => position && !error && !pending && !terminal(position) && turn() === side
const own = (piece, color) =>
  piece && (color === 'w' ? piece.toUpperCase() === piece : piece.toLowerCase() === piece)
const result = () =>
  !terminal(position) ? '*' : position.status !== 'mate' ? '1/2-1/2' : turn() === 'b' ? '1-0' : '0-1'

function san(before, move, after) {
  const squares = parseFen(before.fen),
    from = move.slice(0, 2),
    to = move.slice(2, 4)
  const piece = squares[from],
    name = piece.toUpperCase()
  const suffix = after.status === 'mate' ? '#' : after.status === 'check' ? '+' : ''
  if (name === 'K' && Math.abs(from.charCodeAt(0) - to.charCodeAt(0)) === 2)
    return (to[0] === 'g' ? 'O-O' : 'O-O-O') + suffix
  let s = name === 'P' ? '' : name
  const capture = squares[to] || (name === 'P' && from[0] !== to[0])
  if (name === 'P' && capture) s = from[0]
  if (name !== 'P') {
    const others = before.legal.filter(
      (m) => m !== move && m.slice(2, 4) === to && squares[m.slice(0, 2)] === piece,
    )
    if (others.length)
      s += !others.some((m) => m[0] === from[0])
        ? from[0]
        : !others.some((m) => m[1] === from[1])
          ? from[1]
          : from
  }
  return s + (capture ? 'x' : '') + to + (move[4] ? '=' + move[4].toUpperCase() : '') + suffix
}

function showMoves() {
  movesBox.replaceChildren()
  if (!notation.length)
    movesBox.textContent =
      side === 'w' ? 'Select a piece to see its legal moves.' : 'Void plays the first move.'
  for (let i = 0; i < notation.length; i += 2) {
    const row = document.createElement('div')
    for (const text of [i / 2 + 1 + '.', notation[i], notation[i + 1] || '']) {
      const item = document.createElement('span')
      item.textContent = text
      row.append(item)
    }
    movesBox.append(row)
  }
  movesBox.scrollTop = movesBox.scrollHeight
}
function status() {
  const p = position
  if (error) return
  const label =
    p.status === 'mate'
      ? turn() === side
        ? 'Checkmate · Void wins'
        : 'Checkmate · You win'
      : p.status === 'stalemate'
        ? 'Draw · Stalemate'
        : p.status === 'draw'
          ? 'Draw'
          : (turn() === side ? 'Your move' : 'Void is thinking…') +
            (p.status === 'check' ? ' · Check' : '')
  el('status').textContent = label
  el('status').parentElement.classList.toggle('busy', !terminal(p) && turn() !== side)
  el('new').disabled = false
  el('undo').disabled = !moves.length || (side === 'b' && moves.length === 1)
  el('save').disabled = !notation.length
}
function draw() {
  if (!position) return
  const active = board.contains(document.activeElement)
  drawBoard(board, position.fen, {
    flip,
    last: moves.at(-1),
    selected,
    legal: position.legal,
    interactive: true,
    focus,
  })
  if (active) board.querySelector('[tabindex="0"]').focus({ preventScroll: true })
  const player = (id, c) => {
    const mine = c === side
    const node = el(id)
    node.innerHTML =
      '<i class="stone ' +
      (c === 'b' ? 'dark' : '') +
      '"></i><strong>' +
      (mine ? 'You' : 'Void 7.4.0') +
      '</strong><span>' +
      (mine ? names[c] : budgets[nodes]) +
      '</span>'
    node.classList.toggle('active', !terminal(position) && c === turn())
  }
  player('north', flip ? 'w' : 'b')
  player('south', flip ? 'b' : 'w')
}
function fail() {
  error = true
  el('status').textContent = 'Engine unavailable'
  el('status').parentElement.classList.remove('busy')
  el('hint').innerHTML = 'Reload to try again, or <a href="./#download">download the desktop engine</a>.'
  el('new').disabled = el('undo').disabled = true
}
let serial = 0
function request(line, think = false) {
  pending = ++serial
  if (!think && position) el('status').textContent = 'Updating…'
  engine.postMessage({ id: pending, moves: line, nodes: think ? nodes : 0 })
}
function accept({ data }) {
  if (data.id !== pending) return
  if (data.error) {
    fail()
    return
  }
  pending = 0
  if (data.reply) moves.push(data.reply)
  if (moves.length > notation.length) notation.push(san(position, moves.at(-1), data.position))
  position = data.position
  selected = ''
  status()
  draw()
  showMoves()
  if (!terminal(position) && turn() !== side) request(moves, true)
}
function play(move) {
  if (!canMove() || !position.legal.includes(move)) return
  selected = ''
  focus = move.slice(2, 4)
  moves.push(move)
  request(moves)
}
function choose(sq) {
  if (!canMove()) return
  focus = sq
  const matches = position.legal.filter((m) => m.slice(0, 4) === selected + sq)
  if (matches.length > 1) {
    const box = promotion.querySelector('.choices')
    box.replaceChildren()
    const types = { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' }
    for (const move of matches) {
      const button = document.createElement('button')
      button.innerHTML = pieceImage(side === 'w' ? move[4].toUpperCase() : move[4]) + types[move[4]]
      button.onclick = () => {
        promotion.close()
        play(move)
      }
      box.append(button)
    }
    promotion.showModal()
    return
  }
  if (matches.length) {
    play(matches[0])
    return
  }
  selected = selected !== sq && own(parseFen(position.fen)[sq], side) ? sq : ''
  draw()
}
el('cancel').onclick = () => promotion.close()
board.addEventListener('click', (e) => {
  const sq = e.target.closest('[data-sq]')?.dataset.sq
  if (sq) choose(sq)
})
board.addEventListener('keydown', (e) => {
  const cell = e.target.closest('[data-sq]')
  if (!cell || !position) return
  if (e.key === 'Escape') {
    selected = ''
    draw()
    return
  }
  const delta = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[e.key]
  if (!delta) return
  e.preventDefault()
  const i = [...board.children].indexOf(cell),
    next = board.children[i + delta]
  if (!next || (Math.abs(delta) === 1 && Math.floor(i / 8) !== Math.floor((i + delta) / 8))) return
  focus = next.dataset.sq
  cell.tabIndex = -1
  next.tabIndex = 0
  next.focus({ preventScroll: true })
})

// Keep taps and keyboard moves separate from drags. Capture only once the
// pointer is moving, so a tap still activates its square's native button.
function clearDrag() {
  if (drag?.ghost) drag.ghost.remove()
  if (drag?.cell) drag.cell.classList.remove('dragging')
  drag = null
}
board.onpointerdown = (e) => {
  if (!canMove() || !e.isPrimary || e.button !== 0) return
  const cell = e.target.closest('[data-sq]')
  if (!cell || !own(parseFen(position.fen)[cell.dataset.sq], side)) return
  drag = { cell, id: e.pointerId, x: e.clientX, y: e.clientY }
}
board.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return
    board.setPointerCapture(drag.id)
    const ghost = drag.cell.querySelector('svg').cloneNode(true)
    ghost.classList.add('ghost')
    ghost.style.width = ghost.style.height = drag.cell.offsetWidth + 'px'
    drag.ghost = ghost
    drag.cell.classList.add('dragging')
    document.body.append(ghost)
  }
  drag.ghost.style.left = e.clientX + 'px'
  drag.ghost.style.top = e.clientY + 'px'
}
board.onpointerup = (e) => {
  if (!drag || drag.id !== e.pointerId) return
  if (drag.ghost) {
    selected = drag.cell.dataset.sq
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-sq]')
    if (target && target.dataset.sq !== selected) choose(target.dataset.sq)
    else draw()
  }
  clearDrag()
}
board.onpointercancel = clearDrag
window.addEventListener('blur', clearDrag)
el('flip').onclick = () => {
  flip = !flip
  clearDrag()
  draw()
}
el('new').onclick = () => {
  setup.returnValue = ''
  setup.showModal()
}
setup.onclose = () => {
  if (setup.returnValue !== 'start') return
  const form = new FormData(setup.querySelector('form'))
  side = form.get('side')
  nodes = Number(form.get('level'))
  flip = side === 'b'
  moves = []
  notation = []
  selected = ''
  focus = flip ? 'e7' : 'e2'
  request(moves)
}
el('undo').onclick = () => {
  if (!position || error) return
  const n = moves.length
  const count = n % 2 === (side === 'w' ? 1 : 0) ? 1 : 2
  if (n < count) return
  moves = moves.slice(0, -count)
  notation = notation.slice(0, moves.length)
  selected = ''
  request(moves)
}
el('save').onclick = () => {
  const bot = 'Void 7.4.0',
    score = result()
  const tags = {
    Event: 'Browser game',
    Site: location.hostname,
    Date: new Date().toISOString().slice(0, 10).replaceAll('-', '.'),
    Round: '-',
    White: side === 'w' ? 'Player' : bot,
    Black: side === 'b' ? 'Player' : bot,
    Result: score,
  }
  const header = Object.entries(tags)
    .map(([k, v]) => '[' + k + ' "' + v + '"]')
    .join('\n')
  const line = notation.map((move, i) => (i % 2 ? '' : i / 2 + 1 + '. ') + move).join(' ')
  const blob = new Blob([header + '\n\n' + line + ' ' + score + '\n'], {
    type: 'application/x-chess-pgn',
  })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'void-game.pgn'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
try {
  engine = new Worker(new URL('./engine-worker.js', import.meta.url), { type: 'module' })
  engine.onmessage = accept
  engine.onerror = fail
  request([])
} catch {
  fail()
}
