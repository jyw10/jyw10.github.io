import { game } from './game.js'
import { legal } from './legal.js'
import { initNav, drawBoard, icon } from './board.js'
initNav()

const steps = [
  [
    33,
    'Break through',
    'Look for a capture with check on the edge of the board.',
    'The bishop takes the pawn on a7 with check. Black’s king moves to c8.',
  ],
  [
    49,
    'Chase the king',
    'An advanced pawn can give check.',
    'The a-pawn advances to a6 with check. The b5 pawn protects it.',
  ],
  [
    57,
    'Choose the rook',
    'Both rooks can reach c1. Keep the b-file occupied.',
    'The f1 rook swings to c1 with check, leaving its partner on b1.',
  ],
  [
    75,
    'Use the passed pawn',
    'The pawn on a7 guards a square next to the black queen.',
    'The queen checks from b8. If Black takes it, White can recapture with the a-pawn and promote.',
  ],
  [
    79,
    'Keep checking',
    'Move the queen to the sixth rank.',
    'The queen moves to d6 with check along the sixth rank. Black takes the knight on g5.',
  ],
  [
    87,
    'Mate in one',
    'White’s rook covers the fifth rank. Bring the queen to the fourth.',
    'The queen checks along the fourth rank and the rook guards the escape squares above the king. Checkmate.',
  ],
]
const el = (id) => document.getElementById(id),
  board = el('chess')
const nav = document.querySelector('.progress')
const solved = new Set(),
  revealed = new Set()
let index = 0,
  selected = '',
  focus = 'e2',
  drag
const current = () => steps[index][0]
const done = () => solved.has(index) || revealed.has(index)
const pos = () => game.positions[current() - (done() ? 0 : 1)]
function draw() {
  const active = board.contains(document.activeElement)
  drawBoard(board, pos().fen, {
    last: done() ? pos().move : '',
    selected,
    legal: legal[current()],
    interactive: true,
    focus,
  })
  if (active) board.querySelector('[tabindex="0"]').focus({ preventScroll: true })
}
function update() {
  const [ply, title, , note] = steps[index],
    end = done()
  const number = game.positions[ply - 1].fen.split(' ')[5]
  el('count').textContent =
    'Position ' +
    (index + 1) +
    ' / ' +
    steps.length +
    '  ·  ' +
    (end ? 'Move ' + number : 'White to move')
  el('question').textContent = end
    ? (solved.has(index) ? 'Correct · ' : 'Void played ') + number + '. ' + pos().san
    : title
  el('message').textContent = end
    ? note
    : 'Select a white piece and its destination to match Void’s move in this game.'
  el('active').classList.toggle('active', !end)
  for (const id of ['hint', 'reveal']) el(id).disabled = end
  el('advance').innerHTML =
    index === steps.length - 1 ? 'Start over ' + icon('restart') : 'Next position ' + icon('arrow')
  el('continue').href = './?ply=' + ply + '#replay'
  ;[...nav.children].forEach((button, i) => {
    button.setAttribute('aria-current', i === index ? 'step' : 'false')
    button.classList.toggle('solved', solved.has(i))
    button.classList.toggle('revealed', revealed.has(i))
  })
  draw()
}
function jump(i) {
  index = i
  focus = 'e2'
  selected = ''
  update()
}
steps.forEach((step, i) => {
  const button = document.createElement('button')
  button.textContent = i + 1
  button.setAttribute('aria-label', 'Position ' + (i + 1))
  button.onclick = () => jump(i)
  nav.append(button)
})
el('advance').onclick = () => {
  if (index === steps.length - 1) {
    solved.clear()
    revealed.clear()
    jump(0)
  } else jump(index + 1)
}
el('hint').onclick = () => {
  el('message').textContent = steps[index][2]
}
el('reveal').onclick = () => {
  revealed.add(index)
  selected = ''
  update()
}
function choose(sq) {
  if (done()) return
  focus = sq
  const move = selected + sq
  if (move === game.positions[current()].move) {
    selected = ''
    solved.add(index)
    update()
    return
  }
  if (legal[current()].includes(move)) {
    selected = ''
    el('message').textContent =
      'That move is legal. Void chose a different one. Try again or ask for a hint.'
  } else if (selected === sq) selected = ''
  else if (legal[current()].some((m) => m.startsWith(sq))) selected = sq
  else {
    el('message').textContent = selected
      ? 'Choose a highlighted square.'
      : 'Select a white piece that can move.'
  }
  draw()
}
board.onclick = (e) => {
  const sq = e.target.closest('[data-sq]')?.dataset.sq
  if (sq) choose(sq)
}
board.onkeydown = (e) => {
  const cell = e.target.closest('[data-sq]')
  if (!cell) return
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
}
function clearDrag() {
  drag?.ghost?.remove()
  drag?.cell.classList.remove('dragging')
  drag = null
}
board.onpointerdown = (e) => {
  if (done() || !e.isPrimary || e.button !== 0) return
  const cell = e.target.closest('[data-sq]')
  if (cell && legal[current()].some((m) => m.startsWith(cell.dataset.sq)))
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
update()
